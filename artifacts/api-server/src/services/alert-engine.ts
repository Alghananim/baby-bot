import { eq, desc, and, sql } from "drizzle-orm";
import { getDb, schema } from "../lib/db";
import { logger } from "../lib/logger";

type AlertSeverity = "info" | "warning" | "critical";
type AlertStatus = "active" | "acknowledged" | "resolved" | "expired";

export async function createAlert(params: {
  alertType: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  source: string;
  deduplicationKey?: string;
  metadata?: Record<string, unknown>;
}) {
  const db = getDb();
  if (!db) return null;

  if (params.deduplicationKey) {
    const existing = await db
      .select()
      .from(schema.alertsTable)
      .where(
        and(
          eq(schema.alertsTable.deduplicationKey, params.deduplicationKey),
          eq(schema.alertsTable.status, "active"),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      logger.debug({ alertType: params.alertType, dedup: params.deduplicationKey }, "Alert deduplicated");
      return existing[0];
    }
  }

  const [alert] = await db
    .insert(schema.alertsTable)
    .values(params)
    .returning();

  logger.info({ alertId: alert.id, type: params.alertType, severity: params.severity }, "Alert created");
  return alert;
}

export async function getAlerts(filters?: {
  severity?: AlertSeverity;
  status?: AlertStatus;
  limit?: number;
}) {
  const db = getDb();
  if (!db) return [];

  const conditions = [];
  if (filters?.severity) conditions.push(eq(schema.alertsTable.severity, filters.severity));
  if (filters?.status) conditions.push(eq(schema.alertsTable.status, filters.status));

  return db
    .select()
    .from(schema.alertsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(schema.alertsTable.createdAt))
    .limit(filters?.limit ?? 100);
}

export async function acknowledgeAlert(alertId: string, acknowledgedBy = "owner") {
  const db = getDb();
  if (!db) return null;

  const [updated] = await db
    .update(schema.alertsTable)
    .set({
      status: "acknowledged",
      acknowledgedBy,
      acknowledgedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(schema.alertsTable.id, alertId))
    .returning();

  return updated;
}

export async function resolveAlert(alertId: string) {
  const db = getDb();
  if (!db) return null;

  const [updated] = await db
    .update(schema.alertsTable)
    .set({
      status: "resolved",
      resolvedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(schema.alertsTable.id, alertId))
    .returning();

  return updated;
}

export async function getAlertSummary() {
  const db = getDb();
  if (!db) return { total: 0, active: 0, critical: 0, warning: 0, info: 0, unacknowledged: 0 };

  const activeAlerts = await db
    .select()
    .from(schema.alertsTable)
    .where(eq(schema.alertsTable.status, "active"));

  return {
    total: activeAlerts.length,
    active: activeAlerts.length,
    critical: activeAlerts.filter(a => a.severity === "critical").length,
    warning: activeAlerts.filter(a => a.severity === "warning").length,
    info: activeAlerts.filter(a => a.severity === "info").length,
    unacknowledged: activeAlerts.length,
  };
}

export async function recordAuditEvent(params: {
  category: string;
  action: string;
  severity?: AlertSeverity;
  actor?: string;
  targetType?: string;
  targetId?: string;
  description: string;
  metadata?: Record<string, unknown>;
  correlationId?: string;
}) {
  const db = getDb();
  if (!db) return null;

  const [event] = await db
    .insert(schema.auditEventsTable)
    .values({
      ...params,
      severity: params.severity || "info",
      actor: params.actor || "system",
    })
    .returning();

  return event;
}

export async function getAuditEvents(limit = 50, category?: string) {
  const db = getDb();
  if (!db) return [];

  const conditions = category ? [eq(schema.auditEventsTable.category, category)] : [];

  return db
    .select()
    .from(schema.auditEventsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(schema.auditEventsTable.createdAt))
    .limit(limit);
}

export async function recordSystemEvent(params: {
  eventType: string;
  severity?: AlertSeverity;
  source: string;
  message: string;
  metadata?: Record<string, unknown>;
  correlationId?: string;
}) {
  const db = getDb();
  if (!db) return null;

  const [event] = await db
    .insert(schema.systemEventsTable)
    .values({
      ...params,
      severity: params.severity || "info",
    })
    .returning();

  return event;
}
