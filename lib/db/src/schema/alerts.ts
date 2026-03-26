import { pgTable, uuid, varchar, timestamp, text, jsonb, index } from "drizzle-orm/pg-core";
import { alertSeverityEnum, alertStatusEnum } from "./enums";

export const alertsTable = pgTable("alerts", {
  id: uuid("id").defaultRandom().primaryKey(),
  alertType: varchar("alert_type", { length: 128 }).notNull(),
  severity: alertSeverityEnum("severity").notNull(),
  status: alertStatusEnum("status").notNull().default("active"),
  title: varchar("title", { length: 256 }).notNull(),
  message: text("message").notNull(),
  source: varchar("source", { length: 128 }).notNull(),
  deduplicationKey: varchar("deduplication_key", { length: 256 }),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  acknowledgedBy: varchar("acknowledged_by", { length: 128 }),
  acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_alerts_severity").on(table.severity),
  index("idx_alerts_status").on(table.status),
  index("idx_alerts_type").on(table.alertType),
  index("idx_alerts_created").on(table.createdAt),
  index("idx_alerts_dedup").on(table.deduplicationKey),
]);

export type Alert = typeof alertsTable.$inferSelect;
export type InsertAlert = typeof alertsTable.$inferInsert;
