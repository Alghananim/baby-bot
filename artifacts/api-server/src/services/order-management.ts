import { eq, desc, and } from "drizzle-orm";
import { randomUUID } from "crypto";
import { getDb, schema } from "../lib/db";
import { logger } from "../lib/logger";
import type { InsertOrder } from "@workspace/db/schema";

type OrderStatus = "pending" | "submitted" | "acknowledged" | "partially_filled" | "filled" | "cancelled" | "rejected" | "expired";

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["submitted", "cancelled", "rejected"],
  submitted: ["acknowledged", "cancelled", "rejected"],
  acknowledged: ["partially_filled", "filled", "cancelled", "rejected", "expired"],
  partially_filled: ["partially_filled", "filled", "cancelled"],
  filled: [],
  cancelled: [],
  rejected: [],
  expired: [],
};

function addTimelineEntry(
  timeline: Array<{ status: string; timestamp: string; reason?: string }>,
  status: string,
  reason?: string,
) {
  return [...timeline, { status, timestamp: new Date().toISOString(), reason }];
}

export async function createOrder(params: {
  portfolioId: string;
  symbol: string;
  asset: "gold" | "oil";
  side: "buy" | "sell";
  orderType: "market" | "limit" | "stop" | "stop_limit";
  quantity: string;
  requestedPrice?: string;
  stopPrice?: string;
  limitPrice?: string;
  sourceStrategyName?: string;
  sourceSignalId?: string;
  idempotencyKey?: string;
}) {
  const db = getDb();
  if (!db) return null;

  if (params.idempotencyKey) {
    const existing = await db
      .select()
      .from(schema.ordersTable)
      .where(eq(schema.ordersTable.idempotencyKey, params.idempotencyKey))
      .limit(1);
    if (existing.length > 0) {
      logger.info({ orderId: existing[0].id, idempotencyKey: params.idempotencyKey }, "Idempotent order already exists");
      return existing[0];
    }
  }

  const timeline = addTimelineEntry([], "pending");

  const [order] = await db
    .insert(schema.ordersTable)
    .values({
      portfolioId: params.portfolioId,
      symbol: params.symbol,
      asset: params.asset,
      side: params.side,
      orderType: params.orderType,
      quantity: params.quantity,
      requestedPrice: params.requestedPrice,
      stopPrice: params.stopPrice,
      limitPrice: params.limitPrice,
      sourceStrategyName: params.sourceStrategyName,
      sourceSignalId: params.sourceSignalId,
      idempotencyKey: params.idempotencyKey || randomUUID(),
      statusTimeline: timeline,
    })
    .returning();

  logger.info({ orderId: order.id, symbol: params.symbol, side: params.side, type: params.orderType }, "Order created");
  return order;
}

export async function transitionOrder(
  orderId: string,
  newStatus: OrderStatus,
  reason?: string,
  fillData?: { filledPrice: string; filledQuantity: string; fees: string; slippage?: string },
) {
  const db = getDb();
  if (!db) return null;

  const [order] = await db
    .select()
    .from(schema.ordersTable)
    .where(eq(schema.ordersTable.id, orderId));

  if (!order) {
    logger.error({ orderId }, "Order not found for transition");
    return null;
  }

  const currentStatus = order.status as OrderStatus;
  const allowed = VALID_TRANSITIONS[currentStatus];
  if (!allowed.includes(newStatus)) {
    logger.warn({ orderId, from: currentStatus, to: newStatus }, "Invalid order status transition");
    return null;
  }

  const timeline = addTimelineEntry(
    (order.statusTimeline as Array<{ status: string; timestamp: string; reason?: string }>) || [],
    newStatus,
    reason,
  );

  const updates: Record<string, unknown> = {
    status: newStatus,
    statusTimeline: timeline,
    updatedAt: new Date(),
  };

  if (fillData) {
    updates.filledPrice = fillData.filledPrice;
    updates.filledQuantity = fillData.filledQuantity;
    updates.fees = fillData.fees;
    if (fillData.slippage) updates.slippageEstimate = fillData.slippage;
  }

  if (reason && (newStatus === "rejected" || newStatus === "cancelled")) {
    updates.errorMessage = reason;
  }

  const [updated] = await db
    .update(schema.ordersTable)
    .set(updates)
    .where(eq(schema.ordersTable.id, orderId))
    .returning();

  logger.info({ orderId, from: currentStatus, to: newStatus, reason }, "Order transitioned");
  return updated;
}

export async function getOrdersByPortfolio(portfolioId: string, status?: OrderStatus, limit = 50) {
  const db = getDb();
  if (!db) return [];

  const conditions = [eq(schema.ordersTable.portfolioId, portfolioId)];
  if (status) conditions.push(eq(schema.ordersTable.status, status));

  return db
    .select()
    .from(schema.ordersTable)
    .where(and(...conditions))
    .orderBy(desc(schema.ordersTable.createdAt))
    .limit(limit);
}

export async function getOrderById(orderId: string) {
  const db = getDb();
  if (!db) return null;

  const [order] = await db
    .select()
    .from(schema.ordersTable)
    .where(eq(schema.ordersTable.id, orderId));

  return order || null;
}

export async function recordFill(params: {
  orderId: string;
  portfolioId: string;
  symbol: string;
  asset: "gold" | "oil";
  side: "buy" | "sell";
  quantity: string;
  price: string;
  fees: string;
  slippage?: string;
  executionLatencyMs?: string;
}) {
  const db = getDb();
  if (!db) return null;

  const [fill] = await db
    .insert(schema.fillsTable)
    .values({
      orderId: params.orderId,
      portfolioId: params.portfolioId,
      symbol: params.symbol,
      asset: params.asset,
      side: params.side,
      quantity: params.quantity,
      price: params.price,
      fees: params.fees,
      slippage: params.slippage || "0",
      executionLatencyMs: params.executionLatencyMs,
    })
    .returning();

  logger.info({ fillId: fill.id, orderId: params.orderId, price: params.price }, "Fill recorded");
  return fill;
}
