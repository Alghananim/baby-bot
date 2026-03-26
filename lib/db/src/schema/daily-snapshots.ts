import { pgTable, uuid, date, numeric, integer, timestamp, jsonb, index, unique } from "drizzle-orm/pg-core";
import { portfoliosTable } from "./portfolios";

export const dailySnapshotsTable = pgTable("daily_snapshots", {
  id: uuid("id").defaultRandom().primaryKey(),
  portfolioId: uuid("portfolio_id").notNull().references(() => portfoliosTable.id),
  snapshotDate: date("snapshot_date").notNull(),
  equity: numeric("equity", { precision: 18, scale: 4 }).notNull(),
  cashBalance: numeric("cash_balance", { precision: 18, scale: 4 }).notNull(),
  realizedPnl: numeric("realized_pnl", { precision: 18, scale: 4 }).notNull(),
  unrealizedPnl: numeric("unrealized_pnl", { precision: 18, scale: 4 }).notNull(),
  dailyReturn: numeric("daily_return", { precision: 10, scale: 6 }),
  drawdown: numeric("drawdown", { precision: 10, scale: 6 }),
  peakEquity: numeric("peak_equity", { precision: 18, scale: 4 }),
  openPositions: integer("open_positions").notNull().default(0),
  tradesExecuted: integer("trades_executed").notNull().default(0),
  cumulativeFees: numeric("cumulative_fees", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  assetExposure: jsonb("asset_exposure").$type<Record<string, number>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_snapshots_portfolio_date").on(table.portfolioId, table.snapshotDate),
  unique("uq_snapshot_portfolio_date").on(table.portfolioId, table.snapshotDate),
]);

export type DailySnapshot = typeof dailySnapshotsTable.$inferSelect;
export type InsertDailySnapshot = typeof dailySnapshotsTable.$inferInsert;
