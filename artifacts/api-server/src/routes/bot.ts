import { Router, type IRouter } from "express";
import { GetBotStateResponse, AskBotBody, AskBotResponse as AskBotResponseSchema, GetInternalStateResponse, GetLearningReviewResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bot/state", (_req, res) => {
  const data = GetBotStateResponse.parse({
    name: "ARIA",
    mood: "focused",
    awarenessLevel: 92,
    confidence: 87,
    operationalMode: "supervised",
    heartbeatBpm: 62,
    lastMajorDecision: "Closed gold long position at $2,341 after detecting bearish divergence across 3 minds",
    lastMajorDecisionTime: new Date(Date.now() - 45 * 60000),
    thinkingAbout: "Analyzing oil supply disruption signals from Middle East tension monitors",
    emotionalPresence: "Calm and attentive — monitoring gold consolidation zone near $2,320 support",
    isAlive: true,
    uptime: "14d 7h 23m",
    goldBias: "neutral",
    oilBias: "bullish",
    activeMindCount: 11,
    activeAlertCount: 3,
    openTradeCount: 2,
  });
  res.json(data);
});

router.post("/bot/ask", (req, res) => {
  const body = AskBotBody.parse(req.body);
  const data = AskBotResponseSchema.parse({
    answer: `Based on my current analysis, ${body.question.toLowerCase().includes("gold") ? "gold is consolidating near the $2,320 support level. The Structural Analyst and Momentum Tracker are aligned on a neutral-to-bullish bias, but the Risk Sentinel is flagging elevated volatility. I recommend patience here — wait for a clear break above $2,345 before considering new entries." : body.question.toLowerCase().includes("oil") ? "oil is showing bullish momentum driven by supply constraint signals. The Geopolitical Monitor and Macro Strategist both support a long bias, with target resistance at $82.40. However, liquidity is thinning — I'd suggest smaller position sizing." : "I'm currently monitoring both gold and oil markets with 11 active minds. My overall confidence is at 87% and I'm in supervised operational mode. What specific aspect would you like me to analyze?"}`,
    confidence: 85,
    relatedMinds: ["Structural Analyst", "Risk Sentinel", "Momentum Tracker"],
    mood: "focused",
  });
  res.json(data);
});

router.get("/internal-state", (_req, res) => {
  const data = GetInternalStateResponse.parse({
    primaryState: "calmMonitoring",
    secondaryState: "Watching gold support test at $2,320",
    attentionLevel: 78,
    confidenceAtmosphere: 85,
    dangerLevel: 22,
    calmnessScore: 82,
    tensionScore: 18,
    mentalWorkload: 45,
    emotionalColor: "#E91E8C",
    stateHistory: [
      { state: "calmMonitoring", timestamp: new Date(), duration: "2h 15m" },
      { state: "alert", timestamp: new Date(Date.now() - 3 * 3600000), duration: "45m" },
      { state: "opportunityDetected", timestamp: new Date(Date.now() - 5 * 3600000), duration: "30m" },
      { state: "deepFocus", timestamp: new Date(Date.now() - 8 * 3600000), duration: "1h 20m" },
      { state: "cautious", timestamp: new Date(Date.now() - 12 * 3600000), duration: "2h" },
    ],
    activeProcesses: [
      "Gold support level analysis",
      "Oil supply disruption probability calculation",
      "Cross-mind coherence check",
      "Source freshness validation",
    ],
  });
  res.json(data);
});

router.get("/learning", (_req, res) => {
  const data = GetLearningReviewResponse.parse({
    recentLessons: [
      { id: "l1", lesson: "Early exits during high-volatility regimes preserved 12% more capital than holding to original targets", source: "Trade Review Engine", timestamp: new Date(Date.now() - 86400000), impact: "high" },
      { id: "l2", lesson: "Geopolitical signals from tier-2 sources had a 23% false positive rate — increased confirmation threshold", source: "Source Analyzer", timestamp: new Date(Date.now() - 2 * 86400000), impact: "medium" },
      { id: "l3", lesson: "Gold-oil correlation breakdown detected during Fed announcement periods — now adjusting correlation models dynamically", source: "Structural Analyst", timestamp: new Date(Date.now() - 3 * 86400000), impact: "high" },
      { id: "l4", lesson: "Momentum signals are more reliable when volume confirms — added volume filter to Momentum Tracker", source: "Momentum Tracker", timestamp: new Date(Date.now() - 5 * 86400000), impact: "medium" },
    ],
    patternRecognitions: [
      { pattern: "Gold tends to consolidate 2-3 days before major breakouts after Fed meetings", confidence: 78, occurrences: 12, lastSeen: new Date(Date.now() - 86400000) },
      { pattern: "Oil spikes correlate with Middle East tension escalation with 48h delay", confidence: 82, occurrences: 8, lastSeen: new Date(Date.now() - 3 * 86400000) },
      { pattern: "False breakouts in gold increase during low-liquidity Asian sessions", confidence: 71, occurrences: 15, lastSeen: new Date(Date.now() - 2 * 86400000) },
    ],
    improvementAreas: [
      "Reduce false positive rate on geopolitical alerts",
      "Improve exit timing during high-volatility regimes",
      "Better correlation modeling during macro events",
    ],
    reviewQueue: 4,
    adaptationHistory: [
      { change: "Increased minimum confidence threshold from 65% to 72% for autonomous entries", date: new Date(Date.now() - 7 * 86400000), result: "Reduced false entries by 18%" },
      { change: "Added volume confirmation filter to momentum signals", date: new Date(Date.now() - 14 * 86400000), result: "Signal quality improved by 15%" },
    ],
  });
  res.json(data);
});

export default router;
