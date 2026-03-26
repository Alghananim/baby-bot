export type AuditAction = "trade_entry" | "trade_exit" | "config_change" | "mode_change" | "emergency_action" | "source_change" | "mind_override" | "learning_event" | "risk_adjustment" | "system_event";
export type AuditSeverity = "info" | "warning" | "critical" | "emergency";

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: AuditAction;
  severity: AuditSeverity;
  actor: "system" | "bot" | "owner" | "professor";
  summary: string;
  details: string;
  affectedAssets: string[];
  previousValue?: string;
  newValue?: string;
  reversible: boolean;
  acknowledged: boolean;
}

export interface AuditDashboard {
  timestamp: string;
  totalEntries: number;
  todayEntries: number;
  criticalEvents: number;
  unacknowledged: number;
  entries: AuditEntry[];
  actionBreakdown: { action: AuditAction; count: number }[];
}

export function getAuditDashboard(): AuditDashboard {
  const entries: AuditEntry[] = [
    { id: "a1", timestamp: new Date(Date.now() - 1800000).toISOString(), action: "trade_entry", severity: "info", actor: "bot", summary: "Gold long position opened at $3,032", details: "1.0 lot XAU/USD long entry. Stop loss at $3,015. Take profit at $3,080. Risk/reward: 2.4x. 8 of 12 minds aligned.", affectedAssets: ["gold"], reversible: true, acknowledged: true },
    { id: "a2", timestamp: new Date(Date.now() - 3600000).toISOString(), action: "source_change", severity: "warning", actor: "system", summary: "Dark Pool Scanner degraded — trust score reduced", details: "Latency increased from 800ms to 2800ms. Trust score reduced from 88% to 82%. False signal rate elevated.", affectedAssets: ["gold", "oil"], previousValue: "88%", newValue: "82%", reversible: false, acknowledged: true },
    { id: "a3", timestamp: new Date(Date.now() - 7200000).toISOString(), action: "config_change", severity: "info", actor: "owner", summary: "Risk ceiling adjusted from 6% to 5%", details: "Owner reduced maximum risk exposure ceiling. All current positions within new limit.", affectedAssets: ["gold", "oil"], previousValue: "6.0%", newValue: "5.0%", reversible: true, acknowledged: true },
    { id: "a4", timestamp: new Date(Date.now() - 14400000).toISOString(), action: "mind_override", severity: "warning", actor: "bot", summary: "Oil Specialist mind confidence reduced after conflicting signals", details: "Oil Specialist confidence dropped from 82% to 68% due to supply-demand conflict. Coordination mind flagged weak consensus.", affectedAssets: ["oil"], previousValue: "82%", newValue: "68%", reversible: false, acknowledged: false },
    { id: "a5", timestamp: new Date(Date.now() - 28800000).toISOString(), action: "trade_exit", severity: "info", actor: "bot", summary: "Gold long closed at $3,041 — profit $5,620", details: "Position held for 6h. Bearish divergence detected. Protective exit at 2.46% profit.", affectedAssets: ["gold"], reversible: false, acknowledged: true },
    { id: "a6", timestamp: new Date(Date.now() - 43200000).toISOString(), action: "learning_event", severity: "info", actor: "professor", summary: "New pattern approved: Gold pre-Fed compression", details: "Professor approved new trading pattern with 82% confidence. Based on 12 observations over 8 months.", affectedAssets: ["gold"], reversible: true, acknowledged: true },
    { id: "a7", timestamp: new Date(Date.now() - 86400000).toISOString(), action: "emergency_action", severity: "critical", actor: "owner", summary: "Emergency freeze activated and deactivated (test)", details: "Owner performed routine test of emergency freeze system. All systems halted for 30 seconds, then resumed normally.", affectedAssets: ["gold", "oil"], reversible: true, acknowledged: true },
    { id: "a8", timestamp: new Date(Date.now() - 172800000).toISOString(), action: "risk_adjustment", severity: "info", actor: "bot", summary: "Trailing stop adjusted on gold position", details: "Trailing stop moved from $3,015 to $3,025 after favorable price movement. Protecting additional $1,000 in profit.", affectedAssets: ["gold"], previousValue: "$3,015", newValue: "$3,025", reversible: false, acknowledged: true },
  ];

  return {
    timestamp: new Date().toISOString(),
    totalEntries: 342,
    todayEntries: 5,
    criticalEvents: 1,
    unacknowledged: 1,
    entries,
    actionBreakdown: [
      { action: "trade_entry", count: 54 },
      { action: "trade_exit", count: 52 },
      { action: "config_change", count: 18 },
      { action: "risk_adjustment", count: 89 },
      { action: "source_change", count: 34 },
      { action: "learning_event", count: 38 },
      { action: "system_event", count: 42 },
      { action: "mind_override", count: 12 },
      { action: "emergency_action", count: 3 },
    ],
  };
}
