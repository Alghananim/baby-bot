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
