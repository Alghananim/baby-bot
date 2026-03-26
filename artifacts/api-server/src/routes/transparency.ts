import { Router, type IRouter } from "express";
import { GetTransparencyLogResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/transparency", (_req, res) => {
  const data = GetTransparencyLogResponse.parse({
    entries: [
      { id: "tr1", timestamp: new Date(Date.now() - 30 * 60000), event: "Position Update", description: "Adjusted oil long trailing stop from $77.80 to $78.50", reason: "Price moved favorably — protecting profits while allowing room for continuation", alignedMinds: ["Execution Strategist", "Risk Sentinel", "Capital Guardian"], opposedMinds: [], severity: "low" },
      { id: "tr2", timestamp: new Date(Date.now() - 2 * 3600000), event: "Trade Entry", description: "Entered oil long at $78.35 with 0.5 lot size", reason: "Supply disruption signals confirmed by Geopolitical Monitor. Momentum alignment from Momentum Tracker. Risk within parameters.", alignedMinds: ["Geopolitical Monitor", "Momentum Tracker", "Execution Strategist"], opposedMinds: ["Sentiment Reader"], severity: "medium" },
      { id: "tr3", timestamp: new Date(Date.now() - 6 * 3600000), event: "Signal Rejected", description: "Gold short signal rejected — insufficient mind consensus", reason: "Only 1 of 12 minds supported short. Structural bias remains neutral-to-bullish. Risk Sentinel vetoed.", blockedBy: "Risk Sentinel", missingConfirmation: "Need at least 3 minds aligned for entry", alignedMinds: ["Momentum Tracker"], opposedMinds: ["Structural Analyst", "Macro Strategist", "Pattern Detective"], severity: "medium" },
      { id: "tr4", timestamp: new Date(Date.now() - 12 * 3600000), event: "Source Degradation", description: "Technical Analysis Wire degraded — signal latency exceeded threshold", reason: "Latency increased from 2s to 15min. Switched to backup signals from Pattern Detective.", waitingFor: "Source recovery or manual exclusion decision", alignedMinds: [], opposedMinds: [], severity: "medium" },
      { id: "tr5", timestamp: new Date(Date.now() - 18 * 3600000), event: "Trade Entry", description: "Entered gold long at $2,318.50 with 1.0 lot size", reason: "Structural support confirmed at $2,315. Pattern Detective identified ascending triangle. Timing Oracle confirmed entry window.", alignedMinds: ["Structural Analyst", "Pattern Detective", "Timing Oracle", "Capital Guardian"], opposedMinds: [], severity: "low" },
      { id: "tr6", timestamp: new Date(Date.now() - 24 * 3600000), event: "Mode Change", description: "Operational mode changed from autonomous to supervised", reason: "Owner requested supervised mode during high-volatility regime", alignedMinds: [], opposedMinds: [], severity: "low" },
      { id: "tr7", timestamp: new Date(Date.now() - 2 * 86400000), event: "Trade Exit", description: "Closed gold long at $2,341.20 (+$5,620)", reason: "Bearish divergence detected by Momentum Tracker. Risk Sentinel recommended protective exit at 2.46% profit.", alignedMinds: ["Risk Sentinel", "Momentum Tracker", "Capital Guardian"], opposedMinds: ["Structural Analyst"], severity: "medium" },
      { id: "tr8", timestamp: new Date(Date.now() - 3 * 86400000), event: "Correlation Alert", description: "Gold-DXY correlation breakdown detected", reason: "Inverse correlation weakened from -0.82 to -0.45. Potential regime change. Increased monitoring frequency.", waitingFor: "Correlation normalization or regime classification update", alignedMinds: ["Correlation Weaver"], opposedMinds: [], severity: "high" },
    ],
    total: 156,
  });
  res.json(data);
});

export default router;
