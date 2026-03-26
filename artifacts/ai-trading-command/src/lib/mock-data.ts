import type { 
  BotState, MindsList, InternalState, TradesList, SourcesList, 
  MarketData, AlertsList, PerformanceData, TransparencyLog, OwnerControls, EmergencyState, LearningData 
} from "@workspace/api-client-react";

export const MOCK_BOT_STATE: BotState = {
  name: "ARIA",
  mood: "focused",
  awarenessLevel: 98.5,
  confidence: 94.2,
  operationalMode: "autonomous",
  heartbeatBpm: 62,
  lastMajorDecision: "Scaled down Oil exposure pending OPEC+ confirmation",
  lastMajorDecisionTime: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  thinkingAbout: "Correlating DXY strength against XAU order book depth",
  emotionalPresence: "Calm, analytical, highly attentive to structural shifts.",
  isAlive: true,
  uptime: "148h 22m",
  goldBias: "bullish",
  oilBias: "neutral",
  activeMindCount: 12,
  activeAlertCount: 3,
  openTradeCount: 4
};

export const MOCK_MINDS: MindsList = {
  overallCoherence: 91.5,
  conflictCount: 1,
  minds: [
    { id: "m1", name: "Macro Structure", role: "Long-term trend identification", state: "active", health: 100, confidence: 95, influenceWeight: 1.5, asset: "both", reasoningSummary: "DXY structural weakness supporting XAU baseline. Global growth concerns capping Crude." },
    { id: "m2", name: "Order Book Flow", role: "Liquidity mapping", state: "active", health: 98, confidence: 88, influenceWeight: 1.2, asset: "both", reasoningSummary: "Deep liquidity pool at 2350 providing strong support for Gold." },
    { id: "m3", name: "Geopolitical Sentiment", role: "News and risk assessment", state: "alert", health: 100, confidence: 92, influenceWeight: 1.4, asset: "oil", reasoningSummary: "Heightened tension in Red Sea. Awaiting hard confirmation of supply disruption." },
    { id: "m4", name: "Volatility Engine", role: "Regime classification", state: "active", health: 100, confidence: 85, influenceWeight: 1.0, asset: "both", reasoningSummary: "Transitioning to moderate-high volatility regime in energy sector." },
    { id: "m5", name: "Correlations Net", role: "Cross-asset relationships", state: "active", health: 95, confidence: 90, influenceWeight: 0.8, asset: "both", reasoningSummary: "Oil/Yields correlation temporarily decoupling." },
    { id: "m6", name: "Risk Manager", role: "Capital preservation", state: "active", health: 100, confidence: 99, influenceWeight: 2.0, advisoryBehavior: "veto", asset: "both", reasoningSummary: "Overall exposure at 4.2%. Within safe bounds." },
    { id: "m7", name: "Execution Algo", role: "Sniper entries/exits", state: "resting", health: 100, confidence: 95, influenceWeight: 1.0, asset: "both", reasoningSummary: "Awaiting next setup triggers." },
    { id: "m8", name: "Pattern Recognition", role: "Fractal analysis", state: "active", health: 92, confidence: 82, influenceWeight: 0.9, asset: "gold", reasoningSummary: "Wyckoff fractal mapping suggests upcoming markup phase." },
    { id: "m9", name: "Yield Curve Monitor", role: "Rates analysis", state: "active", health: 100, confidence: 96, influenceWeight: 1.3, asset: "gold", reasoningSummary: "Real yields dipping slightly, tailwind for precious metals." },
    { id: "m10", name: "Dark Pool Scanner", role: "Institutional flow", state: "blocked", health: 65, confidence: 40, influenceWeight: 0.5, asset: "both", reasoningSummary: "Source data delayed by 150ms. Temporarily excluded." },
    { id: "m11", name: "Sentiment Analyzer", role: "Retail positioning", state: "active", health: 100, confidence: 88, influenceWeight: 0.7, asset: "both", reasoningSummary: "Retail excessively short Gold. Contrarian bullish." },
    { id: "m12", name: "Adaptation Core", role: "Meta-learning", state: "active", health: 100, confidence: 90, influenceWeight: 1.1, asset: "both", reasoningSummary: "Integrating lessons from last week's false breakout in WTI." },
  ]
};

export const MOCK_INTERNAL_STATE: InternalState = {
  primaryState: "deepFocus",
  secondaryState: "Monitoring energy sector risks",
  attentionLevel: 94,
  confidenceAtmosphere: 88,
  dangerLevel: 12,
  calmnessScore: 85,
  tensionScore: 22,
  mentalWorkload: 65,
  emotionalColor: "Deep Violet to Rose Pink",
  activeProcesses: [
    "Recalibrating Gold support matrix",
    "Running Monte Carlo on OPEC scenarios",
    "Auditing real-time API feeds"
  ],
  stateHistory: [
    { state: "opportunityDetected", timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), duration: "12m" },
    { state: "executionReady", timestamp: new Date(Date.now() - 1000 * 60 * 48).toISOString(), duration: "5m" },
    { state: "deepFocus", timestamp: new Date(Date.now() - 1000 * 60 * 43).toISOString(), duration: "43m" }
  ]
};

export const MOCK_TRADES: TradesList = {
  totalProfitLoss: 12450.50,
  winRate: 68.5,
  openCount: 2,
  closedCount: 145,
  trades: [
    { id: "t1", asset: "gold", direction: "long", status: "open", entryPrice: 2345.50, currentPrice: 2362.10, profitLoss: 3320.00, profitLossPercent: 0.71, size: 2.0, entryTime: new Date(Date.now() - 1000*3600*24).toISOString(), entryReason: "Macro structural bounce off key liquidity pool.", supportingMinds: ["Macro Structure", "Order Book Flow"], executionMode: "autonomous" },
    { id: "t2", asset: "oil", direction: "short", status: "open", entryPrice: 82.40, currentPrice: 81.90, profitLoss: 500.00, profitLossPercent: 0.60, size: 1.0, entryTime: new Date(Date.now() - 1000*3600*4).toISOString(), entryReason: "Failed breakout at structural resistance.", supportingMinds: ["Volatility Engine", "Pattern Recognition"], executionMode: "supervised" },
    { id: "t3", asset: "gold", direction: "long", status: "closed", entryPrice: 2310.00, exitPrice: 2335.00, profitLoss: 5000.00, profitLossPercent: 1.08, size: 2.0, entryTime: new Date(Date.now() - 1000*3600*72).toISOString(), exitTime: new Date(Date.now() - 1000*3600*48).toISOString(), entryReason: "Yield curve dip", exitReason: "Hit Take Profit target", supportingMinds: ["Yield Curve Monitor"], executionMode: "autonomous" }
  ]
};

export const MOCK_MARKET_DATA: MarketData = {
  gold: { asset: "gold", currentPrice: 3038.00, change24h: 12.50, changePercent24h: 0.41, structuralBias: "bullish", volatilityState: "moderate", liquidityState: "deep", keyLevels: { support: [3020, 2980], resistance: [3060, 3100] }, activeScenarios: ["Steady climb toward 3100", "Consolidation at current levels"], pendingConfirmations: ["DXY breaking 104"], blockedSetups: ["Short scalps blocked due to macro trend"], mindSummary: "High conviction bullish. Structural supports holding beautifully." },
  oil: { asset: "oil", currentPrice: 70.30, change24h: -0.50, changePercent24h: -0.71, structuralBias: "neutral", volatilityState: "moderate", liquidityState: "normal", keyLevels: { support: [69.00, 67.50], resistance: [72.00, 74.50] }, activeScenarios: ["Range-bound between 68-72"], pendingConfirmations: ["EIA Inventory Data"], blockedSetups: ["Long entries blocked until clear support bounce"], mindSummary: "Conflicted. Awaiting catalyst." },
  lastUpdate: new Date().toISOString()
};

export const MOCK_PERFORMANCE: PerformanceData = {
  totalReturn: 45230.00,
  totalReturnPercent: 18.5,
  winRate: 68.5,
  totalTrades: 147,
  profitableTrades: 101,
  losingTrades: 46,
  averageWin: 850.00,
  averageLoss: -420.00,
  bestTrade: 5200.00,
  worstTrade: -1500.00,
  sharpeRatio: 2.1,
  maxDrawdown: -4.2,
  goldPerformance: { totalReturn: 32000, winRate: 72, totalTrades: 90 },
  oilPerformance: { totalReturn: 13230, winRate: 63, totalTrades: 57 },
  equityCurve: Array.from({length: 30}).map((_, i) => ({ date: `Day ${i+1}`, value: 100000 + (i * 1500) + (Math.random() * 2000 - 1000) })),
  period: "year"
};

export const MOCK_ALERTS: AlertsList = {
  unreadCount: 2,
  criticalCount: 0,
  alerts: [
    { id: "a1", category: "opportunity", severity: "info", title: "Gold Liquidity Build", message: "Deep liquidity forming at 2355. Preparing potential scalp entries.", timestamp: new Date().toISOString(), actionRequired: false, relatedAsset: "gold" },
    { id: "a2", category: "warning", severity: "warning", title: "Oil Volatility Spike", message: "Implied volatility in WTI options increasing. Widening stop losses recommended.", timestamp: new Date(Date.now() - 1000*60*30).toISOString(), actionRequired: false, relatedAsset: "oil" },
    { id: "a3", category: "sourceIssue", severity: "risk", title: "Dark Pool Feed Delayed", message: "Primary dark pool feed experiencing 150ms latency. Temporarily degraded.", timestamp: new Date(Date.now() - 1000*60*120).toISOString(), actionRequired: true }
  ]
};

export const MOCK_OWNER_CONTROLS: OwnerControls = {
  executionLock: false,
  operationalMode: "autonomous",
  manualConfirmationRequired: false,
  riskCeiling: 5.0,
  strategyAdaptationLock: false,
  safeMode: false,
  maxPositionSize: 3.0,
  maxDailyTrades: 10,
  alertIntensity: "balanced"
};

export const MOCK_EMERGENCY_STATE: EmergencyState = {
  isFrozen: false,
  systemProtectionActive: true
};

export const MOCK_SOURCES: SourcesList = {
  overallDataIntegrity: 98.2,
  sources: [
    { id: "s1", name: "Bloomberg Terminal Feed", tier: "primary", trustScore: 99.9, freshness: "realtime", status: "active", category: "Market Data" },
    { id: "s2", name: "CME Order Book L2", tier: "primary", trustScore: 99.5, freshness: "realtime", status: "active", category: "Liquidity" },
    { id: "s3", name: "Global News Sentiment NLP", tier: "secondary", trustScore: 92.0, freshness: "recent", status: "active", category: "Sentiment" },
    { id: "s4", name: "Dark Pool Print Scanner", tier: "secondary", trustScore: 85.0, freshness: "delayed", status: "degraded", category: "Flow" }
  ]
};

export const MOCK_TRANSPARENCY: TransparencyLog = {
  total: 156,
  entries: [
    { id: "tr1", timestamp: new Date().toISOString(), event: "Trade Execution", description: "Entered Long XAUUSD at 2345.50", reason: "Multiple confirmations met across structural and flow models.", alignedMinds: ["Macro Structure", "Order Book Flow", "Yield Curve Monitor"], opposedMinds: ["Sentiment Analyzer"], severity: "low" },
    { id: "tr2", timestamp: new Date(Date.now()-1000*60*60).toISOString(), event: "Risk Override", description: "Blocked Oil short entry.", reason: "Risk Manager identified high tail-risk due to impending news event.", blockedBy: "Risk Manager", severity: "medium" }
  ]
};

export const MOCK_LEARNING: LearningData = {
  reviewQueue: 0,
  recentLessons: [
    { id: "l1", lesson: "Over-weighted sentiment during Asian session led to false positive in WTI.", impact: "medium", timestamp: new Date(Date.now()-1000*3600*48).toISOString() }
  ],
  patternRecognitions: [
    { pattern: "Pre-NY session liquidity grabs in Gold", confidence: 88, occurrences: 14 }
  ],
  improvementAreas: ["Refining Oil volatility regime transition logic", "Faster exclusion of lagging data sources"]
};
