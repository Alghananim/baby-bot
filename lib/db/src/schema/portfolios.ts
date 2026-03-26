import { pgTable, uuid, varchar, numeric, timestamp, boolean } from "drizzle-orm/pg-core";
import { executionModeEnum } from "./enums";

export const portfoliosTable = pgTable("portfolios", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 128 }).notNull(),
  mode: executionModeEnum("mode").notNull().default("paper"),
  cashBalance: numeric("cash_balance", { precision: 18, scale: 4 }).notNull().default("100000.0000"),
  equity: numeric("equity", { precision: 18, scale: 4 }).notNull().default("100000.0000"),
  usedMargin: numeric("used_margin", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  freeMargin: numeric("free_margin", { precision: 18, scale: 4 }).notNull().default("100000.0000"),
  realizedPnl: numeric("realized_pnl", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  unrealizedPnl: numeric("unrealized_pnl", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  cumulativeFees: numeric("cumulative_fees", { precision: 18, scale: 4 }).notNull().default("0.0000"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Portfolio = typeof portfoliosTable.$inferSelect;
export type InsertPortfolio = typeof portfoliosTable.$inferInsert;
