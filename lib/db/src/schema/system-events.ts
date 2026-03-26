import { pgTable, uuid, varchar, timestamp, text, jsonb, index } from "drizzle-orm/pg-core";
import { alertSeverityEnum } from "./enums";

export const systemEventsTable = pgTable("system_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventType: varchar("event_type", { length: 128 }).notNull(),
  severity: alertSeverityEnum("severity").notNull().default("info"),
  source: varchar("source", { length: 128 }).notNull(),
  message: text("message").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  correlationId: varchar("correlation_id", { length: 128 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  index("idx_system_events_type").on(table.eventType),
  index("idx_system_events_created").on(table.createdAt),
]);

export type SystemEvent = typeof systemEventsTable.$inferSelect;
export type InsertSystemEvent = typeof systemEventsTable.$inferInsert;
