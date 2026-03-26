import { pgTable, uuid, varchar, numeric, timestamp, text, jsonb, index } from "drizzle-orm/pg-core";
import { orderSideEnum, orderTypeEnum, orderStatusEnum, assetEnum } from "./enums";
import { portfoliosTable } from "./portfolios";

export const ordersTable = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  portfolioId: uuid("portfolio_id").notNull().references(() => portfoliosTable.id),
  externalBrokerId: varchar("external_broker_id", { length: 128 }),
  idempotencyKey: varchar("idempotency_key", { length: 128 }).unique(),
  symbol: varchar("symbol", { length: 32 }).notNull(),
  asset: assetEnum("asset").notNull(),
  side: orderSideEnum("side").notNull(),
  orderType: orderTypeEnum("order_type").notNull(),
  status: orderStatusEnum("status").notNull().default("pending"),
  quantity: numeric("quantity", { precision: 18, scale: 6 }).notNull(),
  requestedPrice: numeric("requested_price", { precision: 18, scale: 6 }),
  filledPrice: numeric("filled_price", { precision: 18, scale: 6 }),
  filledQuantity: numeric("filled_quantity", { precision: 18, scale: 6 }).default("0"),
  stopPrice: numeric("stop_price", { precision: 18, scale: 6 }),
  limitPrice: numeric("limit_price", { precision: 18, scale: 6 }),
  fees: numeric("fees", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  slippageEstimate: numeric("slippage_estimate", { precision: 18, scale: 4 }),
  sourceStrategyName: varchar("source_strategy_name", { length: 128 }),
  sourceSignalId: uuid("source_signal_id"),
  positionId: uuid("position_id"),
  statusTimeline: jsonb("status_timeline").$type<Array<{ status: string; timestamp: string; reason?: string }>>().default([]),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_orders_portfolio").on(table.portfolioId),
  index("idx_orders_status").on(table.status),
  index("idx_orders_symbol").on(table.symbol),
  index("idx_orders_idempotency").on(table.idempotencyKey),
]);

export type Order = typeof ordersTable.$inferSelect;
export type InsertOrder = typeof ordersTable.$inferInsert;
