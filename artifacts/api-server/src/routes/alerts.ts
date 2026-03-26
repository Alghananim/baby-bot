import { Router, type IRouter } from "express";
import { GetAlertsResponse, DismissAlertResponse } from "@workspace/api-zod";

const alerts = [
  { id: "a1", category: "opportunity" as const, severity: "opportunity" as const, title: "Oil Long Entry Window", message: "Supply disruption signals confirmed. Momentum aligned with geopolitical catalyst. Entry zone: $78.20-$78.50", timestamp: new Date(Date.now() - 2 * 3600000), dismissed: false, relatedAsset: "oil" as const, relatedMinds: ["Geopolitical Monitor", "Momentum Tracker"], actionRequired: true },
  { id: "a2", category: "warning" as const, severity: "warning" as const, title: "Gold Volatility Expansion Imminent", message: "Volatility compression pattern detected on gold. Expect significant price movement within 24-48 hours. Review position sizes.", timestamp: new Date(Date.now() - 4 * 3600000), dismissed: false, relatedAsset: "gold" as const, relatedMinds: ["Volatility Guardian"], actionRequired: false },
  { id: "a3", category: "sourceIssue" as const, severity: "warning" as const, title: "Technical Analysis Wire Degraded", message: "Signal latency increased to 15 minutes. Data quality below acceptable threshold. Using alternative signals.", timestamp: new Date(Date.now() - 6 * 3600000), dismissed: false, relatedAsset: "both" as const, relatedMinds: [], actionRequired: false },
  { id: "a4", category: "executionUpdate" as const, severity: "info" as const, title: "Oil Position Update", message: "Oil long position +0.98% ($770). Approaching first resistance at $80.00. Trailing stop adjusted to $78.50.", timestamp: new Date(Date.now() - 1 * 3600000), dismissed: false, relatedAsset: "oil" as const, relatedMinds: ["Execution Strategist"], actionRequired: false },
  { id: "a5", category: "reviewInsight" as const, severity: "info" as const, title: "Pattern Recognition Update", message: "Gold ascending triangle at 78% completion. Historical success rate for this pattern: 72%. Monitoring for breakout confirmation.", timestamp: new Date(Date.now() - 3 * 3600000), dismissed: false, relatedAsset: "gold" as const, relatedMinds: ["Pattern Detective"], actionRequired: false },
  { id: "a6", category: "riskBlock" as const, severity: "risk" as const, title: "Correlation Anomaly Detected", message: "Gold-DXY inverse correlation has weakened significantly. This could indicate a regime change. Extra caution advised on gold positions.", timestamp: new Date(Date.now() - 8 * 3600000), dismissed: true, relatedAsset: "gold" as const, relatedMinds: ["Correlation Weaver"], actionRequired: true },
  { id: "a7", category: "warning" as const, severity: "warning" as const, title: "Sentiment Overcrowding — Oil", message: "Bullish sentiment on oil has reached extreme levels. Contrarian risk elevated. Consider tightening stops on oil longs.", timestamp: new Date(Date.now() - 5 * 3600000), dismissed: false, relatedAsset: "oil" as const, relatedMinds: ["Sentiment Reader"], actionRequired: false },
];

const router: IRouter = Router();

router.get("/alerts", (req, res) => {
  let filtered = alerts;
  if (req.query.severity) filtered = filtered.filter(a => a.severity === req.query.severity);
  const data = GetAlertsResponse.parse({
    alerts: filtered,
    unreadCount: alerts.filter(a => !a.dismissed).length,
    criticalCount: alerts.filter(a => a.severity === "emergency" || a.severity === "risk").length,
  });
  res.json(data);
});

router.post("/alerts/:alertId/dismiss", (req, res) => {
  const alert = alerts.find(a => a.id === req.params.alertId);
  if (alert) alert.dismissed = true;
  const data = DismissAlertResponse.parse({ success: true, message: "Alert dismissed" });
  res.json(data);
});

export default router;
