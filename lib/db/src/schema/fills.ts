import { pgTable, uuid, varchar, numeric, timestamp, index } from "drizzle-orm/pg-core";
import { orderSideEnum, assetEnum } from "./enums";
import { ordersTable } from "./orders";
import { portfoliosTable } from "./portfolios";

export const fillsTable = pgTable("fills", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => ordersTable.id),
  portfolioId: uuid("portfolio_id").notNull().references(() => portfoliosTable.id),
  symbol: varchar("symbol", { length: 32 }).notNull(),
  asset: assetEnum("asset").notNull(),
  side: orderSideEnum("side").notNull(),
  quantity: numeric("quantity", { precision: 18, scale: 6 }).notNull(),
  price: numeric("price", { precision: 18, scale: 6 }).notNull(),
  fees: numeric("fees", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  slippage: numeric("slippage", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  executionLatencyMs: numeric("execution_latency_ms", { precision: 10, scale: 2 }),
  filledAt: timestamp("filled_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_fills_order").on(table.orderId),
  index("idx_fills_portfolio").on(table.portfolioId),
  index("idx_fills_filled_at").on(table.filledAt),
]);

export type Fill = typeof fillsTable.$inferSelect;
export type InsertFill = typeof fillsTable.$inferInsert;
