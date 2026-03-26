import {
  DetailSheet, DetailRow, DetailText, DetailBadge, DetailCard,
} from "@/components/DetailSheet";
import {
  Brain, Heart, Activity, ArrowUpDown, TrendingUp, TrendingDown,
  Smile, Sparkles, LineChart, Shield, Database,
  Bell, Zap, DollarSign, BookOpen,
  Coins, Droplets, FileCheck, ShieldOff,
  Snowflake, SlidersHorizontal, BarChart3, Terminal,
  Newspaper, ScrollText, Settings, GraduationCap, Radio,
  AlertTriangle, Cpu, Eye, Lock, FlaskConical, TestTube,
  ClipboardList, Award, ExternalLink, Radio as Antenna,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  DecisionRecord, ActiveBlock, HealthDimensionStatus,
  SourceProfile as SourceProfileType, SourceConflict,
  MindProfile, RiskDimension, PositionRisk,
  Lesson, PatternMemory, ProfessorReview,
  NewsItem, PreTradeCheck, CircuitBreaker, AuditEntry,
  BacktestResult, PaperTrade, LiveNewsItem,
  DatabentoReport, DatabentoFuturesQuote,
} from "@/hooks/use-baby-api";

function timeAgo(ts: string): string {
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function outcomeColor(outcome: string): "success" | "danger" | "warning" | "default" {
  switch (outcome) {
    case "approved": return "success";
    case "refused": case "blocked": case "frozen": return "danger";
    case "delayed": return "warning";
    default: return "default";
  }
}

function stageLabel(stage: string): string {
  const map: Record<string, string> = {
    idle: "Idle", monitoring: "Monitoring", watchingSetup: "Watching Setup",
    awaitingSourceConfirmation: "Awaiting Source", awaitingTechnicalConfirmation: "Awaiting Technical",
    awaitingTimingConfirmation: "Awaiting Timing", underReview: "Under Review",
    approvedAdvisory: "Advisory", approvedPaper: "Paper Trade", approvedLive: "Live Approved",
    delayed: "Delayed", blocked: "Blocked", riskRejected: "Risk Rejected",
    frozen: "Frozen", postTradeReview: "Post-Trade Review",
  };
  return map[stage] ?? stage;
}

interface PanelProps {
  onClose: () => void;
}

export function MindPanel({ onClose, minds, activeMindsList, alertMindsList, blockedMindsList, mindCoordination }: PanelProps & { minds: any; activeMindsList: any[]; alertMindsList: any[]; blockedMindsList: any[]; mindCoordination: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Neural Minds" icon={Brain} iconColor="bg-violet-500">
      <DetailRow label="Active Minds" value={`${mindCoordination?.activeMinds ?? activeMindsList.length}/${mindCoordination?.totalMinds ?? minds.minds?.length ?? 12}`} accent />
      <DetailRow label="Overall Coherence" value={`${mindCoordination?.overallCoherence ?? minds.overallCoherence}%`} />
      <DetailRow label="Consensus" value={mindCoordination?.consensusLevel ?? "—"} positive={mindCoordination?.consensusLevel === "strong"} />
      <DetailRow label="Conflicts" value={mindCoordination?.conflictCount ?? minds.conflictCount ?? 0} negative={(mindCoordination?.conflictCount ?? minds.conflictCount ?? 0) > 0} />
      {mindCoordination?.goldConsensus && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Gold Consensus</p>
          <DetailRow label="Bias" value={mindCoordination.goldConsensus.bias} positive={mindCoordination.goldConsensus.bias === "bullish"} />
          <DetailRow label="Strength" value={`${mindCoordination.goldConsensus.strength}%`} />
          <p className="text-[9px] text-white/25 mt-1">Aligned: {mindCoordination.goldConsensus.alignedMinds?.join(", ")}</p>
        </DetailCard>
      )}
      {mindCoordination?.oilConsensus && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Oil Consensus</p>
          <DetailRow label="Bias" value={mindCoordination.oilConsensus.bias} />
          <DetailRow label="Strength" value={`${mindCoordination.oilConsensus.strength}%`} />
        </DetailCard>
      )}
      {mindCoordination?.minds ? (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">12 Minds</p>
          {mindCoordination.minds.map((m: MindProfile) => (
            <div key={m.id} className="py-2 border-b border-white/[0.04] last:border-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn("w-1.5 h-1.5 rounded-full", m.status === "active" ? "bg-emerald-400" : m.status === "alert" ? "bg-amber-400" : m.status === "resting" ? "bg-blue-400" : "bg-red-400")} />
                  <span className="text-xs text-white/80 font-bold">{m.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-white/30">{m.health}%</span>
                  <DetailBadge variant={m.confidence > 85 ? "success" : m.confidence > 65 ? "default" : "warning"}>{m.confidence}%</DetailBadge>
                </div>
              </div>
              <p className="text-[9px] text-white/35 mt-1 ml-3.5">{m.currentFocus}</p>
              {m.hasVetoPower && <span className="text-[8px] text-red-400/60 ml-3.5 font-bold uppercase">Veto Power</span>}
            </div>
          ))}
        </DetailCard>
      ) : (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Active Minds</p>
          {activeMindsList.slice(0, 4).map(m => (
            <div key={m.id} className="flex items-center justify-between py-1.5">
              <span className="text-xs text-white/70">{m.name}</span>
              <DetailBadge variant={m.confidence > 90 ? "success" : "default"}>{m.confidence}%</DetailBadge>
            </div>
          ))}
        </DetailCard>
      )}
      {mindCoordination?.conflicts?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-red-400/80 font-semibold uppercase tracking-wider mb-2">Active Conflicts</p>
          {mindCoordination.conflicts.map((c: any, i: number) => (
            <div key={i} className="py-1.5">
              <p className="text-[10px] text-white/60">{c.mindA} vs {c.mindB}</p>
              <p className="text-[9px] text-white/35 mt-0.5">{c.description}</p>
              <p className="text-[9px] text-amber-400/60 mt-0.5">{c.resolutionStrategy}</p>
            </div>
          ))}
        </DetailCard>
      )}
    </DetailSheet>
  );
}

export function HealthPanel({ onClose, healthScore, sysHealth }: PanelProps & { healthScore: number; sysHealth: any }) {
  return (
    <DetailSheet open onClose={onClose} title="System Health" icon={Heart} iconColor="bg-pink-500">
      <DetailRow label="Overall Score" value={`${healthScore}%`} accent positive={healthScore >= 90} />
      <DetailRow label="Status" value={sysHealth?.overallStatus ?? "healthy"} positive={sysHealth?.overallStatus === "healthy"} />
      <DetailRow label="Checks Performed" value={sysHealth?.checksPerformed ?? 0} />
      <DetailRow label="Issues" value={sysHealth?.issueCount ?? 0} negative={(sysHealth?.issueCount ?? 0) > 0} />
      <DetailRow label="Warnings" value={sysHealth?.warningCount ?? 0} negative={(sysHealth?.warningCount ?? 0) > 0} />
      {sysHealth?.dimensions?.map((dim: HealthDimensionStatus) => (
        <DetailCard key={dim.dimension}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-white font-bold">{dim.label}</span>
            <DetailBadge variant={dim.status === "healthy" ? "success" : dim.status === "degraded" ? "warning" : "danger"}>
              {dim.score}%
            </DetailBadge>
          </div>
          <p className="text-[10px] text-white/40 mb-2">{dim.details}</p>
          {dim.components.map((c, ci) => (
            <div key={ci} className="flex items-center justify-between py-1">
              <span className="text-[10px] text-white/50">{c.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-white/40">{c.value}</span>
                <div className={cn("w-1.5 h-1.5 rounded-full", c.status === "ok" ? "bg-emerald-400" : c.status === "warning" ? "bg-amber-400" : "bg-red-400")} />
              </div>
            </div>
          ))}
        </DetailCard>
      ))}
    </DetailSheet>
  );
}

export function ActivityPanel({ onClose, bot, internal, isActive }: PanelProps & { bot: any; internal: any; isActive: boolean }) {
  return (
    <DetailSheet open onClose={onClose} title="Activity" icon={Activity} iconColor={isActive ? "bg-emerald-500" : "bg-zinc-500"}>
      <DetailRow label="Status" value={isActive ? "Active" : "Inactive"} positive={isActive} />
      <DetailRow label="Mode" value={bot.operationalMode} accent />
      <DetailRow label="Currently Processing" value={bot.thinkingAbout ?? "Idle"} />
      <DetailRow label="Heartbeat" value={`${bot.heartbeatBpm} BPM`} />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Active Processes</p>
        {internal.activeProcesses?.map((p: string, i: number) => (
          <p key={i} className="text-xs text-white/60 py-1">• {p}</p>
        ))}
      </DetailCard>
      <DetailRow label="Last Decision" value={bot.lastMajorDecision ?? "None"} sub="Source-confirmed" />
    </DetailSheet>
  );
}

export function TradesPanel({ onClose, perf, trades, openTrades }: PanelProps & { perf: any; trades: any; openTrades: any[] }) {
  return (
    <DetailSheet open onClose={onClose} title="Trades" icon={ArrowUpDown} iconColor="bg-sky-500">
      <DetailRow label="Total Trades" value={perf.totalTrades} accent />
      <DetailRow label="Open Positions" value={trades.openCount ?? openTrades.length} />
      <DetailRow label="Win Rate" value={`${perf.winRate}%`} positive={perf.winRate > 60} />
      {openTrades.map((t: any) => (
        <DetailCard key={t.id}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white font-bold">{t.asset.toUpperCase()} {t.direction.toUpperCase()}</span>
            <DetailBadge variant={t.profitLoss >= 0 ? "success" : "danger"}>
              {t.profitLoss >= 0 ? "+" : ""}${t.profitLoss.toFixed(0)}
            </DetailBadge>
          </div>
          <p className="text-[10px] text-white/40">Entry: ${t.entryPrice} → Now: ${t.currentPrice}</p>
          <p className="text-[10px] text-white/30 mt-1">{t.entryReason}</p>
        </DetailCard>
      ))}
    </DetailSheet>
  );
}

export function WinsPanel({ onClose, winCount, perf }: PanelProps & { winCount: number; perf: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Wins" icon={TrendingUp} iconColor="bg-emerald-500">
      <DetailRow label="Profitable Trades" value={winCount} positive accent />
      <DetailRow label="Win Rate" value={`${perf.winRate}%`} positive />
      <DetailRow label="Average Win" value={`$${perf.averageWin}`} positive />
      <DetailRow label="Best Trade" value={`$${perf.bestTrade}`} positive />
      <DetailRow label="Sharpe Ratio" value={perf.sharpeRatio} />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-1">Performance by Asset</p>
        <DetailRow label="Gold" value={`$${perf.goldPerformance.totalReturn} · ${perf.goldPerformance.winRate}%`} positive />
        <DetailRow label="Oil" value={`$${perf.oilPerformance.totalReturn} · ${perf.oilPerformance.winRate}%`} positive />
      </DetailCard>
    </DetailSheet>
  );
}

export function LossesPanel({ onClose, lossCount, perf }: PanelProps & { lossCount: number; perf: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Losses" icon={TrendingDown} iconColor="bg-red-400">
      <DetailRow label="Losing Trades" value={lossCount} negative />
      <DetailRow label="Average Loss" value={`$${perf.averageLoss}`} negative />
      <DetailRow label="Worst Trade" value={`$${perf.worstTrade}`} negative />
      <DetailRow label="Max Drawdown" value={`${perf.maxDrawdown}%`} negative />
      <DetailText>Baby Bot continuously learns from losses to improve future performance.</DetailText>
    </DetailSheet>
  );
}

export function MoodPanel({ onClose, stateLabelText, internal, bot }: PanelProps & { stateLabelText: string; internal: any; bot: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Internal State" icon={Smile} iconColor="bg-amber-400">
      <DetailRow label="Primary State" value={stateLabelText} accent />
      <DetailRow label="Secondary" value={internal.secondaryState ?? "Monitoring"} />
      <DetailRow label="Attention Level" value={`${internal.attentionLevel}%`} />
      <DetailRow label="Confidence" value={`${internal.confidenceAtmosphere}%`} />
      <DetailRow label="Danger Level" value={`${internal.dangerLevel}%`} negative={internal.dangerLevel > 30} />
      <DetailRow label="Calmness" value={`${internal.calmnessScore}%`} positive={internal.calmnessScore > 70} />
      <DetailRow label="Tension" value={`${internal.tensionScore}%`} negative={internal.tensionScore > 40} />
      <DetailRow label="Emotional Color" value={internal.emotionalColor ?? "Neutral"} />
      <DetailText>{bot.emotionalPresence}</DetailText>
    </DetailSheet>
  );
}

export function GoldNowPanel({ onClose, market }: PanelProps & { market: any }) {
  const goldPrice = market.gold?.currentPrice ?? 0;
  const goldChange = market.gold?.changePercent24h ?? 0;
  return (
    <DetailSheet open onClose={onClose} title="Gold Now" icon={Coins} iconColor="bg-yellow-500">
      <DetailCard>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-white font-bold">XAU/USD (Gold)</span>
          <DetailBadge variant={goldChange >= 0 ? "success" : "danger"}>
            {goldChange >= 0 ? "+" : ""}{goldChange.toFixed(2)}%
          </DetailBadge>
        </div>
        <p className="text-3xl font-bold text-white font-display">${goldPrice.toFixed(2)}</p>
        <p className="text-[10px] text-white/30 mt-1">24h Change: {market.gold?.change24h >= 0 ? "+" : ""}${market.gold?.change24h?.toFixed(2)}</p>
      </DetailCard>
      <DetailRow label="Structural Bias" value={market.gold?.structuralBias ?? "—"} accent />
      <DetailRow label="Volatility" value={market.gold?.volatilityState ?? "—"} />
      <DetailRow label="Liquidity" value={market.gold?.liquidityState ?? "—"} />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Key Levels</p>
        <DetailRow label="Support" value={market.gold?.keyLevels?.support?.map((s: number) => `$${s}`).join(", ") ?? "—"} />
        <DetailRow label="Resistance" value={market.gold?.keyLevels?.resistance?.map((r: number) => `$${r}`).join(", ") ?? "—"} />
      </DetailCard>
      {market.gold?.activeScenarios?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Active Scenarios</p>
          {market.gold.activeScenarios.map((s: string, i: number) => (
            <p key={i} className="text-[10px] text-white/60 py-0.5">• {s}</p>
          ))}
        </DetailCard>
      )}
      <DetailText>{market.gold?.mindSummary}</DetailText>
    </DetailSheet>
  );
}

export function OilNowPanel({ onClose, market }: PanelProps & { market: any }) {
  const oilPrice = market.oil?.currentPrice ?? 0;
  const oilChange = market.oil?.changePercent24h ?? 0;
  return (
    <DetailSheet open onClose={onClose} title="Oil Now" icon={Droplets} iconColor="bg-orange-600">
      <DetailCard>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-white font-bold">WTI Crude Oil</span>
          <DetailBadge variant={oilChange >= 0 ? "success" : "danger"}>
            {oilChange >= 0 ? "+" : ""}{oilChange.toFixed(2)}%
          </DetailBadge>
        </div>
        <p className="text-3xl font-bold text-white font-display">${oilPrice.toFixed(2)}</p>
        <p className="text-[10px] text-white/30 mt-1">24h Change: {market.oil?.change24h >= 0 ? "+" : ""}${market.oil?.change24h?.toFixed(2)}</p>
      </DetailCard>
      <DetailRow label="Structural Bias" value={market.oil?.structuralBias ?? "—"} accent />
      <DetailRow label="Volatility" value={market.oil?.volatilityState ?? "—"} />
      <DetailRow label="Liquidity" value={market.oil?.liquidityState ?? "—"} />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Key Levels</p>
        <DetailRow label="Support" value={market.oil?.keyLevels?.support?.map((s: number) => `$${s}`).join(", ") ?? "—"} />
        <DetailRow label="Resistance" value={market.oil?.keyLevels?.resistance?.map((r: number) => `$${r}`).join(", ") ?? "—"} />
      </DetailCard>
      {market.oil?.activeScenarios?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Active Scenarios</p>
          {market.oil.activeScenarios.map((s: string, i: number) => (
            <p key={i} className="text-[10px] text-white/60 py-0.5">• {s}</p>
          ))}
        </DetailCard>
      )}
      <DetailText>{market.oil?.mindSummary}</DetailText>
    </DetailSheet>
  );
}

export function MarketPanel({ onClose, market, marketRegime }: PanelProps & { market: any; marketRegime: any }) {
  const goldPrice = market.gold?.currentPrice ?? 0;
  const oilPrice = market.oil?.currentPrice ?? 0;
  const goldChange = market.gold?.changePercent24h ?? 0;
  const oilChange = market.oil?.changePercent24h ?? 0;
  return (
    <DetailSheet open onClose={onClose} title="Market Regime" icon={LineChart} iconColor="bg-amber-500">
      {marketRegime && (
        <>
          <DetailCard>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white font-bold">Gold Regime</span>
              <DetailBadge variant={marketRegime.goldRegime?.currentRegime?.includes("up") ? "success" : marketRegime.goldRegime?.currentRegime?.includes("down") ? "danger" : "default"}>
                {marketRegime.goldRegime?.currentRegime?.replace(/_/g, " ")}
              </DetailBadge>
            </div>
            <DetailRow label="Confidence" value={`${marketRegime.goldRegime?.confidenceScore}%`} />
            <DetailRow label="Duration" value={marketRegime.goldRegime?.duration} />
            <DetailRow label="Trend Strength" value={`${marketRegime.goldRegime?.trendStrength}%`} />
            <DetailRow label="Transition Risk" value={`${marketRegime.goldRegime?.transitionProbability}%`} negative={marketRegime.goldRegime?.transitionProbability > 30} />
            <p className="text-[9px] text-emerald-400/60 mt-2">{marketRegime.goldRegime?.recommendation}</p>
          </DetailCard>
          <DetailCard>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white font-bold">Oil Regime</span>
              <DetailBadge variant={marketRegime.oilRegime?.currentRegime?.includes("up") ? "success" : marketRegime.oilRegime?.currentRegime?.includes("down") ? "danger" : "default"}>
                {marketRegime.oilRegime?.currentRegime?.replace(/_/g, " ")}
              </DetailBadge>
            </div>
            <DetailRow label="Confidence" value={`${marketRegime.oilRegime?.confidenceScore}%`} />
            <DetailRow label="Duration" value={marketRegime.oilRegime?.duration} />
            <DetailRow label="Volatility" value={`${marketRegime.oilRegime?.volatilityLevel}%`} />
            <DetailRow label="Transition Risk" value={`${marketRegime.oilRegime?.transitionProbability}%`} negative={marketRegime.oilRegime?.transitionProbability > 30} />
            <p className="text-[9px] text-amber-400/60 mt-2">{marketRegime.oilRegime?.recommendation}</p>
          </DetailCard>
          <DetailRow label="Cross-Asset Correlation" value={marketRegime.crossAssetCorrelation?.toFixed(2)} />
          <DetailRow label="Correlation Trend" value={marketRegime.correlationTrend} />
          <DetailRow label="Risk Environment" value={marketRegime.riskEnvironment} negative={marketRegime.riskEnvironment === "high" || marketRegime.riskEnvironment === "extreme"} />
          {marketRegime.keyMacroFactors?.length > 0 && (
            <DetailCard>
              <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Key Macro Factors</p>
              {marketRegime.keyMacroFactors.map((f: string, i: number) => (
                <p key={i} className="text-[10px] text-white/50 py-0.5">• {f}</p>
              ))}
            </DetailCard>
          )}
        </>
      )}
      <DetailCard>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-white font-bold">Gold ${goldPrice.toFixed(0)}</span>
          <DetailBadge variant={goldChange >= 0 ? "success" : "danger"}>{goldChange >= 0 ? "+" : ""}{goldChange.toFixed(2)}%</DetailBadge>
        </div>
        <p className="text-[10px] text-white/30">Bias: {market.gold?.structuralBias}</p>
      </DetailCard>
      <DetailCard>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-white font-bold">Oil ${oilPrice.toFixed(2)}</span>
          <DetailBadge variant={oilChange >= 0 ? "success" : "danger"}>{oilChange >= 0 ? "+" : ""}{oilChange.toFixed(2)}%</DetailBadge>
        </div>
        <p className="text-[10px] text-white/30">Bias: {market.oil?.structuralBias}</p>
      </DetailCard>
    </DetailSheet>
  );
}

export function RiskPanel({ onClose, internal, perf, currentBlocks, riskEngine }: PanelProps & { internal: any; perf: any; currentBlocks: ActiveBlock[]; riskEngine: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Risk Engine" icon={Shield} iconColor={internal.dangerLevel > 30 ? "bg-red-500" : "bg-teal-500"}>
      <DetailRow label="Overall Risk" value={riskEngine?.overallRisk ?? "—"} accent negative={riskEngine?.overallRisk === "high" || riskEngine?.overallRisk === "critical"} />
      <DetailRow label="Risk Score" value={`${riskEngine?.overallScore ?? internal.dangerLevel}%`} negative={(riskEngine?.overallScore ?? internal.dangerLevel) > 40} />
      <DetailRow label="Capital at Risk" value={riskEngine ? `$${riskEngine.capitalAtRisk} (${riskEngine.capitalAtRiskPercent}%)` : "—"} />
      <DetailRow label="Daily P&L" value={riskEngine ? `$${riskEngine.dailyPnl} (${riskEngine.dailyPnlPercent > 0 ? "+" : ""}${riskEngine.dailyPnlPercent}%)` : "—"} positive={riskEngine?.dailyPnl > 0} />
      <DetailRow label="Drawdown Used" value={riskEngine ? `${riskEngine.maxDrawdownToday}% of ${riskEngine.maxDrawdownAllowed}%` : `${perf.maxDrawdown}%`} />
      {riskEngine?.positions?.map((p: PositionRisk, i: number) => (
        <DetailCard key={i}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white font-bold">{p.asset.toUpperCase()} {p.direction.toUpperCase()}</span>
            <DetailBadge variant={p.unrealizedPnl >= 0 ? "success" : "danger"}>${p.unrealizedPnl}</DetailBadge>
          </div>
          <DetailRow label="Entry" value={`$${p.entryPrice}`} />
          <DetailRow label="Current" value={`$${p.currentPrice}`} />
          <DetailRow label="Stop Loss" value={`$${p.stopLoss}`} />
          <DetailRow label="Risk/Reward" value={`${p.riskRewardRatio}x`} positive={p.riskRewardRatio >= 2} />
          <DetailRow label="Time in Position" value={p.timeInPosition} />
          {p.trailingStopActive && <DetailBadge variant="success">Trailing Stop Active</DetailBadge>}
        </DetailCard>
      ))}
      {riskEngine?.dimensions?.map((d: RiskDimension, i: number) => (
        <div key={i} className="flex items-center justify-between py-1.5 px-1">
          <span className="text-[10px] text-white/50">{d.name}</span>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/30">{d.current}/{d.limit} {d.unit}</span>
            <div className={cn("w-1.5 h-1.5 rounded-full", d.level === "low" ? "bg-emerald-400" : d.level === "moderate" ? "bg-amber-400" : "bg-red-400")} />
          </div>
        </div>
      ))}
      {riskEngine?.safetyChecks && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Safety Checks</p>
          {riskEngine.safetyChecks.map((c: any, i: number) => (
            <div key={i} className="flex items-center justify-between py-1">
              <span className="text-[10px] text-white/50">{c.name}</span>
              <span className={cn("text-[10px] font-bold", c.passed ? "text-emerald-400" : "text-red-400")}>{c.passed ? "✓" : "✗"}</span>
            </div>
          ))}
        </DetailCard>
      )}
      {currentBlocks.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-red-400/80 font-semibold uppercase tracking-wider mb-2">Active Blocks</p>
          {currentBlocks.map((b: ActiveBlock, i) => (
            <div key={i} className="py-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/70">{b.label}</span>
                <DetailBadge variant={b.severity === "critical" ? "danger" : "warning"}>{b.severity}</DetailBadge>
              </div>
              <p className="text-[10px] text-white/40 mt-0.5">{b.reason}</p>
            </div>
          ))}
        </DetailCard>
      )}
    </DetailSheet>
  );
}

export function SourcesPanel({ onClose, sources, sourceHealth }: PanelProps & { sources: any; sourceHealth: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Source Intelligence" icon={Database} iconColor="bg-indigo-500">
      <DetailRow label="Overall Integrity" value={`${sourceHealth?.overallIntegrity ?? sources.overallDataIntegrity}%`} accent positive />
      <DetailRow label="Status" value={sourceHealth?.overallStatus ?? "healthy"} positive={sourceHealth?.overallStatus === "healthy"} />
      <DetailRow label="Active Sources" value={sourceHealth?.activeSourceCount ?? "—"} />
      <DetailRow label="Degraded" value={sourceHealth?.degradedSourceCount ?? 0} negative={(sourceHealth?.degradedSourceCount ?? 0) > 0} />
      <DetailRow label="Avg Latency" value={sourceHealth?.averageLatencyMs ? `${sourceHealth.averageLatencyMs}ms` : "—"} />
      <DetailRow label="Conflicts" value={sourceHealth?.conflictCount ?? 0} negative={(sourceHealth?.conflictCount ?? 0) > 0} />
      {(sourceHealth?.sources ?? sources.sources)?.map((s: any) => (
        <DetailCard key={s.id}>
          <div className="flex items-center justify-between">
            <span className="text-xs text-white font-bold">{s.name}</span>
            <DetailBadge variant={s.status === "active" ? "success" : s.status === "degraded" ? "warning" : "danger"}>
              {s.status}
            </DetailBadge>
          </div>
          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
            <span className="text-[10px] text-white/40">Trust: {s.trustScore}%</span>
            <span className="text-[10px] text-white/40">Tier: {s.tier}</span>
            {s.latencyMs !== undefined && <span className="text-[10px] text-white/40">Latency: {s.latencyMs}ms</span>}
            {s.uptimePercent !== undefined && <span className="text-[10px] text-white/40">Uptime: {s.uptimePercent}%</span>}
            {s.dataPointsToday !== undefined && <span className="text-[10px] text-white/40">Today: {s.dataPointsToday} pts</span>}
          </div>
          {s.falseSignalRate !== undefined && s.falseSignalRate > 5 && (
            <p className="text-[9px] text-amber-400/60 mt-1">False signal rate: {s.falseSignalRate}%</p>
          )}
        </DetailCard>
      ))}
      {sourceHealth?.activeConflicts?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-red-400/80 font-semibold uppercase tracking-wider mb-2">Active Conflicts</p>
          {sourceHealth.activeConflicts.map((c: SourceConflict) => (
            <div key={c.id} className="py-1.5">
              <p className="text-[10px] text-white/60">{c.sourceA} vs {c.sourceB}</p>
              <p className="text-[9px] text-white/35 mt-0.5">{c.description}</p>
              <p className="text-[9px] text-amber-400/60 mt-0.5">Impact: {c.impact}</p>
            </div>
          ))}
        </DetailCard>
      )}
    </DetailSheet>
  );
}

export function AlertsPanel({ onClose, alerts }: PanelProps & { alerts: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Alerts" icon={Bell} iconColor="bg-orange-500">
      <DetailRow label="Active Alerts" value={alerts.alerts?.length ?? 0} accent />
      <DetailRow label="Unread" value={alerts.unreadCount ?? 0} negative={(alerts.unreadCount ?? 0) > 0} />
      {alerts.alerts?.map((a: any) => (
        <DetailCard key={a.id}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white font-bold">{a.title}</span>
            <DetailBadge variant={a.severity === "risk" ? "danger" : a.severity === "warning" ? "warning" : "default"}>
              {a.severity}
            </DetailBadge>
          </div>
          <p className="text-[10px] text-white/50">{a.message}</p>
          {a.actionRequired && <p className="text-[10px] text-amber-400 mt-1 font-semibold">Action required</p>}
        </DetailCard>
      ))}
    </DetailSheet>
  );
}

export function StatusPanel({ onClose, stateLabelText, bot, internal }: PanelProps & { stateLabelText: string; bot: any; internal: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Status Now" icon={Zap} iconColor="bg-purple-500">
      <DetailRow label="Current State" value={stateLabelText} accent />
      <DetailRow label="Operation Mode" value={bot.operationalMode} />
      <DetailRow label="Thinking About" value={bot.thinkingAbout ?? "Idle"} />
      <DetailRow label="Heartbeat" value={`${bot.heartbeatBpm} BPM`} />
      <DetailRow label="Attention" value={`${internal.attentionLevel}%`} />
      <DetailRow label="Workload" value={`${internal.mentalWorkload}%`} />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">State History</p>
        {internal.stateHistory?.slice(0, 3).map((s: any, i: number) => (
          <div key={i} className="flex items-center justify-between py-1">
            <span className="text-[10px] text-white/50">{s.state}</span>
            <span className="text-[10px] text-white/30">{s.duration}</span>
          </div>
        ))}
      </DetailCard>
    </DetailSheet>
  );
}

export function ProfitPanel({ onClose, perf, trades }: PanelProps & { perf: any; trades: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Profit & Loss" icon={DollarSign} iconColor={perf.totalReturn >= 0 ? "bg-emerald-500" : "bg-red-500"}>
      <DetailRow label="Total Return" value={`$${perf.totalReturn.toLocaleString()}`} positive={perf.totalReturn >= 0} negative={perf.totalReturn < 0} accent />
      <DetailRow label="Return %" value={`${perf.totalReturnPercent > 0 ? "+" : ""}${perf.totalReturnPercent}%`} positive={perf.totalReturnPercent >= 0} />
      <DetailRow label="P/L from Trades" value={`$${trades.totalProfitLoss?.toLocaleString() ?? "0"}`} positive={(trades.totalProfitLoss ?? 0) >= 0} />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-1">Breakdown</p>
        <DetailRow label="Gold Return" value={`$${perf.goldPerformance.totalReturn.toLocaleString()}`} positive />
        <DetailRow label="Oil Return" value={`$${perf.oilPerformance.totalReturn.toLocaleString()}`} positive />
        <DetailRow label="Average Win" value={`$${perf.averageWin}`} positive />
        <DetailRow label="Average Loss" value={`$${perf.averageLoss}`} negative />
      </DetailCard>
    </DetailSheet>
  );
}

export function MemoryPanel({ onClose, learning, memoryReport }: PanelProps & { learning: any; memoryReport: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Memory & Learning" icon={BookOpen} iconColor="bg-rose-400">
      <DetailRow label="Total Lessons" value={memoryReport?.totalLessons ?? learning.recentLessons?.length ?? 0} accent />
      <DetailRow label="Critical Lessons" value={memoryReport?.criticalLessons ?? 0} negative={(memoryReport?.criticalLessons ?? 0) > 0} />
      <DetailRow label="Patterns Tracked" value={memoryReport?.totalPatterns ?? learning.patternRecognitions?.length ?? 0} />
      <DetailRow label="High Confidence Patterns" value={memoryReport?.highConfidencePatterns ?? 0} positive />
      {memoryReport?.driftDetected !== undefined && (
        <DetailRow label="Drift Detected" value={memoryReport.driftDetected ? "YES" : "No"} negative={memoryReport.driftDetected} positive={!memoryReport.driftDetected} />
      )}
      {memoryReport?.lessons?.map((l: Lesson) => (
        <DetailCard key={l.id}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white font-bold">{l.title}</span>
            <DetailBadge variant={l.priority === "critical" ? "danger" : l.priority === "high" ? "warning" : "default"}>
              {l.priority}
            </DetailBadge>
          </div>
          <p className="text-[10px] text-white/60 leading-relaxed">{l.insight}</p>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-[9px] text-white/30">Applied: {l.timesApplied}x</span>
            <span className="text-[9px] text-white/30">Success: {l.successRate}%</span>
            {l.reviewedByProfessor && <span className="text-[9px] text-emerald-400/60">✓ Reviewed</span>}
          </div>
        </DetailCard>
      )) ?? learning.recentLessons?.map((l: any) => (
        <DetailCard key={l.id}>
          <p className="text-xs text-white/70">{l.lesson}</p>
          <DetailBadge variant={l.impact === "high" ? "danger" : l.impact === "medium" ? "warning" : "default"}>
            {l.impact} impact
          </DetailBadge>
        </DetailCard>
      ))}
      {memoryReport?.patterns?.map((p: PatternMemory) => (
        <DetailCard key={p.id}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white font-bold">{p.name}</span>
            <DetailBadge variant={p.confidence > 80 ? "success" : p.confidence > 60 ? "default" : "warning"}>
              {p.confidence}%
            </DetailBadge>
          </div>
          <p className="text-[10px] text-white/50">{p.description}</p>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-[9px] text-white/30">Seen: {p.occurrences}x</span>
            <span className="text-[9px] text-white/30">Win: {p.winRate}%</span>
            <span className="text-[9px] text-white/30">Avg: +{p.avgProfit}%</span>
          </div>
        </DetailCard>
      ))}
      {(memoryReport?.improvementAreas ?? learning.improvementAreas)?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Improvement Areas</p>
          {(memoryReport?.improvementAreas ?? learning.improvementAreas).map((a: string, i: number) => (
            <p key={i} className="text-[10px] text-white/50 py-0.5">• {a}</p>
          ))}
        </DetailCard>
      )}
    </DetailSheet>
  );
}

export function LastDecisionPanel({ onClose, lastDecision, decisions }: PanelProps & { lastDecision: any; decisions: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Last Decision" icon={FileCheck} iconColor={lastDecision?.outcome === "approved" ? "bg-emerald-500" : "bg-red-500"}>
      {lastDecision ? (
        <>
          <DetailRow label="Outcome" value={lastDecision.outcome.toUpperCase()} positive={lastDecision.outcome === "approved"} negative={lastDecision.outcome === "refused"} accent />
          <DetailRow label="Asset" value={lastDecision.asset.toUpperCase()} />
          <DetailRow label="Direction" value={lastDecision.direction.toUpperCase()} />
          <DetailRow label="Stage" value={stageLabel(lastDecision.stage)} />
          <DetailRow label="Time" value={timeAgo(lastDecision.timestamp)} />
          <DetailCard>
            <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Summary</p>
            <p className="text-xs text-white/70 leading-relaxed">{lastDecision.summary}</p>
          </DetailCard>
          <DetailCard>
            <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Reasoning Chain</p>
            <p className="text-xs text-white/60 leading-relaxed">{lastDecision.reasoning}</p>
          </DetailCard>
          <DetailCard>
            <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Scores</p>
            <DetailRow label="Confidence" value={`${lastDecision.confidenceScore}%`} positive={lastDecision.confidenceScore > 80} />
            <DetailRow label="Risk" value={`${lastDecision.riskScore}%`} negative={lastDecision.riskScore > 40} />
            <DetailRow label="Source Quality" value={`${lastDecision.sourceQualityScore}%`} positive={lastDecision.sourceQualityScore > 90} />
            <DetailRow label="Coordination" value={`${lastDecision.coordinationScore}%`} positive={lastDecision.coordinationScore > 70} />
          </DetailCard>
          <DetailCard>
            <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Minds</p>
            {lastDecision.alignedMinds.length > 0 && (
              <p className="text-[10px] text-emerald-400/80 py-0.5">✓ Aligned: {lastDecision.alignedMinds.join(", ")}</p>
            )}
            {lastDecision.opposedMinds.length > 0 && (
              <p className="text-[10px] text-red-400/80 py-0.5">✗ Opposed: {lastDecision.opposedMinds.join(", ")}</p>
            )}
          </DetailCard>
          {lastDecision.reviewNotes && <DetailText>{lastDecision.reviewNotes}</DetailText>}
        </>
      ) : (
        <DetailText>No decisions recorded yet.</DetailText>
      )}
      {decisions && decisions.recentDecisions.length > 1 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Recent History</p>
          {decisions.recentDecisions.slice(1, 4).map((d: DecisionRecord) => (
            <div key={d.id} className="flex items-center justify-between py-1.5 border-b border-white/[0.04] last:border-0">
              <div>
                <p className="text-[10px] text-white/60">{d.summary.slice(0, 45)}...</p>
                <p className="text-[9px] text-white/30">{timeAgo(d.timestamp)}</p>
              </div>
              <DetailBadge variant={outcomeColor(d.outcome)}>{d.outcome}</DetailBadge>
            </div>
          ))}
        </DetailCard>
      )}
    </DetailSheet>
  );
}

export function WhyNoTradePanel({ onClose, refusals, currentBlocks }: PanelProps & { refusals: any; currentBlocks: ActiveBlock[] }) {
  return (
    <DetailSheet open onClose={onClose} title="Why No Trade" icon={ShieldOff} iconColor="bg-rose-600">
      <DetailRow label="Total Refusals" value={refusals?.totalRefusals ?? 0} accent />
      <DetailRow label="Correct Refusals" value={refusals?.correctRefusals ?? 0} positive />
      <DetailRow label="Incorrect" value={refusals?.incorrectRefusals ?? 0} negative />
      <DetailRow label="Refusal Rate" value={`${refusals?.refusalRate ?? 0}%`} />
      {currentBlocks.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-red-400/80 font-semibold uppercase tracking-wider mb-2">Active Blocks</p>
          {currentBlocks.map((b: ActiveBlock, i) => (
            <div key={i} className="py-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/70">{b.label}</span>
                <DetailBadge variant={b.severity === "critical" ? "danger" : "warning"}>{b.affectsAsset}</DetailBadge>
              </div>
              <p className="text-[10px] text-white/40 mt-0.5">{b.reason}</p>
              <p className="text-[9px] text-white/25 mt-0.5">Since {timeAgo(b.since)}</p>
            </div>
          ))}
        </DetailCard>
      )}
      {refusals?.topReasons?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Top Refusal Reasons</p>
          {refusals.topReasons.map((r: any, i: number) => (
            <div key={i} className="flex items-center justify-between py-1">
              <span className="text-[10px] text-white/60">{r.label}</span>
              <span className="text-[10px] text-white/40 font-bold">{r.count}x</span>
            </div>
          ))}
        </DetailCard>
      )}
      <DetailText>Refusal is not weakness — it is intelligence. Baby Bot protects capital by saying "not yet" when conditions are unsafe.</DetailText>
    </DetailSheet>
  );
}

export function FreezePanel({ onClose, isFrozen, freezeMutation, unfreezeMutation, refetchEmergency }: PanelProps & { isFrozen: boolean; freezeMutation: any; unfreezeMutation: any; refetchEmergency: () => void }) {
  return (
    <DetailSheet open onClose={onClose} title="Emergency Controls" icon={Snowflake} iconColor={isFrozen ? "bg-cyan-500" : "bg-slate-600"}>
      <DetailRow label="Emergency State" value={isFrozen ? "FROZEN" : "Normal"} negative={isFrozen} positive={!isFrozen} accent />
      <DetailRow label="System Protection" value="Active" positive />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-3">Emergency Freeze</p>
        <p className="text-xs text-white/60 leading-relaxed mb-4">
          {isFrozen
            ? "All trading activity is halted. No new positions will be opened. Open positions are protected by existing stop-losses."
            : "System is operating normally. Emergency freeze will immediately halt all trading activity and protect capital."}
        </p>
        <button
          onClick={() => {
            if (isFrozen) {
              unfreezeMutation.mutate(undefined, { onSuccess: () => refetchEmergency() });
            } else {
              freezeMutation.mutate(undefined, { onSuccess: () => refetchEmergency() });
            }
          }}
          disabled={freezeMutation.isPending || unfreezeMutation.isPending}
          className={cn(
            "w-full py-3 rounded-xl font-bold text-sm transition-all",
            isFrozen
              ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
              : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
          )}
        >
          {freezeMutation.isPending || unfreezeMutation.isPending ? "Processing..." : isFrozen ? "Unfreeze — Resume Operations" : "Activate Emergency Freeze"}
        </button>
      </DetailCard>
      <DetailText>Emergency freeze is an instant safeguard. Use it when you need to halt all activity immediately.</DetailText>
    </DetailSheet>
  );
}

export function ModePanel({ onClose, bot, controls }: PanelProps & { bot: any; controls: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Execution Mode" icon={SlidersHorizontal} iconColor="bg-violet-600">
      <DetailRow label="Current Mode" value={bot.operationalMode} accent />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Available Modes</p>
        {[
          { mode: "advisory", desc: "Baby Bot recommends but never executes", icon: "📋" },
          { mode: "paper", desc: "Simulated trades — no real execution", icon: "📄" },
          { mode: "supervised", desc: "Baby Bot prepares, owner confirms", icon: "👁" },
          { mode: "autonomous", desc: "Full execution within strict parameters", icon: "🤖" },
        ].map(m => (
          <div key={m.mode} className={cn(
            "flex items-start gap-2 py-2.5 border-b border-white/[0.04] last:border-0",
            m.mode === bot.operationalMode && "bg-white/[0.03] rounded-lg px-2 -mx-2"
          )}>
            <span className="text-sm mt-0.5">{m.icon}</span>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white font-bold capitalize">{m.mode}</span>
                {m.mode === bot.operationalMode && <DetailBadge variant="success">active</DetailBadge>}
              </div>
              <p className="text-[10px] text-white/40 mt-0.5">{m.desc}</p>
            </div>
          </div>
        ))}
      </DetailCard>
      <DetailRow label="Execution Lock" value={controls?.executionLock ? "Locked" : "Unlocked"} />
      <DetailRow label="Manual Confirm" value={controls?.manualConfirmationRequired ? "Required" : "Not required"} />
      <DetailRow label="Risk Ceiling" value={`${controls?.riskCeiling ?? 5}%`} />
      <DetailRow label="Max Daily Trades" value={controls?.maxDailyTrades ?? 10} />
      <DetailText>Execution mode controls how Baby Bot acts on decisions. In supervised mode, every trade requires your confirmation before execution.</DetailText>
    </DetailSheet>
  );
}

export function CommandPanel({ onClose, bot, activeMindsList, minds, openTrades, sources, openSheet }: PanelProps & { bot: any; activeMindsList: any[]; minds: any; openTrades: any[]; sources: any; openSheet: (id: string) => void }) {
  return (
    <DetailSheet open onClose={onClose} title="Command Center" icon={Terminal} iconColor="bg-pink-600">
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-3">Quick Actions</p>
        {[
          { label: "Refresh Market Data", desc: "Force-refresh gold and oil prices", target: "market" },
          { label: "Run Health Check", desc: "Full system diagnostics", target: "health" },
          { label: "Review Positions", desc: "Check all active trades", target: "trades" },
          { label: "Source Intelligence", desc: "Verify all data sources", target: "sources" },
          { label: "Mind Coordination", desc: "Check mind alignment", target: "mind" },
          { label: "Risk Dashboard", desc: "Full risk assessment", target: "risk" },
          { label: "News Feed", desc: "Latest market intelligence", target: "news" },
          { label: "Transparency Log", desc: "Full audit trail", target: "transparency" },
          { label: "Professor Mode", desc: "Learning review queue", target: "professor" },
          { label: "Control Room", desc: "Owner settings and controls", target: "controls" },
        ].map((cmd) => (
          <button
            key={cmd.target}
            onClick={() => { onClose(); setTimeout(() => openSheet(cmd.target), 300); }}
            className="w-full flex items-start gap-3 py-2 border-b border-white/[0.04] last:border-0 text-left hover:bg-white/[0.02] rounded-lg px-2 -mx-2 transition-colors"
          >
            <div className="flex-1">
              <p className="text-xs text-white font-bold">{cmd.label}</p>
              <p className="text-[10px] text-white/40 mt-0.5">{cmd.desc}</p>
            </div>
          </button>
        ))}
      </DetailCard>
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">System Status</p>
        <DetailRow label="Uptime" value={bot.uptime} />
        <DetailRow label="Active Minds" value={`${activeMindsList.length}/${minds.minds?.length ?? 12}`} />
        <DetailRow label="Open Positions" value={openTrades.length} />
        <DetailRow label="Data Integrity" value={`${sources.overallDataIntegrity}%`} positive />
      </DetailCard>
    </DetailSheet>
  );
}

export function AnalyzePanel({ onClose, decisions }: PanelProps & { decisions: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Analyze Market" icon={BarChart3} iconColor="bg-blue-600">
      <DetailRow label="Decision Stage" value={stageLabel(decisions?.currentStage ?? "monitoring")} accent />
      <DetailRow label="Pending Setups" value={decisions?.pendingSetups ?? 0} />
      <DetailRow label="Total Decisions" value={decisions?.totalDecisions ?? 0} />
      <DetailRow label="Approval Rate" value={`${decisions?.approvalRate ?? 0}%`} />
      <DetailRow label="Avg Confidence" value={`${decisions?.averageConfidence ?? 0}%`} />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Decision Pipeline</p>
        {["monitoring", "watchingSetup", "awaitingSourceConfirmation", "awaitingTechnicalConfirmation", "underReview"].map(stage => (
          <div key={stage} className="flex items-center justify-between py-1">
            <span className="text-[10px] text-white/50">{stageLabel(stage)}</span>
            <div className={cn("w-1.5 h-1.5 rounded-full", stage === (decisions?.currentStage ?? "monitoring") ? "bg-primary" : "bg-white/10")} />
          </div>
        ))}
      </DetailCard>
      {decisions?.recentDecisions?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Recent Decisions</p>
          {decisions.recentDecisions.slice(0, 3).map((d: DecisionRecord) => (
            <div key={d.id} className="py-1.5 border-b border-white/[0.04] last:border-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-white/60">{d.asset.toUpperCase()} {d.direction.toUpperCase()}</span>
                <DetailBadge variant={outcomeColor(d.outcome)}>{d.outcome}</DetailBadge>
              </div>
              <p className="text-[9px] text-white/40 mt-0.5">{d.summary.slice(0, 60)}...</p>
            </div>
          ))}
        </DetailCard>
      )}
      <DetailText>Baby Bot's decision pipeline ensures every trade passes through multiple stages of validation before execution.</DetailText>
    </DetailSheet>
  );
}

export function NewsPanel({ onClose, newsFeed }: PanelProps & { newsFeed: any }) {
  return (
    <DetailSheet open onClose={onClose} title="News Intelligence" icon={Newspaper} iconColor="bg-teal-500">
      <DetailRow label="Total Items" value={newsFeed?.totalItems ?? 0} accent />
      <DetailRow label="High Impact" value={newsFeed?.highImpactCount ?? 0} negative={(newsFeed?.highImpactCount ?? 0) > 0} />
      <DetailRow label="Unverified" value={newsFeed?.unverifiedCount ?? 0} negative={(newsFeed?.unverifiedCount ?? 0) > 0} />
      {newsFeed?.sentimentBalance && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Sentiment Balance</p>
          <div className="flex items-center gap-4">
            <span className="text-[10px] text-emerald-400">Bullish: {newsFeed.sentimentBalance.bullish}</span>
            <span className="text-[10px] text-red-400">Bearish: {newsFeed.sentimentBalance.bearish}</span>
            <span className="text-[10px] text-white/40">Neutral: {newsFeed.sentimentBalance.neutral}</span>
          </div>
        </DetailCard>
      )}
      {newsFeed?.items?.map((n: NewsItem) => (
        <DetailCard key={n.id}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <DetailBadge variant={n.impact === "high" ? "danger" : n.impact === "medium" ? "warning" : "default"}>
                {n.impact}
              </DetailBadge>
              <DetailBadge variant={n.sentiment === "bullish" ? "success" : n.sentiment === "bearish" ? "danger" : "default"}>
                {n.sentiment}
              </DetailBadge>
            </div>
            <span className="text-[9px] text-white/25">{timeAgo(n.timestamp)}</span>
          </div>
          <p className="text-xs text-white/80 font-bold mt-1">{n.headline}</p>
          <p className="text-[10px] text-white/50 mt-1 leading-relaxed">{n.summary}</p>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-[9px] text-white/30">{n.source} ({n.sourceReliability}%)</span>
            <span className="text-[9px] text-white/30">{n.relatedAsset}</span>
            {!n.verified && <span className="text-[9px] text-amber-400/60">⚠ Unverified</span>}
            {n.conflictsWithOtherSources && <span className="text-[9px] text-red-400/60">⚡ Conflict</span>}
          </div>
          <p className="text-[9px] text-white/25 mt-1">Impact: {n.priceImpactEstimate}</p>
        </DetailCard>
      ))}
    </DetailSheet>
  );
}

export function TransparencyPanel({ onClose, transparency }: PanelProps & { transparency: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Transparency Log" icon={ScrollText} iconColor="bg-cyan-600">
      <DetailRow label="Total Entries" value={transparency?.total ?? 0} accent />
      {transparency?.entries?.map((e: any) => (
        <DetailCard key={e.id}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white font-bold">{e.event}</span>
            <DetailBadge variant={e.severity === "high" ? "danger" : e.severity === "medium" ? "warning" : "default"}>
              {e.severity}
            </DetailBadge>
          </div>
          <p className="text-[10px] text-white/60 leading-relaxed">{e.description}</p>
          <p className="text-[9px] text-white/35 mt-1 leading-relaxed">{e.reason}</p>
          {e.alignedMinds?.length > 0 && (
            <p className="text-[9px] text-emerald-400/60 mt-1">Aligned: {e.alignedMinds.join(", ")}</p>
          )}
          {e.opposedMinds?.length > 0 && (
            <p className="text-[9px] text-red-400/60 mt-0.5">Opposed: {e.opposedMinds.join(", ")}</p>
          )}
          {e.blockedBy && <p className="text-[9px] text-red-400/60 mt-0.5">Blocked by: {e.blockedBy}</p>}
          <p className="text-[8px] text-white/20 mt-1">{timeAgo(new Date(e.timestamp).toISOString())}</p>
        </DetailCard>
      ))}
    </DetailSheet>
  );
}

export function ControlsPanel({ onClose, controls, bot }: PanelProps & { controls: any; bot: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Owner Control Room" icon={Settings} iconColor="bg-slate-500">
      <DetailRow label="Operational Mode" value={controls?.operationalMode ?? bot.operationalMode} accent />
      <DetailRow label="Execution Lock" value={controls?.executionLock ? "LOCKED" : "Unlocked"} negative={controls?.executionLock} positive={!controls?.executionLock} />
      <DetailRow label="Manual Confirm" value={controls?.manualConfirmationRequired ? "Required" : "Auto"} />
      <DetailRow label="Safe Mode" value={controls?.safeMode ? "ON" : "Off"} negative={controls?.safeMode} />
      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Risk Parameters</p>
        <DetailRow label="Risk Ceiling" value={`${controls?.riskCeiling ?? 5}%`} />
        <DetailRow label="Max Position Size" value={`${controls?.maxPositionSize ?? 2} lots`} />
        <DetailRow label="Max Daily Trades" value={controls?.maxDailyTrades ?? 10} />
        <DetailRow label="Alert Intensity" value={controls?.alertIntensity ?? "balanced"} />
      </DetailCard>
      <DetailRow label="Strategy Lock" value={controls?.strategyAdaptationLock ? "LOCKED" : "Unlocked"} />
      <DetailText>Control room provides owner-level management of Baby Bot's operational parameters. All changes are logged in the transparency log.</DetailText>
    </DetailSheet>
  );
}

export function ProfessorPanel({ onClose, professor }: PanelProps & { professor: any }) {
  return (
    <DetailSheet open onClose={onClose} title="Professor Mode" icon={GraduationCap} iconColor="bg-amber-600">
      <DetailRow label="Professor Mode" value={professor?.enabled ? "Active" : "Disabled"} positive={professor?.enabled} accent />
      <DetailRow label="Confidence" value={`${professor?.professorConfidence ?? 0}%`} />
      <DetailRow label="Pending Reviews" value={professor?.pendingReviews ?? 0} negative={(professor?.pendingReviews ?? 0) > 0} />
      <DetailRow label="Total Reviewed" value={professor?.totalReviewed ?? 0} />
      <DetailRow label="Approval Rate" value={`${professor?.approvalRate ?? 0}%`} />
      <DetailRow label="Auto-Learn" value={professor?.autoLearnEnabled ? "Enabled" : "Disabled"} />
      {professor?.autoLearnScope?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Auto-Learn Scope</p>
          {professor.autoLearnScope.map((s: string, i: number) => (
            <p key={i} className="text-[10px] text-white/50 py-0.5">• {s.replace(/_/g, " ")}</p>
          ))}
        </DetailCard>
      )}
      {professor?.guardrails?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Guardrails</p>
          {professor.guardrails.map((g: string, i: number) => (
            <p key={i} className="text-[10px] text-white/50 py-0.5">🛡 {g}</p>
          ))}
        </DetailCard>
      )}
      {professor?.reviews?.map((r: ProfessorReview) => (
        <DetailCard key={r.id}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white font-bold">{r.subject}</span>
            <DetailBadge variant={r.status === "approved" ? "success" : r.status === "rejected" ? "danger" : r.status === "pending" ? "warning" : "default"}>
              {r.status}
            </DetailBadge>
          </div>
          <p className="text-[10px] text-white/50">{r.proposedChange}</p>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-[9px] text-white/30">Impact: {r.impactScore}%</span>
            <span className="text-[9px] text-white/30">Risk: {r.riskAssessment}</span>
          </div>
          {r.professorNotes && <p className="text-[9px] text-emerald-400/60 mt-1">{r.professorNotes}</p>}
        </DetailCard>
      ))}
    </DetailSheet>
  );
}

export function ExecutionSafetyPanel({ onClose, executionSafety }: PanelProps & { executionSafety: import("@/hooks/use-baby-api").ExecutionSafetyReport | undefined }) {
  if (!executionSafety) return <DetailSheet open onClose={onClose} title="Execution Safety" icon={Lock} iconColor="bg-emerald-600"><DetailText>Loading...</DetailText></DetailSheet>;

  const passedChecks = executionSafety.preTradeChecks?.filter((c: PreTradeCheck) => c.passed).length ?? 0;
  const totalChecks = executionSafety.preTradeChecks?.length ?? 0;

  return (
    <DetailSheet open onClose={onClose} title="Execution Safety" icon={Lock} iconColor="bg-emerald-600">
      <DetailRow label="Gate Status" value={executionSafety.gateStatus.replace(/_/g, " ").toUpperCase()} positive={executionSafety.gateStatus === "open"} negative={executionSafety.gateStatus === "hard_block" || executionSafety.gateStatus === "frozen"} accent />
      <DetailRow label="Overall Safe" value={executionSafety.overallSafe ? "YES" : "NO"} positive={executionSafety.overallSafe} negative={!executionSafety.overallSafe} />
      <DetailRow label="Pre-Trade Checks" value={`${passedChecks}/${totalChecks} passed`} positive={passedChecks === totalChecks} />
      <DetailRow label="Execution Quality" value={`${executionSafety.recentExecutionQuality}%`} />
      <DetailRow label="Latency" value={`${executionSafety.executionLatencyMs}ms`} positive={executionSafety.executionLatencyMs < executionSafety.maxAcceptableLatencyMs} />
      <DetailRow label="Spread" value={`${executionSafety.spreadCurrent}% / ${executionSafety.spreadThreshold}% max`} />
      <DetailRow label="Slippage Est." value={`${executionSafety.slippageEstimate}%`} />
      <DetailRow label="Today's Executions" value={`${executionSafety.totalExecutionsToday} (${executionSafety.failedExecutionsToday} failed)`} />

      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Pre-Trade Checks</p>
        {executionSafety.preTradeChecks?.map((c: PreTradeCheck, i: number) => (
          <div key={i} className="flex items-start gap-2 py-1.5 border-b border-white/[0.03] last:border-0">
            <span className={cn("text-xs mt-0.5", c.passed ? "text-emerald-400" : "text-red-400")}>{c.passed ? "✓" : "✗"}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-white/70 font-medium">{c.name}</span>
                {c.required && <span className="text-[8px] text-amber-400/60 font-bold">REQ</span>}
              </div>
              <p className="text-[9px] text-white/30">{c.detail}</p>
            </div>
          </div>
        ))}
      </DetailCard>

      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Circuit Breakers</p>
        {executionSafety.circuitBreakers?.map((cb: CircuitBreaker, i: number) => (
          <div key={i} className="flex items-center justify-between py-1.5 border-b border-white/[0.03] last:border-0">
            <div>
              <span className={cn("text-[11px] font-medium", cb.triggered ? "text-red-400" : "text-white/70")}>{cb.name}</span>
              <p className="text-[9px] text-white/25">{cb.current}</p>
            </div>
            <DetailBadge variant={cb.triggered ? "danger" : "success"}>{cb.triggered ? "TRIGGERED" : "OK"}</DetailBadge>
          </div>
        ))}
      </DetailCard>

      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Order Types</p>
        {executionSafety.orderTypes?.map((ot: any, i: number) => (
          <div key={i} className="flex items-center justify-between py-1 border-b border-white/[0.03] last:border-0">
            <span className={cn("text-[11px]", ot.available ? "text-white/70" : "text-white/25")}>{ot.type}</span>
            <div className="flex gap-2">
              {ot.recommended && <span className="text-[8px] text-emerald-400/70 font-bold">REC</span>}
              <span className={cn("text-[9px]", ot.available ? "text-emerald-400/60" : "text-white/20")}>{ot.available ? "Available" : "N/A"}</span>
            </div>
          </div>
        ))}
      </DetailCard>
    </DetailSheet>
  );
}

export function BacktestingPanel({ onClose, backtesting }: PanelProps & { backtesting: import("@/hooks/use-baby-api").BacktestDashboard | undefined }) {
  if (!backtesting) return <DetailSheet open onClose={onClose} title="Backtesting Lab" icon={FlaskConical} iconColor="bg-blue-600"><DetailText>Loading...</DetailText></DetailSheet>;

  return (
    <DetailSheet open onClose={onClose} title="Backtesting Lab" icon={FlaskConical} iconColor="bg-blue-600">
      <DetailRow label="Running" value={backtesting.runningTests} accent />
      <DetailRow label="Completed" value={backtesting.completedTests} positive />
      <DetailRow label="Queued" value={backtesting.queuedTests} />

      {backtesting.bestStrategy && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Best Strategy</p>
          <DetailRow label="Name" value={backtesting.bestStrategy.name} accent />
          <DetailRow label="Sharpe Ratio" value={backtesting.bestStrategy.sharpe.toFixed(2)} positive />
          <DetailRow label="Win Rate" value={`${backtesting.bestStrategy.winRate}%`} />
          <DetailRow label="Return" value={`+${backtesting.bestStrategy.returnPercent}%`} positive />
        </DetailCard>
      )}

      {backtesting.recentResults?.map((r: BacktestResult) => (
        <DetailCard key={r.id}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-white font-bold">{r.config.name}</span>
            <DetailBadge variant="success">{r.config.asset.toUpperCase()}</DetailBadge>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2">
            <DetailRow label="Trades" value={r.totalTrades} />
            <DetailRow label="Win Rate" value={`${r.winRate}%`} />
            <DetailRow label="Return" value={`$${r.totalReturn.toLocaleString()}`} positive={r.totalReturn > 0} />
            <DetailRow label="Return %" value={`${r.totalReturnPercent > 0 ? "+" : ""}${r.totalReturnPercent}%`} positive={r.totalReturnPercent > 0} />
            <DetailRow label="Max DD" value={`${r.maxDrawdown}%`} negative={r.maxDrawdown > 10} />
            <DetailRow label="Sharpe" value={r.sharpeRatio.toFixed(2)} positive={r.sharpeRatio > 1.5} />
            <DetailRow label="Profit Factor" value={r.profitFactor.toFixed(2)} />
            <DetailRow label="Avg Hold" value={r.avgHoldTime} />
            <DetailRow label="Best Trade" value={`$${r.largestWin.toLocaleString()}`} positive />
            <DetailRow label="Worst Trade" value={`-$${Math.abs(r.largestLoss).toLocaleString()}`} negative />
          </div>
          {r.monthlyReturns?.length > 0 && (
            <div className="mt-2">
              <p className="text-[9px] text-white/25 mb-1">Monthly Returns</p>
              <div className="flex flex-wrap gap-1">
                {r.monthlyReturns.map((m, i) => (
                  <span key={i} className={cn("text-[9px] px-1.5 py-0.5 rounded", m.returnPercent >= 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400")}>
                    {m.month.slice(5)}: {m.returnPercent > 0 ? "+" : ""}{m.returnPercent}%
                  </span>
                ))}
              </div>
            </div>
          )}
        </DetailCard>
      ))}

      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Saved Configs</p>
        {backtesting.savedConfigs?.map((c: any) => (
          <div key={c.id} className="flex items-center justify-between py-1.5 border-b border-white/[0.03] last:border-0">
            <div>
              <span className="text-[11px] text-white/70 font-medium">{c.name}</span>
              <p className="text-[9px] text-white/25">{c.asset} · {c.strategy.replace(/_/g, " ")}</p>
            </div>
            <DetailBadge variant={c.status === "completed" ? "success" : c.status === "queued" ? "warning" : "default"}>{c.status}</DetailBadge>
          </div>
        ))}
      </DetailCard>
    </DetailSheet>
  );
}

export function PaperTradingPanel({ onClose, paperTrading }: PanelProps & { paperTrading: import("@/hooks/use-baby-api").PaperTradingDashboard | undefined }) {
  if (!paperTrading) return <DetailSheet open onClose={onClose} title="Paper Trading" icon={TestTube} iconColor="bg-purple-600"><DetailText>Loading...</DetailText></DetailSheet>;

  return (
    <DetailSheet open onClose={onClose} title="Paper Trading" icon={TestTube} iconColor="bg-purple-600">
      <DetailRow label="Status" value={paperTrading.enabled ? "ENABLED" : "DISABLED"} positive={paperTrading.enabled} accent />
      <DetailRow label="Open Positions" value={paperTrading.openPositions} />
      <DetailRow label="Total Paper Trades" value={paperTrading.totalPaperTrades} />
      <DetailRow label="Win Rate" value={`${paperTrading.winRate}%`} positive={paperTrading.winRate > 60} />
      <DetailRow label="Return" value={`$${paperTrading.totalReturn.toLocaleString()}`} positive={paperTrading.totalReturn > 0} />
      <DetailRow label="Return %" value={`${paperTrading.totalReturnPercent >= 0 ? "+" : ""}${paperTrading.totalReturnPercent}%`} positive={paperTrading.totalReturnPercent >= 0} />
      <DetailRow label="Max Drawdown" value={`${paperTrading.maxDrawdown}%`} />
      <DetailRow label="Current Equity" value={`$${paperTrading.currentEquity.toLocaleString()}`} />

      {paperTrading.comparisonToLive && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Paper vs Live Comparison</p>
          <DetailRow label="Paper Win Rate" value={`${paperTrading.comparisonToLive.paperWinRate}%`} />
          <DetailRow label="Live Win Rate" value={`${paperTrading.comparisonToLive.liveWinRate}%`} />
          <DetailRow label="Paper Return" value={`${paperTrading.comparisonToLive.paperReturn}%`} />
          <DetailRow label="Live Return" value={`${paperTrading.comparisonToLive.liveReturn}%`} />
          <DetailRow label="Divergence" value={`${paperTrading.comparisonToLive.divergence}%`} negative={paperTrading.comparisonToLive.divergence > 5} />
          <p className="text-[9px] text-white/35 mt-2 italic">{paperTrading.comparisonToLive.notes}</p>
        </DetailCard>
      )}

      {paperTrading.trades?.filter((t: PaperTrade) => t.status === "open").length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Open Positions</p>
          {paperTrading.trades.filter((t: PaperTrade) => t.status === "open").map((t: PaperTrade) => (
            <div key={t.id} className="py-2 border-b border-white/[0.03] last:border-0">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white font-bold">{t.asset.toUpperCase()}</span>
                  <DetailBadge variant={t.direction === "long" ? "success" : "danger"}>{t.direction.toUpperCase()}</DetailBadge>
                </div>
                <span className={cn("text-xs font-bold", t.profitLoss >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {t.profitLoss >= 0 ? "+" : ""}${t.profitLoss.toLocaleString()}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                <DetailRow label="Entry" value={`$${t.entryPrice.toLocaleString()}`} />
                <DetailRow label="Current" value={`$${t.currentPrice.toLocaleString()}`} />
                <DetailRow label="Stop" value={`$${t.stopLoss.toLocaleString()}`} />
                <DetailRow label="Target" value={`$${t.takeProfit.toLocaleString()}`} />
                <DetailRow label="Mind Align" value={`${t.mindAlignment}%`} />
                <DetailRow label="Slippage" value={`${t.slippage}%`} />
              </div>
              <p className="text-[9px] text-white/30 mt-1">{t.entryReason}</p>
            </div>
          ))}
        </DetailCard>
      )}

      {paperTrading.trades?.filter((t: PaperTrade) => t.status === "closed").length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Recent Closed</p>
          {paperTrading.trades.filter((t: PaperTrade) => t.status === "closed").slice(0, 5).map((t: PaperTrade) => (
            <div key={t.id} className="flex items-center justify-between py-1.5 border-b border-white/[0.03] last:border-0">
              <div>
                <span className="text-[11px] text-white/70 font-medium">{t.asset.toUpperCase()} {t.direction}</span>
                <p className="text-[9px] text-white/25">{t.exitReason}</p>
              </div>
              <span className={cn("text-[11px] font-bold", t.profitLoss >= 0 ? "text-emerald-400" : "text-red-400")}>
                {t.profitLoss >= 0 ? "+" : ""}${t.profitLoss.toLocaleString()}
              </span>
            </div>
          ))}
        </DetailCard>
      )}
    </DetailSheet>
  );
}

export function AuditLogPanel({ onClose, auditLog }: PanelProps & { auditLog: import("@/hooks/use-baby-api").AuditDashboard | undefined }) {
  if (!auditLog) return <DetailSheet open onClose={onClose} title="Audit Trail" icon={ClipboardList} iconColor="bg-slate-600"><DetailText>Loading...</DetailText></DetailSheet>;

  const severityColor = (s: string) => {
    switch (s) {
      case "critical": case "emergency": return "danger";
      case "warning": return "warning";
      default: return "default";
    }
  };

  return (
    <DetailSheet open onClose={onClose} title="Audit Trail" icon={ClipboardList} iconColor="bg-slate-600">
      <DetailRow label="Total Entries" value={auditLog.totalEntries} accent />
      <DetailRow label="Today" value={auditLog.todayEntries} />
      <DetailRow label="Critical Events" value={auditLog.criticalEvents} negative={auditLog.criticalEvents > 0} />
      <DetailRow label="Unacknowledged" value={auditLog.unacknowledged} negative={auditLog.unacknowledged > 0} />

      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Action Breakdown</p>
        {auditLog.actionBreakdown?.map((a: any, i: number) => (
          <div key={i} className="flex items-center justify-between py-1 border-b border-white/[0.03] last:border-0">
            <span className="text-[11px] text-white/60">{a.action.replace(/_/g, " ")}</span>
            <span className="text-[11px] text-white/40 font-bold">{a.count}</span>
          </div>
        ))}
      </DetailCard>

      {auditLog.entries?.map((e: AuditEntry) => (
        <DetailCard key={e.id}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <DetailBadge variant={severityColor(e.severity)}>{e.severity.toUpperCase()}</DetailBadge>
              <span className="text-[9px] text-white/25">{e.actor}</span>
            </div>
            <span className="text-[9px] text-white/25">{timeAgo(e.timestamp)}</span>
          </div>
          <p className="text-[11px] text-white/80 font-medium mb-1">{e.summary}</p>
          <p className="text-[9px] text-white/35">{e.details}</p>
          <div className="flex items-center gap-3 mt-1.5">
            {e.previousValue && <span className="text-[9px] text-white/25">{e.previousValue} → {e.newValue}</span>}
            {e.reversible && <span className="text-[8px] text-amber-400/50 font-bold">REVERSIBLE</span>}
            {!e.acknowledged && <span className="text-[8px] text-red-400/70 font-bold">UNREAD</span>}
          </div>
        </DetailCard>
      ))}
    </DetailSheet>
  );
}

export function PerformanceReviewPanel({ onClose, perfReview }: PanelProps & { perfReview: import("@/hooks/use-baby-api").PerformanceReviewReport | undefined }) {
  if (!perfReview) return <DetailSheet open onClose={onClose} title="Performance Review" icon={Award} iconColor="bg-amber-600"><DetailText>Loading...</DetailText></DetailSheet>;

  return (
    <DetailSheet open onClose={onClose} title="Performance Review" icon={Award} iconColor="bg-amber-600">
      <div className="flex items-center justify-between mb-2">
        <DetailRow label="Overall Grade" value={perfReview.overallGrade} accent />
        <DetailRow label="Score" value={`${perfReview.overallScore}/100`} />
      </div>
      <DetailRow label="Compliance" value={`${perfReview.complianceScore}%`} positive={perfReview.complianceScore >= 95} />

      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Period Performance</p>
        {perfReview.periodPerformance?.map((p: any, i: number) => (
          <div key={i} className="flex items-center justify-between py-1.5 border-b border-white/[0.03] last:border-0">
            <span className="text-[11px] text-white/70 font-medium w-24">{p.period}</span>
            <span className="text-[9px] text-white/40">{p.trades} trades</span>
            <span className="text-[9px] text-white/50">{p.winRate}% WR</span>
            <span className={cn("text-[10px] font-bold", p.returnPercent >= 0 ? "text-emerald-400" : "text-red-400")}>
              {p.returnPercent > 0 ? "+" : ""}{p.returnPercent}%
            </span>
          </div>
        ))}
      </DetailCard>

      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Asset Performance</p>
        {perfReview.assetPerformance && Object.entries(perfReview.assetPerformance).map(([asset, data]: [string, any]) => (
          <div key={asset} className="mb-2 pb-2 border-b border-white/[0.03] last:border-0">
            <span className="text-xs text-white font-bold uppercase">{asset}</span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-1">
              <DetailRow label="Trades" value={data.trades} />
              <DetailRow label="Win Rate" value={`${data.winRate}%`} />
              <DetailRow label="Return" value={`${data.returnPercent > 0 ? "+" : ""}${data.returnPercent}%`} positive={data.returnPercent > 0} />
              <DetailRow label="Avg Hold" value={data.avgHoldTime} />
              <DetailRow label="Best" value={`$${data.bestTrade.toLocaleString()}`} positive />
              <DetailRow label="Worst" value={`-$${Math.abs(data.worstTrade).toLocaleString()}`} negative />
            </div>
          </div>
        ))}
      </DetailCard>

      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Risk Metrics</p>
        <DetailRow label="Max Drawdown" value={`${perfReview.riskMetrics.maxDrawdown}%`} />
        <DetailRow label="Avg Drawdown" value={`${perfReview.riskMetrics.avgDrawdown}%`} />
        <DetailRow label="Recovery Time" value={perfReview.riskMetrics.recoveryTime} />
        <DetailRow label="Calmar Ratio" value={perfReview.riskMetrics.calmarRatio.toFixed(2)} positive={perfReview.riskMetrics.calmarRatio > 2} />
        <DetailRow label="Sortino Ratio" value={perfReview.riskMetrics.sortinoRatio.toFixed(2)} positive={perfReview.riskMetrics.sortinoRatio > 2} />
      </DetailCard>

      <DetailCard>
        <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Mind Performance Ranking</p>
        {perfReview.mindPerformanceRanking?.map((m: any, i: number) => (
          <div key={i} className="flex items-center justify-between py-1 border-b border-white/[0.03] last:border-0">
            <span className="text-[11px] text-white/70">{m.name}</span>
            <div className="flex gap-3">
              <span className="text-[9px] text-white/40">{m.accuracy}% acc</span>
              <span className="text-[9px] text-emerald-400/60">{m.contribution}% contrib</span>
            </div>
          </div>
        ))}
      </DetailCard>

      {perfReview.strengthAreas?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Strengths</p>
          {perfReview.strengthAreas.map((s: string, i: number) => (
            <p key={i} className="text-[10px] text-emerald-400/60 py-0.5">+ {s}</p>
          ))}
        </DetailCard>
      )}

      {perfReview.weaknessAreas?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Weaknesses</p>
          {perfReview.weaknessAreas.map((w: string, i: number) => (
            <p key={i} className="text-[10px] text-red-400/60 py-0.5">- {w}</p>
          ))}
        </DetailCard>
      )}

      {perfReview.recommendations?.length > 0 && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Recommendations</p>
          {perfReview.recommendations.map((r: string, i: number) => (
            <p key={i} className="text-[10px] text-amber-400/60 py-0.5">→ {r}</p>
          ))}
        </DetailCard>
      )}
    </DetailSheet>
  );
}

export function LiveNewsPanel({ onClose, liveNews }: PanelProps & { liveNews: import("@/hooks/use-baby-api").LiveNewsFeed | undefined }) {
  if (!liveNews) return <DetailSheet open onClose={onClose} title="Live Market News" icon={ExternalLink} iconColor="bg-teal-600"><DetailText>Loading...</DetailText></DetailSheet>;

  const assetBadge = (asset: string) => {
    switch (asset) {
      case "gold": return "warning";
      case "oil": return "danger";
      case "both": return "default";
      default: return "default";
    }
  };

  return (
    <DetailSheet open onClose={onClose} title="Live Market News" icon={ExternalLink} iconColor="bg-teal-600">
      <DetailRow label="Total Articles" value={liveNews.total} accent />
      <DetailRow label="Source" value={liveNews.source === "finnhub" ? "Finnhub Live" : "Fallback"} positive={liveNews.source === "finnhub"} />

      {liveNews.items?.map((item: LiveNewsItem) => (
        <DetailCard key={item.id}>
          <div className="flex items-center justify-between mb-1">
            <DetailBadge variant={assetBadge(item.relatedAsset)}>{item.relatedAsset.toUpperCase()}</DetailBadge>
            <span className="text-[9px] text-white/25">{timeAgo(item.timestamp)}</span>
          </div>
          <p className="text-[11px] text-white/80 font-medium leading-snug mb-1">{item.headline}</p>
          <p className="text-[9px] text-white/35 leading-relaxed">{item.summary}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-[9px] text-white/20">{item.source}</span>
            {item.url && (item.url.startsWith("https://") || item.url.startsWith("http://")) && <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-[9px] text-primary/60 hover:text-primary/80">Open →</a>}
          </div>
        </DetailCard>
      ))}
    </DetailSheet>
  );
}

export function DatabentoPanel({ onClose, databento, isError, isLoading }: PanelProps & { databento: DatabentoReport | undefined; isError?: boolean; isLoading?: boolean }) {
  if (isError) return <DetailSheet open onClose={onClose} title="Databento Futures" icon={Antenna} iconColor="bg-red-500"><DetailBadge variant="danger">Connection Error</DetailBadge><DetailText>Failed to reach the Databento API. Check your network and API key configuration.</DetailText></DetailSheet>;
  if (isLoading || !databento) return <DetailSheet open onClose={onClose} title="Databento Futures" icon={Antenna} iconColor="bg-orange-500"><DetailText>Fetching CME Globex futures data...</DetailText></DetailSheet>;

  const statusColor = databento.status === "delayed" ? "warning" : databento.status === "error" || databento.status === "unavailable" ? "danger" : "success";

  return (
    <DetailSheet open onClose={onClose} title="Databento Futures" icon={Antenna} iconColor="bg-orange-500">
      <DetailRow label="Status" value={databento.status.toUpperCase()} accent />
      <DetailBadge variant={statusColor}>{databento.apiKeyConfigured ? "API Key Active" : "No API Key"}</DetailBadge>
      <DetailRow label="Data Source" value={databento.dataSource} />
      <p className="text-[9px] text-white/30 mt-1 mb-2">{databento.delayNote}</p>

      {databento.error && (
        <DetailCard>
          <p className="text-[10px] text-red-400">{databento.error}</p>
        </DetailCard>
      )}

      {databento.gold && (
        <DetailCard>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider">Gold Futures (GC)</p>
            <DetailBadge variant="warning">CME</DetailBadge>
          </div>
          <DetailRow label="Close" value={`$${databento.gold.close.toLocaleString()}`} accent />
          <DetailRow label="Open" value={`$${databento.gold.open.toLocaleString()}`} />
          <DetailRow label="High" value={`$${databento.gold.high.toLocaleString()}`} positive />
          <DetailRow label="Low" value={`$${databento.gold.low.toLocaleString()}`} negative />
          <DetailRow label="Volume" value={databento.gold.volume.toLocaleString()} />
          <DetailRow label="Contracts" value={`${databento.allGoldContracts} active`} />
          <p className="text-[9px] text-white/20 mt-1">Timestamp: {timeAgo(databento.gold.timestamp)}</p>
          <p className="text-[9px] text-white/20">{databento.gold.delayedBy}</p>
        </DetailCard>
      )}

      {databento.oil && (
        <DetailCard>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider">Crude Oil Futures (CL)</p>
            <DetailBadge variant="danger">NYMEX</DetailBadge>
          </div>
          <DetailRow label="Close" value={`$${databento.oil.close.toLocaleString()}`} accent />
          <DetailRow label="Open" value={`$${databento.oil.open.toLocaleString()}`} />
          <DetailRow label="High" value={`$${databento.oil.high.toLocaleString()}`} positive />
          <DetailRow label="Low" value={`$${databento.oil.low.toLocaleString()}`} negative />
          <DetailRow label="Volume" value={databento.oil.volume.toLocaleString()} />
          <DetailRow label="Contracts" value={`${databento.allOilContracts} active`} />
          <p className="text-[9px] text-white/20 mt-1">Timestamp: {timeAgo(databento.oil.timestamp)}</p>
          <p className="text-[9px] text-white/20">{databento.oil.delayedBy}</p>
        </DetailCard>
      )}

      {databento.comparison && (
        <DetailCard>
          <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Finnhub vs Databento</p>
          <div className="mb-3">
            <p className="text-[10px] text-amber-400/80 font-bold mb-1">GOLD</p>
            <DetailRow label="Finnhub (ETF proxy)" value={databento.comparison.goldFinnhubProxy ? `$${databento.comparison.goldFinnhubProxy.toLocaleString()}` : "N/A"} />
            <DetailRow label="Databento (CME)" value={databento.comparison.goldDatabento ? `$${databento.comparison.goldDatabento.toLocaleString()}` : "N/A"} />
            {databento.comparison.goldDelta !== null && (
              <DetailRow label="Delta" value={`$${databento.comparison.goldDelta.toLocaleString()}`} negative={databento.comparison.goldDelta < 0} positive={databento.comparison.goldDelta > 0} />
            )}
          </div>
          <div className="mb-2">
            <p className="text-[10px] text-orange-400/80 font-bold mb-1">OIL</p>
            <DetailRow label="Finnhub (ETF proxy)" value={databento.comparison.oilFinnhubProxy ? `$${databento.comparison.oilFinnhubProxy.toLocaleString()}` : "N/A"} />
            <DetailRow label="Databento (CME)" value={databento.comparison.oilDatabento ? `$${databento.comparison.oilDatabento.toLocaleString()}` : "N/A"} />
            {databento.comparison.oilDelta !== null && (
              <DetailRow label="Delta" value={`$${databento.comparison.oilDelta.toLocaleString()}`} negative={databento.comparison.oilDelta < 0} positive={databento.comparison.oilDelta > 0} />
            )}
          </div>
          <p className="text-[9px] text-white/25 italic leading-relaxed">{databento.comparison.note}</p>
        </DetailCard>
      )}
    </DetailSheet>
  );
}
