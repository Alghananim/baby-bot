import { eq, desc, and, sql } from "drizzle-orm";
import { getDb, schema } from "../lib/db";
import { logger } from "../lib/logger";

const DEFAULT_CASH = "100000.0000";

export async function getOrCreatePortfolio(mode: "paper" | "live" = "paper") {
  const db = getDb();
  if (!db) return null;

  const existing = await db
    .select()
    .from(schema.portfoliosTable)
    .where(and(eq(schema.portfoliosTable.mode, mode), eq(schema.portfoliosTable.isActive, true)))
    .limit(1);

  if (existing.length > 0) return existing[0];

  const [created] = await db
    .insert(schema.portfoliosTable)
    .values({ name: `${mode}-default`, mode, cashBalance: DEFAULT_CASH, equity: DEFAULT_CASH, freeMargin: DEFAULT_CASH })
    .returning();

  logger.info({ portfolioId: created.id, mode }, "Created default portfolio");
  return created;
}

export async function getPortfolioSummary(portfolioId: string) {
  const db = getDb();
  if (!db) return null;

  const [portfolio] = await db
    .select()
    .from(schema.portfoliosTable)
    .where(eq(schema.portfoliosTable.id, portfolioId));

  if (!portfolio) return null;

  const openPositions = await db
    .select()
    .from(schema.positionsTable)
    .where(and(eq(schema.positionsTable.portfolioId, portfolioId), eq(schema.positionsTable.status, "open")));

  const recentOrders = await db
    .select()
    .from(schema.ordersTable)
    .where(eq(schema.ordersTable.portfolioId, portfolioId))
    .orderBy(desc(schema.ordersTable.createdAt))
    .limit(20);

  const totalExposure = openPositions.reduce((sum, p) => {
    return sum + Math.abs(Number(p.quantity) * Number(p.avgEntryPrice));
  }, 0);

  const goldExposure = openPositions
    .filter(p => p.asset === "gold")
    .reduce((sum, p) => sum + Math.abs(Number(p.quantity) * Number(p.avgEntryPrice)), 0);

  const oilExposure = openPositions
    .filter(p => p.asset === "oil")
    .reduce((sum, p) => sum + Math.abs(Number(p.quantity) * Number(p.avgEntryPrice)), 0);

  return {
    ...portfolio,
    cashBalance: Number(portfolio.cashBalance),
    equity: Number(portfolio.equity),
    usedMargin: Number(portfolio.usedMargin),
    freeMargin: Number(portfolio.freeMargin),
    realizedPnl: Number(portfolio.realizedPnl),
    unrealizedPnl: Number(portfolio.unrealizedPnl),
    cumulativeFees: Number(portfolio.cumulativeFees),
    openPositionCount: openPositions.length,
    recentOrderCount: recentOrders.length,
    totalExposure,
    goldExposure,
    oilExposure,
    portfolioHeat: Number(portfolio.equity) > 0 ? totalExposure / Number(portfolio.equity) : 0,
  };
}

export async function updatePortfolioBalances(
  portfolioId: string,
  updates: {
    cashDelta?: number;
    realizedPnlDelta?: number;
    unrealizedPnl?: number;
    feesDelta?: number;
  },
) {
  const db = getDb();
  if (!db) return null;

  const setClauses: Record<string, unknown> = {
    updatedAt: new Date(),
  };

  if (updates.cashDelta !== undefined) {
    setClauses.cashBalance = sql`${schema.portfoliosTable.cashBalance}::numeric + ${updates.cashDelta}`;
  }
  if (updates.realizedPnlDelta !== undefined) {
    setClauses.realizedPnl = sql`${schema.portfoliosTable.realizedPnl}::numeric + ${updates.realizedPnlDelta}`;
  }
  if (updates.unrealizedPnl !== undefined) {
    setClauses.unrealizedPnl = String(updates.unrealizedPnl);
  }
  if (updates.feesDelta !== undefined) {
    setClauses.cumulativeFees = sql`${schema.portfoliosTable.cumulativeFees}::numeric + ${updates.feesDelta}`;
  }

  const [updated] = await db
    .update(schema.portfoliosTable)
    .set(setClauses)
    .where(eq(schema.portfoliosTable.id, portfolioId))
    .returning();

  if (updated) {
    const newEquity = Number(updated.cashBalance) + Number(updated.unrealizedPnl);
    await db
      .update(schema.portfoliosTable)
      .set({
        equity: String(newEquity.toFixed(4)),
        freeMargin: String((newEquity - Number(updated.usedMargin)).toFixed(4)),
      })
      .where(eq(schema.portfoliosTable.id, portfolioId));
  }

  return updated;
}

export async function takeDailySnapshot(portfolioId: string) {
  const db = getDb();
  if (!db) return null;

  const summary = await getPortfolioSummary(portfolioId);
  if (!summary) return null;

  const today = new Date().toISOString().split("T")[0];

  const previousSnapshot = await db
    .select()
    .from(schema.dailySnapshotsTable)
    .where(eq(schema.dailySnapshotsTable.portfolioId, portfolioId))
    .orderBy(desc(schema.dailySnapshotsTable.snapshotDate))
    .limit(1);

  const prevEquity = previousSnapshot.length > 0 ? Number(previousSnapshot[0].equity) : Number(DEFAULT_CASH);
  const dailyReturn = prevEquity > 0 ? (summary.equity - prevEquity) / prevEquity : 0;

  const allSnapshots = await db
    .select({ equity: schema.dailySnapshotsTable.equity })
    .from(schema.dailySnapshotsTable)
    .where(eq(schema.dailySnapshotsTable.portfolioId, portfolioId))
    .orderBy(schema.dailySnapshotsTable.snapshotDate);

  let peakEquity = Number(DEFAULT_CASH);
  for (const s of allSnapshots) {
    peakEquity = Math.max(peakEquity, Number(s.equity));
  }
  peakEquity = Math.max(peakEquity, summary.equity);
  const drawdown = peakEquity > 0 ? (summary.equity - peakEquity) / peakEquity : 0;

  const [snapshot] = await db
    .insert(schema.dailySnapshotsTable)
    .values({
      portfolioId,
      snapshotDate: today,
      equity: String(summary.equity.toFixed(4)),
      cashBalance: String(summary.cashBalance.toFixed(4)),
      realizedPnl: String(summary.realizedPnl.toFixed(4)),
      unrealizedPnl: String(summary.unrealizedPnl.toFixed(4)),
      dailyReturn: String(dailyReturn.toFixed(6)),
      drawdown: String(drawdown.toFixed(6)),
      peakEquity: String(peakEquity.toFixed(4)),
      openPositions: summary.openPositionCount,
      tradesExecuted: 0,
      cumulativeFees: String(summary.cumulativeFees.toFixed(4)),
      assetExposure: { gold: summary.goldExposure, oil: summary.oilExposure },
    })
    .onConflictDoUpdate({
      target: [schema.dailySnapshotsTable.portfolioId, schema.dailySnapshotsTable.snapshotDate],
      set: {
        equity: String(summary.equity.toFixed(4)),
        cashBalance: String(summary.cashBalance.toFixed(4)),
        realizedPnl: String(summary.realizedPnl.toFixed(4)),
        unrealizedPnl: String(summary.unrealizedPnl.toFixed(4)),
        dailyReturn: String(dailyReturn.toFixed(6)),
        drawdown: String(drawdown.toFixed(6)),
        peakEquity: String(peakEquity.toFixed(4)),
        openPositions: summary.openPositionCount,
        cumulativeFees: String(summary.cumulativeFees.toFixed(4)),
        assetExposure: { gold: summary.goldExposure, oil: summary.oilExposure },
      },
    })
    .returning();

  return snapshot;
}

export async function getEquityCurve(portfolioId: string) {
  const db = getDb();
  if (!db) return [];

  return db
    .select({
      date: schema.dailySnapshotsTable.snapshotDate,
      equity: schema.dailySnapshotsTable.equity,
      drawdown: schema.dailySnapshotsTable.drawdown,
      dailyReturn: schema.dailySnapshotsTable.dailyReturn,
      openPositions: schema.dailySnapshotsTable.openPositions,
    })
    .from(schema.dailySnapshotsTable)
    .where(eq(schema.dailySnapshotsTable.portfolioId, portfolioId))
    .orderBy(schema.dailySnapshotsTable.snapshotDate);
}
