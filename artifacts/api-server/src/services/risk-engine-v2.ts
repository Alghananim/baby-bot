import { eq, and, gte } from "drizzle-orm";
import { getDb, schema } from "../lib/db";
import { logger } from "../lib/logger";
import { createAlert, recordAuditEvent } from "./alert-engine";

export interface RiskLimits {
  maxRiskPerTradePct: number;
  maxDailyLossPct: number;
  maxWeeklyLossPct: number;
  maxDrawdownPct: number;
  maxConcurrentPositions: number;
  maxExposurePerAssetPct: number;
  maxPortfolioHeat: number;
  minConfidenceThreshold: number;
}

const DEFAULT_LIMITS: RiskLimits = {
  maxRiskPerTradePct: 2.0,
  maxDailyLossPct: 5.0,
  maxWeeklyLossPct: 10.0,
  maxDrawdownPct: 15.0,
  maxConcurrentPositions: 5,
  maxExposurePerAssetPct: 40.0,
  maxPortfolioHeat: 0.6,
  minConfidenceThreshold: 0.6,
};

const RISK_STATE_KEY = "risk_engine_state";

let currentLimits: RiskLimits = { ...DEFAULT_LIMITS };
let isFrozen = false;
let freezeReason = "";
let stateLoaded = false;

async function persistRiskState(): Promise<void> {
  const db = getDb();
  if (!db) return;

  const state = { limits: currentLimits, isFrozen, freezeReason, updatedAt: new Date().toISOString() };
  await db
    .insert(schema.systemEventsTable)
    .values({
      eventType: RISK_STATE_KEY,
      severity: "info",
      source: "risk_engine",
      message: "Risk state persisted",
      metadata: state,
    });
}

async function loadRiskState(): Promise<void> {
  if (stateLoaded) return;
  stateLoaded = true;

  const db = getDb();
  if (!db) return;

  try {
    const [latest] = await db
      .select()
      .from(schema.systemEventsTable)
      .where(eq(schema.systemEventsTable.eventType, RISK_STATE_KEY))
      .orderBy(schema.systemEventsTable.createdAt)
      .limit(1);

    if (latest?.metadata) {
      const meta = latest.metadata as Record<string, unknown>;
      if (meta.limits) {
        const saved = meta.limits as Partial<RiskLimits>;
        currentLimits = { ...DEFAULT_LIMITS, ...saved };
      }
      if (typeof meta.isFrozen === "boolean") isFrozen = meta.isFrozen;
      if (typeof meta.freezeReason === "string") freezeReason = meta.freezeReason;
      logger.info({ isFrozen, freezeReason }, "Restored risk engine state from database");
    }
  } catch (err) {
    logger.warn("Failed to load risk state from DB, using defaults");
  }
}

export function getRiskLimits(): RiskLimits {
  return { ...currentLimits };
}

export function validateRiskLimits(updates: Partial<RiskLimits>): string[] {
  const errors: string[] = [];
  const numericFields: (keyof RiskLimits)[] = [
    "maxRiskPerTradePct", "maxDailyLossPct", "maxWeeklyLossPct",
    "maxDrawdownPct", "maxExposurePerAssetPct", "maxPortfolioHeat",
    "minConfidenceThreshold",
  ];

  for (const field of numericFields) {
    if (field in updates) {
      const val = updates[field];
      if (typeof val !== "number" || !isFinite(val)) {
        errors.push(`${field} must be a finite number`);
      } else if (val < 0) {
        errors.push(`${field} must be non-negative`);
      } else if (field !== "maxPortfolioHeat" && field !== "minConfidenceThreshold" && val > 100) {
        errors.push(`${field} must be <= 100`);
      } else if (field === "maxPortfolioHeat" && val > 10) {
        errors.push(`${field} must be <= 10 (10x leverage)`);
      } else if (field === "minConfidenceThreshold" && val > 1) {
        errors.push(`${field} must be <= 1`);
      }
    }
  }

  if ("maxConcurrentPositions" in updates) {
    const val = updates.maxConcurrentPositions;
    if (typeof val !== "number" || !Number.isInteger(val) || val < 1 || val > 100) {
      errors.push("maxConcurrentPositions must be an integer between 1 and 100");
    }
  }

  for (const key of Object.keys(updates)) {
    if (!(key in DEFAULT_LIMITS)) {
      errors.push(`Unknown field: ${key}`);
    }
  }

  return errors;
}

export async function updateRiskLimits(updates: Partial<RiskLimits>): Promise<{ limits: RiskLimits; errors?: string[] }> {
  await loadRiskState();

  const errors = validateRiskLimits(updates);
  if (errors.length > 0) {
    return { limits: { ...currentLimits }, errors };
  }

  currentLimits = { ...currentLimits, ...updates };
  logger.info({ limits: currentLimits }, "Risk limits updated");

  await persistRiskState();
  await recordAuditEvent({
    category: "risk",
    action: "limits_updated",
    description: `Risk limits updated: ${Object.keys(updates).join(", ")}`,
    metadata: { previous: { ...currentLimits }, updates },
  });

  return { limits: { ...currentLimits } };
}

export async function getSystemFrozen(): Promise<{ isFrozen: boolean; reason: string }> {
  await loadRiskState();
  return { isFrozen, reason: freezeReason };
}

export async function freezeSystem(reason: string): Promise<void> {
  await loadRiskState();
  isFrozen = true;
  freezeReason = reason;
  logger.warn({ reason }, "SYSTEM FROZEN by risk engine");
  await persistRiskState();
}

export async function unfreezeSystem(): Promise<void> {
  await loadRiskState();
  isFrozen = false;
  freezeReason = "";
  logger.info("System unfrozen");
  await persistRiskState();
}

export interface PreTradeRiskCheck {
  approved: boolean;
  violations: string[];
  warnings: string[];
  adjustedQuantity?: number;
  riskScore: number;
}

export async function runPreTradeCheck(params: {
  portfolioId: string;
  symbol: string;
  asset: "gold" | "oil";
  side: "buy" | "sell";
  quantity: number;
  price: number;
  confidence?: number;
  correlationId?: string;
}): Promise<PreTradeRiskCheck> {
  await loadRiskState();

  const violations: string[] = [];
  const warnings: string[] = [];
  let riskScore = 0;

  if (isFrozen) {
    violations.push(`System is frozen: ${freezeReason}`);
    return { approved: false, violations, warnings, riskScore: 100 };
  }

  const db = getDb();
  if (!db) {
    warnings.push("Database unavailable — risk checks limited");
    return { approved: true, violations, warnings, riskScore: 50 };
  }

  const [portfolio] = await db
    .select()
    .from(schema.portfoliosTable)
    .where(eq(schema.portfoliosTable.id, params.portfolioId));

  if (!portfolio) {
    violations.push("Portfolio not found");
    return { approved: false, violations, warnings, riskScore: 100 };
  }

  const equity = Number(portfolio.equity);
  const notional = params.quantity * params.price;
  const tradeRiskPct = (notional / equity) * 100;

  if (tradeRiskPct > currentLimits.maxRiskPerTradePct) {
    violations.push(`Trade risk ${tradeRiskPct.toFixed(1)}% exceeds max ${currentLimits.maxRiskPerTradePct}%`);
    riskScore += 30;
  }

  const openPositions = await db
    .select()
    .from(schema.positionsTable)
    .where(and(
      eq(schema.positionsTable.portfolioId, params.portfolioId),
      eq(schema.positionsTable.status, "open"),
    ));

  if (openPositions.length >= currentLimits.maxConcurrentPositions) {
    violations.push(`Max concurrent positions (${currentLimits.maxConcurrentPositions}) reached`);
    riskScore += 25;
  }

  const assetExposure = openPositions
    .filter(p => p.asset === params.asset)
    .reduce((sum, p) => sum + Math.abs(Number(p.quantity) * Number(p.avgEntryPrice)), 0);
  const newAssetExposure = assetExposure + notional;
  const assetExposurePct = (newAssetExposure / equity) * 100;

  if (assetExposurePct > currentLimits.maxExposurePerAssetPct) {
    violations.push(`${params.asset} exposure ${assetExposurePct.toFixed(1)}% exceeds max ${currentLimits.maxExposurePerAssetPct}%`);
    riskScore += 20;
  }

  const totalExposure = openPositions.reduce((sum, p) => sum + Math.abs(Number(p.quantity) * Number(p.avgEntryPrice)), 0) + notional;
  const portfolioHeat = totalExposure / equity;

  if (portfolioHeat > currentLimits.maxPortfolioHeat) {
    violations.push(`Portfolio heat ${(portfolioHeat * 100).toFixed(1)}% exceeds max ${(currentLimits.maxPortfolioHeat * 100).toFixed(1)}%`);
    riskScore += 15;
  }

  if (params.confidence !== undefined && params.confidence < currentLimits.minConfidenceThreshold) {
    warnings.push(`Signal confidence ${(params.confidence * 100).toFixed(0)}% below threshold ${(currentLimits.minConfidenceThreshold * 100).toFixed(0)}%`);
    riskScore += 10;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayPositions = await db
    .select()
    .from(schema.positionsTable)
    .where(and(
      eq(schema.positionsTable.portfolioId, params.portfolioId),
      eq(schema.positionsTable.status, "closed"),
      gte(schema.positionsTable.closedAt, today),
    ));

  const dailyPnl = todayPositions.reduce((sum, p) => sum + Number(p.realizedPnl), 0);
  const dailyLossPct = Math.abs(Math.min(0, dailyPnl)) / equity * 100;

  if (dailyLossPct > currentLimits.maxDailyLossPct) {
    violations.push(`Daily loss ${dailyLossPct.toFixed(1)}% exceeds max ${currentLimits.maxDailyLossPct}%`);
    riskScore += 30;

    await freezeSystem(`Daily loss limit breached: ${dailyLossPct.toFixed(1)}%`);
    await createAlert({
      alertType: "daily_loss_limit",
      severity: "critical",
      title: "Daily Loss Limit Breached",
      message: `Daily loss of ${dailyLossPct.toFixed(1)}% exceeded the ${currentLimits.maxDailyLossPct}% limit. System frozen.`,
      source: "risk_engine",
      deduplicationKey: `daily_loss_${today.toISOString().split("T")[0]}`,
    });
  }

  if (dailyLossPct > currentLimits.maxDailyLossPct * 0.7 && dailyLossPct <= currentLimits.maxDailyLossPct) {
    warnings.push(`Daily loss approaching limit: ${dailyLossPct.toFixed(1)}% of ${currentLimits.maxDailyLossPct}%`);
  }

  const approved = violations.length === 0;
  riskScore = Math.min(100, riskScore);

  if (!approved) {
    await recordAuditEvent({
      category: "risk",
      action: "pre_trade_rejected",
      severity: "warning",
      description: `Pre-trade check rejected: ${violations.join("; ")}`,
      metadata: { symbol: params.symbol, side: params.side, quantity: params.quantity, violations },
      correlationId: params.correlationId,
    });
  }

  return { approved, violations, warnings, riskScore };
}

export async function getRiskDashboard(portfolioId: string) {
  await loadRiskState();

  const db = getDb();
  if (!db) return null;

  const [portfolio] = await db
    .select()
    .from(schema.portfoliosTable)
    .where(eq(schema.portfoliosTable.id, portfolioId));

  if (!portfolio) return null;

  const equity = Number(portfolio.equity);

  const openPositions = await db
    .select()
    .from(schema.positionsTable)
    .where(and(
      eq(schema.positionsTable.portfolioId, portfolioId),
      eq(schema.positionsTable.status, "open"),
    ));

  const totalExposure = openPositions.reduce((s, p) => s + Math.abs(Number(p.quantity) * Number(p.avgEntryPrice)), 0);
  const goldExposure = openPositions.filter(p => p.asset === "gold").reduce((s, p) => s + Math.abs(Number(p.quantity) * Number(p.avgEntryPrice)), 0);
  const oilExposure = openPositions.filter(p => p.asset === "oil").reduce((s, p) => s + Math.abs(Number(p.quantity) * Number(p.avgEntryPrice)), 0);

  return {
    limits: currentLimits,
    systemFrozen: isFrozen,
    freezeReason,
    equity,
    portfolioHeat: equity > 0 ? totalExposure / equity : 0,
    totalExposure,
    goldExposure,
    oilExposure,
    goldExposurePct: equity > 0 ? (goldExposure / equity) * 100 : 0,
    oilExposurePct: equity > 0 ? (oilExposure / equity) * 100 : 0,
    openPositionCount: openPositions.length,
    capitalAtRisk: totalExposure,
    capitalAtRiskPct: equity > 0 ? (totalExposure / equity) * 100 : 0,
    availableRisk: Math.max(0, currentLimits.maxPortfolioHeat * equity - totalExposure),
  };
}
