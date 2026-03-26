import { pgTable, uuid, varchar, numeric, timestamp, integer, index } from "drizzle-orm/pg-core";
import { orderSideEnum, positionStatusEnum, assetEnum } from "./enums";
import { portfoliosTable } from "./portfolios";

export const positionsTable = pgTable("positions", {
  id: uuid("id").defaultRandom().primaryKey(),
  portfolioId: uuid("portfolio_id").notNull().references(() => portfoliosTable.id),
  symbol: varchar("symbol", { length: 32 }).notNull(),
  asset: assetEnum("asset").notNull(),
  side: orderSideEnum("side").notNull(),
  status: positionStatusEnum("status").notNull().default("open"),
  quantity: numeric("quantity", { precision: 18, scale: 6 }).notNull(),
  avgEntryPrice: numeric("avg_entry_price", { precision: 18, scale: 6 }).notNull(),
  avgExitPrice: numeric("avg_exit_price", { precision: 18, scale: 6 }),
  stopLoss: numeric("stop_loss", { precision: 18, scale: 6 }),
  takeProfit: numeric("take_profit", { precision: 18, scale: 6 }),
  trailingStop: numeric("trailing_stop", { precision: 18, scale: 6 }),
  unrealizedPnl: numeric("unrealized_pnl", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  realizedPnl: numeric("realized_pnl", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  fees: numeric("fees", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  slippage: numeric("slippage", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  entrySignalId: uuid("entry_signal_id"),
  exitSignalId: uuid("exit_signal_id"),
  strategyName: varchar("strategy_name", { length: 128 }),
  modelVersion: varchar("model_version", { length: 64 }),
  openedAt: timestamp("opened_at", { withTimezone: true }).defaultNow().notNull(),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_positions_portfolio").on(table.portfolioId),
  index("idx_positions_status").on(table.status),
  index("idx_positions_symbol").on(table.symbol),
]);

export type Position = typeof positionsTable.$inferSelect;
export type InsertPosition = typeof positionsTable.$inferInsert;
