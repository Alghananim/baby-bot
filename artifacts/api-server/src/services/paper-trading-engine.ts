import { eq, desc, and, count } from "drizzle-orm";
import { getDb, schema } from "../lib/db";
import { logger } from "../lib/logger";
import { createOrder, transitionOrder, recordFill } from "./order-management";
import { getOrCreatePortfolio, updatePortfolioBalances, getPortfolioSummary } from "./portfolio-engine";
import { recordAuditEvent } from "./alert-engine";
import { getBothQuotes } from "./finnhub";

const COMMISSION_RATE = 0.001;
const SLIPPAGE_BPS = 5;

function simulateSlippage(price: number, side: "buy" | "sell"): number {
  const slippageFactor = SLIPPAGE_BPS / 10000;
  return side === "buy" ? price * (1 + slippageFactor) : price * (1 - slippageFactor);
}

function simulateCommission(notional: number): number {
  return notional * COMMISSION_RATE;
}

export async function submitPaperOrder(params: {
  symbol: string;
  asset: "gold" | "oil";
  side: "buy" | "sell";
  quantity: number;
  orderType?: "market" | "limit";
  limitPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  strategyName?: string;
  signalId?: string;
  correlationId?: string;
}) {
  const db = getDb();
  if (!db) return { success: false, error: "Database not available" };

  const portfolio = await getOrCreatePortfolio("paper");
  if (!portfolio) return { success: false, error: "Database not available" };

  const marketData = await getBothQuotes();
  const goldPrice = marketData.gold?.price ?? 3000;
  const oilPrice = marketData.oil?.price ?? 70;
  const currentPrice = params.asset === "gold" ? goldPrice : oilPrice;

  if (params.orderType === "limit" && params.limitPrice) {
    if (params.side === "buy" && params.limitPrice < currentPrice) {
      return { success: false, error: "Limit buy price below market — order would be pending (not yet simulated)" };
    }
  }

  const fillPrice = simulateSlippage(currentPrice, params.side);
  const notional = Math.abs(params.quantity * fillPrice);
  const commission = simulateCommission(notional);

  if (params.side === "buy" && notional + commission > Number(portfolio.freeMargin)) {
    await recordAuditEvent({
      category: "paper_trading",
      action: "order_rejected",
      severity: "warning",
      description: `Insufficient margin: needed $${notional.toFixed(2)} + $${commission.toFixed(2)}, available $${Number(portfolio.freeMargin).toFixed(2)}`,
      metadata: { symbol: params.symbol, quantity: params.quantity, notional, freeMargin: Number(portfolio.freeMargin) },
      correlationId: params.correlationId,
    });
    return { success: false, error: "Insufficient margin" };
  }

  return await db.transaction(async (tx) => {
    const order = await createOrder({
      portfolioId: portfolio.id,
      symbol: params.symbol,
      asset: params.asset,
      side: params.side,
      orderType: params.orderType || "market",
      quantity: String(params.quantity),
      requestedPrice: String(currentPrice),
      sourceStrategyName: params.strategyName,
      sourceSignalId: params.signalId,
    });

    if (!order) throw new Error("Failed to create order");

    await transitionOrder(order.id, "submitted");
    await transitionOrder(order.id, "acknowledged");

    const fill = await recordFill({
      orderId: order.id,
      portfolioId: portfolio.id,
      symbol: params.symbol,
      asset: params.asset,
      side: params.side,
      quantity: String(params.quantity),
      price: String(fillPrice.toFixed(6)),
      fees: String(commission.toFixed(4)),
      slippage: String(Math.abs(fillPrice - currentPrice).toFixed(4)),
      executionLatencyMs: String((Math.random() * 50 + 5).toFixed(2)),
    });

    await transitionOrder(order.id, "filled", undefined, {
      filledPrice: String(fillPrice.toFixed(6)),
      filledQuantity: String(params.quantity),
      fees: String(commission.toFixed(4)),
      slippage: String(Math.abs(fillPrice - currentPrice).toFixed(4)),
    });

    if (params.side === "buy") {
      const [position] = await tx
        .insert(schema.positionsTable)
        .values({
          portfolioId: portfolio.id,
          symbol: params.symbol,
          asset: params.asset,
          side: "buy",
          quantity: String(params.quantity),
          avgEntryPrice: String(fillPrice.toFixed(6)),
          stopLoss: params.stopLoss ? String(params.stopLoss) : undefined,
          takeProfit: params.takeProfit ? String(params.takeProfit) : undefined,
          fees: String(commission.toFixed(4)),
          strategyName: params.strategyName,
          entrySignalId: params.signalId,
        })
        .returning();

      await updatePortfolioBalances(portfolio.id, {
        cashDelta: -(notional + commission),
        feesDelta: commission,
      });

      await recordAuditEvent({
        category: "paper_trading",
        action: "position_opened",
        description: `Opened ${params.side.toUpperCase()} ${params.quantity} ${params.symbol} @ $${fillPrice.toFixed(2)}, fees: $${commission.toFixed(2)}`,
        metadata: { positionId: position.id, orderId: order.id, fillPrice, commission },
        correlationId: params.correlationId,
      });

      return {
        success: true,
        orderId: order.id,
        fillId: fill?.id,
        positionId: position.id,
        fillPrice,
        commission,
        slippage: Math.abs(fillPrice - currentPrice),
      };
    } else {
      const openPositions = await tx
        .select()
        .from(schema.positionsTable)
        .where(
          and(
            eq(schema.positionsTable.portfolioId, portfolio.id),
            eq(schema.positionsTable.symbol, params.symbol),
            eq(schema.positionsTable.status, "open"),
            eq(schema.positionsTable.side, "buy"),
          ),
        )
        .orderBy(schema.positionsTable.openedAt);

      if (openPositions.length === 0) {
        const [shortPos] = await tx
          .insert(schema.positionsTable)
          .values({
            portfolioId: portfolio.id,
            symbol: params.symbol,
            asset: params.asset,
            side: "sell",
            quantity: String(params.quantity),
            avgEntryPrice: String(fillPrice.toFixed(6)),
            stopLoss: params.stopLoss ? String(params.stopLoss) : undefined,
            takeProfit: params.takeProfit ? String(params.takeProfit) : undefined,
            fees: String(commission.toFixed(4)),
            strategyName: params.strategyName,
            entrySignalId: params.signalId,
          })
          .returning();

        await updatePortfolioBalances(portfolio.id, { feesDelta: commission });

        await recordAuditEvent({
          category: "paper_trading",
          action: "position_opened",
          description: `Opened SHORT ${params.quantity} ${params.symbol} @ $${fillPrice.toFixed(2)}, fees: $${commission.toFixed(2)}`,
          metadata: { positionId: shortPos.id, orderId: order.id, fillPrice, commission },
          correlationId: params.correlationId,
        });

        return { success: true, orderId: order.id, positionId: shortPos.id, fillPrice, commission, slippage: Math.abs(fillPrice - currentPrice) };
      }

      let remainingQty = params.quantity;
      let totalPnl = 0;
      let totalEntryCommission = 0;
      const closedIds: string[] = [];

      for (const position of openPositions) {
        if (remainingQty <= 0) break;

        const posQty = Number(position.quantity);
        const closeQty = Math.min(posQty, remainingQty);
        const entryPrice = Number(position.avgEntryPrice);
        const positionPnl = (fillPrice - entryPrice) * closeQty;
        const entryFees = Number(position.fees) * (closeQty / posQty);

        if (closeQty >= posQty) {
          await tx
            .update(schema.positionsTable)
            .set({
              status: "closed",
              avgExitPrice: String(fillPrice.toFixed(6)),
              realizedPnl: String((positionPnl - commission * (closeQty / params.quantity) - entryFees).toFixed(4)),
              fees: String((Number(position.fees) + commission * (closeQty / params.quantity)).toFixed(4)),
              slippage: String((Number(position.slippage) + Math.abs(fillPrice - currentPrice)).toFixed(4)),
              closedAt: new Date(),
              updatedAt: new Date(),
              exitSignalId: params.signalId,
            })
            .where(eq(schema.positionsTable.id, position.id));
        } else {
          await tx
            .update(schema.positionsTable)
            .set({
              quantity: String((posQty - closeQty).toFixed(6)),
              fees: String((Number(position.fees) * ((posQty - closeQty) / posQty)).toFixed(4)),
              updatedAt: new Date(),
            })
            .where(eq(schema.positionsTable.id, position.id));

          await tx
            .insert(schema.positionsTable)
            .values({
              portfolioId: portfolio.id,
              symbol: params.symbol,
              asset: params.asset,
              side: "buy",
              quantity: String(closeQty.toFixed(6)),
              avgEntryPrice: String(entryPrice.toFixed(6)),
              status: "closed",
              avgExitPrice: String(fillPrice.toFixed(6)),
              realizedPnl: String((positionPnl - commission * (closeQty / params.quantity) - entryFees).toFixed(4)),
              fees: String((entryFees + commission * (closeQty / params.quantity)).toFixed(4)),
              slippage: String(Math.abs(fillPrice - currentPrice).toFixed(4)),
              closedAt: new Date(),
              exitSignalId: params.signalId,
              strategyName: position.strategyName,
            });
        }

        totalPnl += positionPnl - entryFees;
        totalEntryCommission += entryFees;
        closedIds.push(position.id);
        remainingQty -= closeQty;
      }

      const netPnl = totalPnl - commission;

      const totalClosedQty = params.quantity - remainingQty;
      const totalEntryNotional = openPositions
        .slice(0, closedIds.length)
        .reduce((s, p) => {
          const pq = Number(p.quantity);
          const closeQ = Math.min(pq, totalClosedQty);
          return s + closeQ * Number(p.avgEntryPrice);
        }, 0);

      await updatePortfolioBalances(portfolio.id, {
        cashDelta: totalEntryNotional + netPnl,
        realizedPnlDelta: netPnl,
        feesDelta: commission,
      });

      await recordAuditEvent({
        category: "paper_trading",
        action: "position_closed",
        description: `Closed ${totalClosedQty} ${params.symbol} @ $${fillPrice.toFixed(2)}, PnL: $${netPnl.toFixed(2)} (${closedIds.length} position(s))`,
        metadata: { closedPositionIds: closedIds, orderId: order.id, fillPrice, pnl: netPnl, commission },
        correlationId: params.correlationId,
      });

      if (remainingQty > 0) {
        logger.warn({ remainingQty, symbol: params.symbol }, "Sell quantity exceeded open positions — excess ignored");
      }

      return { success: true, orderId: order.id, positionIds: closedIds, fillPrice, commission, pnl: netPnl, slippage: Math.abs(fillPrice - currentPrice) };
    }
  });
}

export async function getPaperTradingDashboard() {
  const portfolio = await getOrCreatePortfolio("paper");
  if (!portfolio) return null;

  const summary = await getPortfolioSummary(portfolio.id);
  if (!summary) return null;

  const db = getDb();
  if (!db) return null;

  const openPositions = await db
    .select()
    .from(schema.positionsTable)
    .where(and(eq(schema.positionsTable.portfolioId, portfolio.id), eq(schema.positionsTable.status, "open")));

  const closedPositions = await db
    .select()
    .from(schema.positionsTable)
    .where(and(eq(schema.positionsTable.portfolioId, portfolio.id), eq(schema.positionsTable.status, "closed")))
    .orderBy(desc(schema.positionsTable.closedAt))
    .limit(20);

  const recentOrders = await db
    .select()
    .from(schema.ordersTable)
    .where(eq(schema.ordersTable.portfolioId, portfolio.id))
    .orderBy(desc(schema.ordersTable.createdAt))
    .limit(20);

  const wins = closedPositions.filter(p => Number(p.realizedPnl) > 0);
  const losses = closedPositions.filter(p => Number(p.realizedPnl) <= 0);
  const winRate = closedPositions.length > 0 ? (wins.length / closedPositions.length) * 100 : 0;
  const avgWin = wins.length > 0 ? wins.reduce((s, p) => s + Number(p.realizedPnl), 0) / wins.length : 0;
  const avgLoss = losses.length > 0 ? Math.abs(losses.reduce((s, p) => s + Number(p.realizedPnl), 0) / losses.length) : 0;
  const profitFactor = avgLoss > 0 ? (avgWin * wins.length) / (avgLoss * losses.length) : wins.length > 0 ? Infinity : 0;
  const expectancy = closedPositions.length > 0
    ? closedPositions.reduce((s, p) => s + Number(p.realizedPnl), 0) / closedPositions.length
    : 0;

  return {
    portfolio: summary,
    openPositions: openPositions.map(p => ({
      id: p.id,
      symbol: p.symbol,
      asset: p.asset,
      side: p.side,
      quantity: Number(p.quantity),
      avgEntryPrice: Number(p.avgEntryPrice),
      unrealizedPnl: Number(p.unrealizedPnl),
      stopLoss: p.stopLoss ? Number(p.stopLoss) : null,
      takeProfit: p.takeProfit ? Number(p.takeProfit) : null,
      openedAt: p.openedAt.toISOString(),
      strategyName: p.strategyName,
    })),
    closedPositions: closedPositions.map(p => ({
      id: p.id,
      symbol: p.symbol,
      asset: p.asset,
      side: p.side,
      quantity: Number(p.quantity),
      entryPrice: Number(p.avgEntryPrice),
      exitPrice: p.avgExitPrice ? Number(p.avgExitPrice) : null,
      realizedPnl: Number(p.realizedPnl),
      fees: Number(p.fees),
      openedAt: p.openedAt.toISOString(),
      closedAt: p.closedAt?.toISOString() ?? null,
    })),
    recentOrders: recentOrders.map(o => ({
      id: o.id,
      symbol: o.symbol,
      side: o.side,
      orderType: o.orderType,
      status: o.status,
      quantity: Number(o.quantity),
      requestedPrice: o.requestedPrice ? Number(o.requestedPrice) : null,
      filledPrice: o.filledPrice ? Number(o.filledPrice) : null,
      fees: Number(o.fees),
      createdAt: o.createdAt.toISOString(),
    })),
    stats: {
      totalTrades: closedPositions.length,
      winRate,
      avgWin,
      avgLoss,
      profitFactor,
      expectancy,
      wins: wins.length,
      losses: losses.length,
    },
  };
}
