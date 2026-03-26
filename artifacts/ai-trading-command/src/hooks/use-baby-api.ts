import { useQuery, useMutation } from "@tanstack/react-query";

const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API ${path}: ${res.status}`);
  return res.json() as Promise<T>;
}

async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`API POST ${path}: ${res.status}`);
  return res.json() as Promise<T>;
}

export interface HeartbeatPulse {
  timestamp: string;
  bpm: number;
  systemAlive: boolean;
  uptimeSeconds: number;
  dataFreshness: {
    marketData: DataFreshnessEntry;
    sourceFeeds: DataFreshnessEntry;
    mindEngine: DataFreshnessEntry;
    riskEngine: DataFreshnessEntry;
  };
  connectionHealth: {
    finnhub: ConnectionStatus;
    database: ConnectionStatus;
    internalBus: ConnectionStatus;
  };
  lastMarketUpdate: string | null;
  lastDecisionUpdate: string | null;
  operationalState: "nominal" | "degraded" | "critical" | "frozen";
}

interface DataFreshnessEntry {
  lastUpdate: string;
  ageMs: number;
  status: "fresh" | "stale" | "expired";
}

interface ConnectionStatus {
  connected: boolean;
  latencyMs: number;
  lastCheck: string;
  status: "healthy" | "degraded" | "disconnected";
}

export type DecisionOutcome = "approved" | "refused" | "delayed" | "blocked" | "frozen";
export type DecisionStage =
  | "idle" | "monitoring" | "watchingSetup" | "awaitingSourceConfirmation"
  | "awaitingTechnicalConfirmation" | "awaitingTimingConfirmation" | "underReview"
  | "approvedAdvisory" | "approvedPaper" | "approvedLive"
  | "delayed" | "blocked" | "riskRejected" | "frozen" | "postTradeReview";

export interface DecisionRecord {
  id: string;
  timestamp: string;
  asset: "gold" | "oil" | "both";
  stage: DecisionStage;
  outcome: DecisionOutcome;
  direction: "long" | "short" | "none";
  summary: string;
  reasoning: string;
  alignedMinds: string[];
  opposedMinds: string[];
  confidenceScore: number;
  riskScore: number;
  sourceQualityScore: number;
  coordinationScore: number;
  executionMode: string;
  reviewNotes?: string;
}

export interface DecisionState {
  currentStage: DecisionStage;
  lastDecision: DecisionRecord | null;
  recentDecisions: DecisionRecord[];
  totalDecisions: number;
  approvalRate: number;
  averageConfidence: number;
  pendingSetups: number;
}

export type RefusalCategory =
  | "riskVeto" | "volatilityBlock" | "liquidityBlock" | "sourceIntegrity"
  | "timingUnsafe" | "conflictingSignals" | "insufficientConfirmation"
  | "drawdownLimit" | "exposureLimit" | "spreadBlock";

export interface RefusalRecord {
  id: string;
  timestamp: string;
  asset: "gold" | "oil";
  direction: "long" | "short";
  category: RefusalCategory;
  reason: string;
  detailedExplanation: string;
  mindsThatBlocked: string[];
  riskLevel: number;
  sourceQuality: number;
  coordinationScore: number;
  whatWouldBeNeeded: string[];
  wasCorrect: boolean | null;
  marketPriceAtRefusal: number;
  marketPriceAfter: number | null;
}

export interface ActiveBlock {
  type: RefusalCategory;
  label: string;
  reason: string;
  since: string;
  affectsAsset: "gold" | "oil" | "both";
  severity: "warning" | "hard" | "critical";
}

export interface RefusalSummary {
  totalRefusals: number;
  correctRefusals: number;
  incorrectRefusals: number;
  pendingReview: number;
  refusalRate: number;
  topReasons: { category: RefusalCategory; count: number; label: string }[];
  recentRefusals: RefusalRecord[];
  currentBlocks: ActiveBlock[];
}

export type HealthDimension = "data" | "sources" | "minds" | "decisions" | "execution" | "memory" | "infrastructure";

export interface HealthComponent {
  name: string;
  status: "ok" | "warning" | "error";
  value: string;
  detail?: string;
}

export interface HealthDimensionStatus {
  dimension: HealthDimension;
  label: string;
  score: number;
  status: "healthy" | "degraded" | "critical";
  details: string;
  lastCheck: string;
  components: HealthComponent[];
}

export interface SystemHealthReport {
  overallScore: number;
  overallStatus: "healthy" | "degraded" | "critical";
  dimensions: HealthDimensionStatus[];
  lastFullCheck: string;
  checksPerformed: number;
  issueCount: number;
  warningCount: number;
}

export function useHeartbeat(enabled = true) {
  return useQuery<HeartbeatPulse>({
    queryKey: ["heartbeat"],
    queryFn: () => apiFetch<HeartbeatPulse>("/heartbeat"),
    refetchInterval: 5000,
    enabled,
  });
}

export function useDecisions() {
  return useQuery<DecisionState>({
    queryKey: ["decisions"],
    queryFn: () => apiFetch<DecisionState>("/decisions"),
    refetchInterval: 30000,
  });
}

export function useRefusals() {
  return useQuery<RefusalSummary>({
    queryKey: ["refusals"],
    queryFn: () => apiFetch<RefusalSummary>("/refusals"),
    refetchInterval: 30000,
  });
}

export function useSystemHealth() {
  return useQuery<SystemHealthReport>({
    queryKey: ["system-health"],
    queryFn: () => apiFetch<SystemHealthReport>("/system-health"),
    refetchInterval: 60000,
  });
}

export interface EmergencyState {
  isFrozen: boolean;
  frozenAt?: string;
  reason?: string;
  frozenBy?: "owner" | "system" | "bot";
  affectedTrades: number;
  resumeAvailable: boolean;
  systemProtectionActive: boolean;
}

export function useEmergencyState() {
  return useQuery<EmergencyState>({
    queryKey: ["emergency-state"],
    queryFn: () => apiFetch<EmergencyState>("/emergency/state"),
    refetchInterval: 10000,
  });
}

export function useEmergencyFreeze() {
  return useMutation({
    mutationFn: () => apiPost<EmergencyState>("/emergency/freeze"),
  });
}

export function useEmergencyUnfreeze() {
  return useMutation({
    mutationFn: () => apiPost<EmergencyState>("/emergency/unfreeze"),
  });
}

export interface SourceProfile {
  id: string;
  name: string;
  tier: "primary" | "secondary" | "backup";
  category: string;
  trustScore: number;
  freshnessScore: number;
  freshness: string;
  status: "active" | "degraded" | "offline" | "stale";
  lastCheck: string;
  latencyMs: number;
  uptimePercent: number;
  conflictsWith: string[];
  isDirectData: boolean;
  relevanceToGold: number;
  relevanceToOil: number;
  falseSignalRate: number;
  dataPointsToday: number;
}

export interface SourceConflict {
  id: string;
  timestamp: string;
  sourceA: string;
  sourceB: string;
  asset: string;
  description: string;
  severity: string;
  resolution: string;
  impact: string;
}

export interface SourceHealthReport {
  overallIntegrity: number;
  overallStatus: string;
  activeSourceCount: number;
  degradedSourceCount: number;
  offlineSourceCount: number;
  averageTrustScore: number;
  averageLatencyMs: number;
  conflictCount: number;
  sources: SourceProfile[];
  activeConflicts: SourceConflict[];
}

export function useSourceHealth() {
  return useQuery<SourceHealthReport>({
    queryKey: ["source-health"],
    queryFn: () => apiFetch<SourceHealthReport>("/sources/health"),
    refetchInterval: 30000,
  });
}

export interface AssetRegime {
  asset: string;
  currentRegime: string;
  confidence: string;
  confidenceScore: number;
  duration: string;
  transitionProbability: number;
  volatilityLevel: number;
  trendStrength: number;
  supportingSignals: string[];
  warningSignals: string[];
  recommendation: string;
}

export interface MarketRegimeReport {
  goldRegime: AssetRegime;
  oilRegime: AssetRegime;
  crossAssetCorrelation: number;
  correlationTrend: string;
  macroEnvironment: string;
  riskEnvironment: string;
  keyMacroFactors: string[];
}

export function useMarketRegime() {
  return useQuery<MarketRegimeReport>({
    queryKey: ["market-regime"],
    queryFn: () => apiFetch<MarketRegimeReport>("/market/regime"),
    refetchInterval: 60000,
  });
}

export interface NewsItem {
  id: string;
  timestamp: string;
  headline: string;
  source: string;
  sourceReliability: number;
  category: string;
  relatedAsset: string;
  sentiment: string;
  impact: string;
  summary: string;
  verified: boolean;
  conflictsWithOtherSources: boolean;
  relevanceScore: number;
  priceImpactEstimate: string;
  mindsThatProcessed: string[];
}

export interface NewsFeed {
  totalItems: number;
  highImpactCount: number;
  unverifiedCount: number;
  sentimentBalance: { bullish: number; bearish: number; neutral: number };
  items: NewsItem[];
}

export function useNewsFeed() {
  return useQuery<NewsFeed>({
    queryKey: ["news-feed"],
    queryFn: () => apiFetch<NewsFeed>("/news"),
    refetchInterval: 30000,
  });
}

export interface MindProfile {
  id: string;
  name: string;
  role: string;
  number: number;
  asset: string;
  status: string;
  health: number;
  confidence: number;
  influenceWeight: number;
  hasVetoPower: boolean;
  reasoningSummary: string;
  lastUpdate: string;
  performanceScore: number;
  currentFocus: string;
  recentActions: string[];
}

export interface MindCoordination {
  overallCoherence: number;
  consensusLevel: string;
  conflictCount: number;
  activeMinds: number;
  totalMinds: number;
  goldConsensus: { bias: string; strength: number; alignedMinds: string[] };
  oilConsensus: { bias: string; strength: number; alignedMinds: string[] };
  minds: MindProfile[];
  conflicts: { mindA: string; mindB: string; asset: string; description: string; severity: string; resolutionStrategy: string }[];
}

export function useMindCoordination() {
  return useQuery<MindCoordination>({
    queryKey: ["mind-coordination"],
    queryFn: () => apiFetch<MindCoordination>("/minds/coordination"),
    refetchInterval: 15000,
  });
}

export interface PositionRisk {
  asset: string;
  direction: string;
  size: number;
  entryPrice: number;
  currentPrice: number;
  unrealizedPnl: number;
  stopLoss: number;
  takeProfit: number;
  riskRewardRatio: number;
  timeInPosition: string;
  trailingStopActive: boolean;
}

export interface RiskDimension {
  name: string;
  level: string;
  score: number;
  description: string;
  limit: number;
  current: number;
  unit: string;
}

export interface RiskReport {
  overallRisk: string;
  overallScore: number;
  capitalAtRisk: number;
  capitalAtRiskPercent: number;
  maxDrawdownToday: number;
  maxDrawdownAllowed: number;
  dailyPnl: number;
  dailyPnlPercent: number;
  positions: PositionRisk[];
  dimensions: RiskDimension[];
  safetyChecks: { name: string; passed: boolean; detail: string }[];
}

export function useRiskEngine() {
  return useQuery<RiskReport>({
    queryKey: ["risk-engine"],
    queryFn: () => apiFetch<RiskReport>("/risk"),
    refetchInterval: 10000,
  });
}

export interface Lesson {
  id: string;
  category: string;
  priority: string;
  title: string;
  insight: string;
  evidence: string;
  timesApplied: number;
  successRate: number;
  reviewedByProfessor: boolean;
}

export interface PatternMemory {
  id: string;
  name: string;
  asset: string;
  occurrences: number;
  winRate: number;
  avgProfit: number;
  confidence: number;
  description: string;
}

export interface MemoryReport {
  totalLessons: number;
  criticalLessons: number;
  totalPatterns: number;
  highConfidencePatterns: number;
  driftDetected: boolean;
  driftScore: number;
  lastCalibration: string;
  nextCalibrationDue: string;
  lessons: Lesson[];
  patterns: PatternMemory[];
  improvementAreas: string[];
}

export function useMemory() {
  return useQuery<MemoryReport>({
    queryKey: ["memory"],
    queryFn: () => apiFetch<MemoryReport>("/memory"),
    refetchInterval: 60000,
  });
}

export interface ProfessorReview {
  id: string;
  timestamp: string;
  type: string;
  subject: string;
  status: string;
  proposedChange: string;
  professorNotes: string;
  riskAssessment: string;
  impactScore: number;
}

export interface ProfessorState {
  enabled: boolean;
  professorConfidence: number;
  pendingReviews: number;
  totalReviewed: number;
  approvalRate: number;
  rejectionRate: number;
  modificationRate: number;
  autoLearnEnabled: boolean;
  autoLearnScope: string[];
  guardrails: string[];
  reviews: ProfessorReview[];
}

export function useProfessor() {
  return useQuery<ProfessorState>({
    queryKey: ["professor"],
    queryFn: () => apiFetch<ProfessorState>("/professor"),
    refetchInterval: 60000,
  });
}

export function useControls() {
  return useQuery({
    queryKey: ["controls"],
    queryFn: () => apiFetch<Record<string, unknown>>("/controls"),
    refetchInterval: 30000,
  });
}

export function useTransparency() {
  return useQuery({
    queryKey: ["transparency"],
    queryFn: () => apiFetch<{ entries: Array<Record<string, unknown>>; total: number }>("/transparency"),
    refetchInterval: 30000,
  });
}
