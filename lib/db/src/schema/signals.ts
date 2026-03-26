import { pgTable, uuid, varchar, numeric, timestamp, text, jsonb, boolean, index } from "drizzle-orm/pg-core";
import { signalDirectionEnum, assetEnum } from "./enums";

export const signalsTable = pgTable("signals", {
  id: uuid("id").defaultRandom().primaryKey(),
  strategyName: varchar("strategy_name", { length: 128 }).notNull(),
  modelVersion: varchar("model_version", { length: 64 }),
  symbol: varchar("symbol", { length: 32 }).notNull(),
  asset: assetEnum("asset").notNull(),
  direction: signalDirectionEnum("direction").notNull(),
  confidence: numeric("confidence", { precision: 5, scale: 4 }).notNull(),
  expectedReturn: numeric("expected_return", { precision: 10, scale: 6 }),
  suggestedSize: numeric("suggested_size", { precision: 18, scale: 6 }),
  suggestedStopLoss: numeric("suggested_stop_loss", { precision: 18, scale: 6 }),
  suggestedTakeProfit: numeric("suggested_take_profit", { precision: 18, scale: 6 }),
  rationale: text("rationale"),
  features: jsonb("features").$type<Record<string, number>>(),
  vetoed: boolean("vetoed").notNull().default(false),
  vetoReason: text("veto_reason"),
  executedOrderId: uuid("executed_order_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_signals_strategy").on(table.strategyName),
  index("idx_signals_asset").on(table.asset),
  index("idx_signals_created").on(table.createdAt),
]);

export type Signal = typeof signalsTable.$inferSelect;
export type InsertSignal = typeof signalsTable.$inferInsert;
