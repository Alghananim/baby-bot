import { pgTable, uuid, varchar, timestamp, text, jsonb, index } from "drizzle-orm/pg-core";
import { alertSeverityEnum } from "./enums";

export const auditEventsTable = pgTable("audit_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  correlationId: varchar("correlation_id", { length: 128 }),
  category: varchar("category", { length: 64 }).notNull(),
  action: varchar("action", { length: 128 }).notNull(),
  severity: alertSeverityEnum("severity").notNull().default("info"),
  actor: varchar("actor", { length: 128 }).notNull().default("system"),
  targetType: varchar("target_type", { length: 64 }),
  targetId: varchar("target_id", { length: 128 }),
  description: text("description").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_audit_category").on(table.category),
  index("idx_audit_severity").on(table.severity),
  index("idx_audit_created").on(table.createdAt),
  index("idx_audit_correlation").on(table.correlationId),
]);

export type AuditEvent = typeof auditEventsTable.$inferSelect;
export type InsertAuditEvent = typeof auditEventsTable.$inferInsert;
