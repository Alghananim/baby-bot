import { Router } from "express";
import { getAlerts, acknowledgeAlert, resolveAlert, getAlertSummary, getAuditEvents } from "../services/alert-engine";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const severity = req.query.severity as "info" | "warning" | "critical" | undefined;
    const status = req.query.status as "active" | "acknowledged" | "resolved" | undefined;
    const limit = parseInt(req.query.limit as string) || 100;

    const alerts = await getAlerts({ severity, status, limit: Math.min(limit, 500) });
    const summary = await getAlertSummary();

    res.json({ summary, alerts });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch alerts" });
  }
});

router.post("/:alertId/acknowledge", async (req, res) => {
  try {
    const updated = await acknowledgeAlert(req.params.alertId, req.body?.acknowledgedBy);
    if (!updated) return res.status(404).json({ error: "Alert not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to acknowledge alert" });
  }
});

router.post("/:alertId/resolve", async (req, res) => {
  try {
    const updated = await resolveAlert(req.params.alertId);
    if (!updated) return res.status(404).json({ error: "Alert not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to resolve alert" });
  }
});

router.get("/audit", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const category = req.query.category as string | undefined;

    const events = await getAuditEvents(Math.min(limit, 500), category);
    res.json({ total: events.length, events });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch audit events" });
  }
});

export default router;
