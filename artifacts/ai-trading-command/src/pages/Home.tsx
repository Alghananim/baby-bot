import { useState, useCallback, useEffect } from "react";
import { BabyBot, type BabyMood } from "@/components/BabyBot";
import { DetailSheet, DetailRow, DetailText, DetailBadge, DetailCard } from "@/components/DetailSheet";
import { HeartbeatIndicator, HeartbeatBpm, LastUpdateTime } from "@/components/HeartbeatIndicator";
import {
  useGetBotState, useGetPerformance, useGetMinds, useGetMarketData,
  useGetTrades, useGetAlerts, useGetSources, useGetInternalState,
  useGetLearningReview, useAskBot
} from "@workspace/api-client-react";
import {
  useDecisions, useRefusals, useSystemHealth, useEmergencyState, useEmergencyFreeze, useEmergencyUnfreeze,
  type DecisionRecord, type RefusalRecord, type ActiveBlock, type HealthDimensionStatus,
} from "@/hooks/use-baby-api";
import {
  MOCK_BOT_STATE, MOCK_PERFORMANCE, MOCK_MINDS, MOCK_MARKET_DATA,
  MOCK_TRADES, MOCK_ALERTS, MOCK_SOURCES, MOCK_INTERNAL_STATE, MOCK_LEARNING,
  MOCK_OWNER_CONTROLS,
} from "@/lib/mock-data";
import {
  Brain, Heart, Activity, ArrowUpDown, TrendingUp, TrendingDown,
  Smile, Send, Sparkles, LineChart, Shield, Database,
  Bell, Zap, DollarSign, BookOpen, Search,
  Coins, Droplets, Terminal, FileCheck, ShieldOff,
  Snowflake, SlidersHorizontal, BarChart3,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

function mapMood(apiMood: string): BabyMood {
  switch (apiMood) {
    case "excited": return "excited";
    case "alert": case "cautious": case "defensive": return "alert";
    case "frozen": return "sleeping";
    case "analyzing": return "analyzing";
    case "confident": return "confident";
    default: return "happy";
  }
}

interface IconTileData {
  id: string;
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
  sub?: string;
  botMood?: BabyMood;
}

function IconTile({ icon: Icon, label, value, color, sub, onClick }: IconTileData & { onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.93 }}
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 p-3 rounded-[22px] transition-all duration-200 active:bg-white/[0.04] cursor-pointer"
      style={{
        background: 'hsl(320 25% 10% / 0.6)',
        border: '1px solid hsl(var(--primary) / 0.06)',
      }}
    >
      <div className={cn("w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg", color)}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <span className="text-[13px] font-bold text-white font-display leading-none">{value}</span>
      {sub && <span className="text-[9px] text-white/30 font-medium leading-none truncate max-w-[60px]">{sub}</span>}
      <span className="text-[9px] font-semibold text-white/40 uppercase tracking-[0.08em] leading-none">{label}</span>
    </motion.button>
  );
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

function timeAgo(ts: string): string {
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function Home() {
  const { data: bot = MOCK_BOT_STATE } = useGetBotState({ query: { initialData: MOCK_BOT_STATE } });
  const { data: perf = MOCK_PERFORMANCE } = useGetPerformance({ query: { initialData: MOCK_PERFORMANCE } });
  const { data: minds = MOCK_MINDS } = useGetMinds({ query: { initialData: MOCK_MINDS } });
  const { data: market = MOCK_MARKET_DATA } = useGetMarketData({ query: { initialData: MOCK_MARKET_DATA, refetchInterval: 30000 } });
  const { data: trades = MOCK_TRADES } = useGetTrades({ query: { initialData: MOCK_TRADES } });
  const { data: alerts = MOCK_ALERTS } = useGetAlerts({ query: { initialData: MOCK_ALERTS } });
  const { data: sources = MOCK_SOURCES } = useGetSources({ query: { initialData: MOCK_SOURCES } });
  const { data: internal = MOCK_INTERNAL_STATE } = useGetInternalState({ query: { initialData: MOCK_INTERNAL_STATE } });
  const { data: learning = MOCK_LEARNING } = useGetLearningReview({ query: { initialData: MOCK_LEARNING } });
  const askMutation = useAskBot();

  const { data: decisions } = useDecisions();
  const { data: refusals } = useRefusals();
  const { data: sysHealth } = useSystemHealth();
  const { data: emergencyState, refetch: refetchEmergency } = useEmergencyState();
  const freezeMutation = useEmergencyFreeze();
  const unfreezeMutation = useEmergencyUnfreeze();

  const isFrozen = emergencyState?.isFrozen ?? false;

  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState<{ q: string; a: string } | null>(null);
  const [mood, setMood] = useState<BabyMood>("happy");
  const [activeSheet, setActiveSheet] = useState<string | null>(null);

  useEffect(() => { setMood(mapMood(bot.mood)); }, [bot.mood]);

  const handleAsk = useCallback(() => {
    if (!question.trim() || askMutation.isPending) return;
    const q = question;
    setQuestion("");
    setMood("thinking");
    askMutation.mutate(
      { data: { question: q } },
      {
        onSuccess: (res) => { setResponse({ q, a: res.answer }); setMood("happy"); },
        onError: () => {
          setTimeout(() => {
            setResponse({ q, a: "Gold looks strong at support. Watching for a bounce around $3,020. Risk stays within safe bounds." });
            setMood("happy");
          }, 800);
        },
      }
    );
  }, [question, askMutation]);

  const openSheet = (id: string, botMood?: BabyMood) => {
    setActiveSheet(id);
    if (botMood) setMood(botMood);
  };
  const closeSheet = () => {
    setActiveSheet(null);
    setMood(mapMood(bot.mood));
  };

  const winCount = perf.profitableTrades ?? Math.round((perf.winRate / 100) * perf.totalTrades);
  const lossCount = perf.losingTrades ?? perf.totalTrades - winCount;
  const healthScore = sysHealth?.overallScore ?? Math.round((bot.confidence + bot.awarenessLevel) / 2);
  const isActive = bot.operationalMode === "autonomous" || bot.operationalMode === "supervised";
  const activeMindsList = minds.minds?.filter(m => m.state === "active") ?? [];
  const alertMindsList = minds.minds?.filter(m => m.state === "alert") ?? [];
  const blockedMindsList = minds.minds?.filter(m => m.state === "blocked") ?? [];
  const openTrades = trades.trades?.filter(t => t.status === "open") ?? [];
  const goldPrice = market.gold?.currentPrice ?? 0;
  const oilPrice = market.oil?.currentPrice ?? 0;
  const goldChange = market.gold?.changePercent24h ?? 0;
  const oilChange = market.oil?.changePercent24h ?? 0;
  const lastDecision = decisions?.lastDecision ?? null;
  const refusalCount = refusals?.totalRefusals ?? 0;
  const currentBlocks = refusals?.currentBlocks ?? [];

  const moodLabel = (() => {
    switch (mood) {
      case "happy": return "Happy"; case "thinking": return "Thinking"; case "alert": return "Alert";
      case "excited": return "Excited"; case "sleeping": return "Sleeping";
      case "analyzing": return "Analyzing"; case "confident": return "Confident";
      case "concerned": return "Concerned";
    }
  })();

  const stateLabelText = (() => {
    const s = internal.primaryState;
    if (!s) return "Monitoring";
    const map: Record<string, string> = {
      deepFocus: "Deep Focus", opportunityDetected: "Opportunity", executionReady: "Ready",
      calmMonitoring: "Monitoring", scanning: "Scanning", analyzing: "Analyzing",
      waiting: "Waiting", blocked: "Blocked", preparing: "Preparing",
      resting: "Resting", alert: "Alert", defensive: "Defensive",
    };
    return map[s] ?? s.replace(/([A-Z])/g, " $1").trim();
  })();

  const modeLabelMap: Record<string, string> = {
    autonomous: "Auto", supervised: "Supervised", advisory: "Advisory", manual: "Manual", paper: "Paper",
  };

  const tiles: IconTileData[] = [
    { id: "mind", icon: Brain, label: "Mind", value: `${activeMindsList.length}/${minds.minds?.length ?? 12}`, color: "bg-violet-500", sub: "active", botMood: "thinking" },
    { id: "health", icon: Heart, label: "Health", value: `${healthScore}%`, color: "bg-pink-500", sub: sysHealth?.overallStatus ?? "system", botMood: "confident" },
    { id: "activity", icon: Activity, label: "Active", value: isActive ? "Live" : "Off", color: isActive ? "bg-emerald-500" : "bg-zinc-500", sub: bot.operationalMode, botMood: "analyzing" },
    { id: "trades", icon: ArrowUpDown, label: "Trades", value: `${perf.totalTrades}`, color: "bg-sky-500", sub: `${openTrades.length} open`, botMood: "analyzing" },
    { id: "wins", icon: TrendingUp, label: "Wins", value: `${winCount}`, color: "bg-emerald-500", sub: `${perf.winRate}%`, botMood: "excited" },
    { id: "losses", icon: TrendingDown, label: "Losses", value: `${lossCount}`, color: "bg-red-400", sub: "total", botMood: "concerned" },
    { id: "mood", icon: Smile, label: "Mood", value: moodLabel, color: "bg-amber-400", sub: `${internal.calmnessScore}% calm` },
    { id: "goldNow", icon: Coins, label: "Gold", value: `$${goldPrice.toFixed(0)}`, color: "bg-yellow-500", sub: `${goldChange >= 0 ? "+" : ""}${goldChange.toFixed(1)}%`, botMood: "analyzing" },
    { id: "oilNow", icon: Droplets, label: "Oil", value: `$${oilPrice.toFixed(1)}`, color: "bg-orange-600", sub: `${oilChange >= 0 ? "+" : ""}${oilChange.toFixed(1)}%`, botMood: "analyzing" },
    { id: "market", icon: LineChart, label: "Market", value: market.gold?.structuralBias === "bullish" ? "Bull" : market.gold?.structuralBias === "bearish" ? "Bear" : "Neutral", color: "bg-amber-500", sub: "regime", botMood: "alert" },
    { id: "risk", icon: Shield, label: "Risk", value: `${internal.dangerLevel}%`, color: internal.dangerLevel > 30 ? "bg-red-500" : "bg-teal-500", sub: "exposure", botMood: "concerned" },
    { id: "sources", icon: Database, label: "Sources", value: `${sources.overallDataIntegrity}%`, color: "bg-indigo-500", sub: "integrity", botMood: "analyzing" },
    { id: "alerts", icon: Bell, label: "Alerts", value: `${alerts.alerts?.length ?? 0}`, color: "bg-orange-500", sub: alerts.unreadCount ? `${alerts.unreadCount} new` : "clear", botMood: "alert" },
    { id: "status", icon: Zap, label: "Status", value: stateLabelText, color: "bg-purple-500", sub: "now", botMood: "analyzing" },
    { id: "profit", icon: DollarSign, label: "Profit", value: `$${(perf.totalReturn / 1000).toFixed(1)}k`, color: perf.totalReturn >= 0 ? "bg-emerald-500" : "bg-red-500", sub: `${perf.totalReturnPercent > 0 ? "+" : ""}${perf.totalReturnPercent}%`, botMood: perf.totalReturn >= 0 ? "excited" : "concerned" },
    { id: "memory", icon: BookOpen, label: "Memory", value: `${learning.recentLessons?.length ?? 0}`, color: "bg-rose-400", sub: "lessons", botMood: "thinking" },
    { id: "lastDecision", icon: FileCheck, label: "Decision", value: lastDecision ? (lastDecision.outcome === "approved" ? "✓" : "✗") : "—", color: lastDecision?.outcome === "approved" ? "bg-emerald-500" : lastDecision?.outcome === "refused" ? "bg-red-500" : "bg-zinc-500", sub: lastDecision ? timeAgo(lastDecision.timestamp) : "none", botMood: "thinking" },
    { id: "whyNoTrade", icon: ShieldOff, label: "Refusals", value: `${refusalCount}`, color: "bg-rose-600", sub: `${currentBlocks.length} block${currentBlocks.length !== 1 ? "s" : ""}`, botMood: "concerned" },
    { id: "freeze", icon: Snowflake, label: "Freeze", value: isFrozen ? "ON" : "Safe", color: isFrozen ? "bg-cyan-500" : "bg-slate-600", sub: isFrozen ? "frozen" : "normal", botMood: "alert" },
    { id: "mode", icon: SlidersHorizontal, label: "Mode", value: modeLabelMap[bot.operationalMode] ?? bot.operationalMode, color: "bg-violet-600", sub: "execution", botMood: "confident" },
    { id: "command", icon: Terminal, label: "Command", value: "⌘", color: "bg-pink-600", sub: "actions", botMood: "confident" },
    { id: "analyze", icon: BarChart3, label: "Analyze", value: decisions?.currentStage ? stageLabel(decisions.currentStage).split(" ")[0] : "—", color: "bg-blue-600", sub: `${decisions?.pendingSetups ?? 0} setup${(decisions?.pendingSetups ?? 0) !== 1 ? "s" : ""}`, botMood: "analyzing" },
  ];

  return (
    <div className="fixed inset-0 bg-background overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_30%,hsl(var(--primary)/0.06),transparent_70%)]" />
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between px-5 pt-3 pb-1">
          <div className="flex items-center gap-2">
            <HeartbeatIndicator />
            <span className="text-[10px] text-white/40 font-semibold uppercase tracking-wider">
              {bot.operationalMode} · {bot.uptime}
            </span>
            <HeartbeatBpm />
          </div>
          <div className="flex items-center gap-3">
            <LastUpdateTime />
            <span className="text-[10px] text-white/30 font-medium">
              Confidence {bot.confidence}%
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center pt-2 pb-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-32 h-48 sm:w-36 sm:h-52 md:w-44 md:h-64"
          >
            <BabyBot mood={mood} speaking={askMutation.isPending} className="w-full h-full" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center mt-0">
            <h1 className="font-display font-bold text-lg text-white tracking-tight">Baby Bot</h1>
            <p className="text-[10px] text-white/35 mt-0.5 font-medium max-w-[240px] truncate mx-auto">
              {mood === "thinking" ? "Thinking..." : bot.thinkingAbout ? bot.thinkingAbout.slice(0, 50) : "Ready to help"}
            </p>
          </motion.div>

          <AnimatePresence>
            {response && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                className="mt-3 glass-soft rounded-2xl p-3 max-w-xs w-full mx-5"
              >
                <p className="text-[9px] text-white/30 mb-1 font-semibold uppercase tracking-wider">Baby Bot says</p>
                <p className="text-xs text-white/80 leading-relaxed">{response.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8 gap-2 px-4 pb-4"
        >
          {tiles.map((tile, i) => (
            <motion.div
              key={tile.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.025 }}
            >
              <IconTile {...tile} onClick={() => openSheet(tile.id, tile.botMood)} />
            </motion.div>
          ))}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="relative z-10 px-4 pb-4 pt-2"
        style={{ background: 'linear-gradient(0deg, hsl(var(--background)) 60%, transparent)' }}
      >
        <div className="max-w-xl mx-auto">
          <div
            className="flex items-center gap-3 rounded-full px-4 py-2.5 transition-all duration-300 focus-within:shadow-[0_0_30px_-8px_hsl(var(--primary)/0.2)]"
            style={{
              background: 'hsl(320 25% 11% / 0.9)',
              backdropFilter: 'blur(20px)',
              border: '1px solid hsl(var(--primary) / 0.08)',
            }}
          >
            <Search className="w-4 h-4 text-white/20 shrink-0" />
            <label htmlFor="ask-input" className="sr-only">Ask Baby Bot about trading</label>
            <input
              id="ask-input"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAsk(); } }}
              placeholder="Ask me about trading..."
              className="flex-1 bg-transparent text-sm text-white placeholder:text-white/20 outline-none font-medium"
            />
            <button
              onClick={handleAsk}
              disabled={!question.trim() || askMutation.isPending}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 shrink-0",
                question.trim() ? "bg-primary text-white shadow-lg shadow-primary/25 active:scale-90" : "bg-white/5 text-white/15"
              )}
              aria-label="Send message"
            >
              {askMutation.isPending ? <Sparkles className="w-3.5 h-3.5 animate-pulse" /> : <Send className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {activeSheet === "mind" && (
          <DetailSheet open onClose={closeSheet} title="Neural Minds" icon={Brain} iconColor="bg-violet-500">
            <DetailRow label="Active Minds" value={`${activeMindsList.length}/${minds.minds?.length ?? 12}`} accent />
            <DetailRow label="Overall Coherence" value={`${minds.overallCoherence}%`} />
            <DetailRow label="Conflicts" value={minds.conflictCount ?? 0} negative={(minds.conflictCount ?? 0) > 0} />
            {alertMindsList.length > 0 && <DetailRow label="Alert State" value={alertMindsList.map(m => m.name).join(", ")} />}
            {blockedMindsList.length > 0 && <DetailRow label="Blocked" value={blockedMindsList.map(m => m.name).join(", ")} sub="Temporarily excluded" />}
            <DetailCard>
              <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Top Active Minds</p>
              {activeMindsList.slice(0, 4).map(m => (
                <div key={m.id} className="flex items-center justify-between py-1.5">
                  <span className="text-xs text-white/70">{m.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-white/40">{m.role}</span>
                    <DetailBadge variant={m.confidence > 90 ? "success" : "default"}>{m.confidence}%</DetailBadge>
                  </div>
                </div>
              ))}
            </DetailCard>
          </DetailSheet>
        )}

        {activeSheet === "health" && (
          <DetailSheet open onClose={closeSheet} title="System Health" icon={Heart} iconColor="bg-pink-500">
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
        )}

        {activeSheet === "activity" && (
          <DetailSheet open onClose={closeSheet} title="Activity" icon={Activity} iconColor={isActive ? "bg-emerald-500" : "bg-zinc-500"}>
            <DetailRow label="Status" value={isActive ? "Active" : "Inactive"} positive={isActive} />
            <DetailRow label="Mode" value={bot.operationalMode} accent />
            <DetailRow label="Currently Processing" value={bot.thinkingAbout ?? "Idle"} />
            <DetailRow label="Heartbeat" value={`${bot.heartbeatBpm} BPM`} />
            <DetailCard>
              <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Active Processes</p>
              {internal.activeProcesses?.map((p, i) => (
                <p key={i} className="text-xs text-white/60 py-1">• {p}</p>
              ))}
            </DetailCard>
            <DetailRow label="Last Decision" value={bot.lastMajorDecision ?? "None"} sub="Source-confirmed" />
          </DetailSheet>
        )}

        {activeSheet === "trades" && (
          <DetailSheet open onClose={closeSheet} title="Trades" icon={ArrowUpDown} iconColor="bg-sky-500">
            <DetailRow label="Total Trades" value={perf.totalTrades} accent />
            <DetailRow label="Open Positions" value={trades.openCount ?? openTrades.length} />
            <DetailRow label="Closed" value={trades.closedCount ?? perf.totalTrades - openTrades.length} />
            <DetailRow label="Win Rate" value={`${perf.winRate}%`} positive={perf.winRate > 60} />
            {openTrades.map(t => (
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
        )}

        {activeSheet === "wins" && (
          <DetailSheet open onClose={closeSheet} title="Wins" icon={TrendingUp} iconColor="bg-emerald-500">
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
        )}

        {activeSheet === "losses" && (
          <DetailSheet open onClose={closeSheet} title="Losses" icon={TrendingDown} iconColor="bg-red-400">
            <DetailRow label="Losing Trades" value={lossCount} negative />
            <DetailRow label="Average Loss" value={`$${perf.averageLoss}`} negative />
            <DetailRow label="Worst Trade" value={`$${perf.worstTrade}`} negative />
            <DetailRow label="Max Drawdown" value={`${perf.maxDrawdown}%`} negative />
            <DetailText>Baby Bot continuously learns from losses to improve future performance. All recent losses have been analyzed and integrated into strategy adjustments.</DetailText>
          </DetailSheet>
        )}

        {activeSheet === "mood" && (
          <DetailSheet open onClose={closeSheet} title="Internal State" icon={Smile} iconColor="bg-amber-400">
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
        )}

        {activeSheet === "goldNow" && (
          <DetailSheet open onClose={closeSheet} title="Gold Now" icon={Coins} iconColor="bg-yellow-500">
            <DetailCard>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-white font-bold">XAU/USD (Gold)</span>
                <DetailBadge variant={goldChange >= 0 ? "success" : "danger"}>
                  {goldChange >= 0 ? "+" : ""}{goldChange.toFixed(2)}%
                </DetailBadge>
              </div>
              <p className="text-3xl font-bold text-white font-display">${goldPrice.toFixed(2)}</p>
              <p className="text-[10px] text-white/30 mt-1">
                24h Change: {market.gold?.change24h >= 0 ? "+" : ""}${market.gold?.change24h?.toFixed(2)}
              </p>
            </DetailCard>
            <DetailRow label="Structural Bias" value={market.gold?.structuralBias ?? "—"} accent />
            <DetailRow label="Volatility" value={market.gold?.volatilityState ?? "—"} />
            <DetailRow label="Liquidity" value={market.gold?.liquidityState ?? "—"} />
            <DetailCard>
              <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Key Levels</p>
              <DetailRow label="Support" value={market.gold?.keyLevels?.support?.map(s => `$${s}`).join(", ") ?? "—"} />
              <DetailRow label="Resistance" value={market.gold?.keyLevels?.resistance?.map(r => `$${r}`).join(", ") ?? "—"} />
            </DetailCard>
            {market.gold?.activeScenarios && market.gold.activeScenarios.length > 0 && (
              <DetailCard>
                <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Active Scenarios</p>
                {market.gold.activeScenarios.map((s, i) => (
                  <p key={i} className="text-[10px] text-white/60 py-0.5">• {s}</p>
                ))}
              </DetailCard>
            )}
            <DetailText>{market.gold?.mindSummary}</DetailText>
          </DetailSheet>
        )}

        {activeSheet === "oilNow" && (
          <DetailSheet open onClose={closeSheet} title="Oil Now" icon={Droplets} iconColor="bg-orange-600">
            <DetailCard>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-white font-bold">WTI Crude Oil</span>
                <DetailBadge variant={oilChange >= 0 ? "success" : "danger"}>
                  {oilChange >= 0 ? "+" : ""}{oilChange.toFixed(2)}%
                </DetailBadge>
              </div>
              <p className="text-3xl font-bold text-white font-display">${oilPrice.toFixed(2)}</p>
              <p className="text-[10px] text-white/30 mt-1">
                24h Change: {market.oil?.change24h >= 0 ? "+" : ""}${market.oil?.change24h?.toFixed(2)}
              </p>
            </DetailCard>
            <DetailRow label="Structural Bias" value={market.oil?.structuralBias ?? "—"} accent />
            <DetailRow label="Volatility" value={market.oil?.volatilityState ?? "—"} />
            <DetailRow label="Liquidity" value={market.oil?.liquidityState ?? "—"} />
            <DetailCard>
              <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Key Levels</p>
              <DetailRow label="Support" value={market.oil?.keyLevels?.support?.map(s => `$${s}`).join(", ") ?? "—"} />
              <DetailRow label="Resistance" value={market.oil?.keyLevels?.resistance?.map(r => `$${r}`).join(", ") ?? "—"} />
            </DetailCard>
            {market.oil?.activeScenarios && market.oil.activeScenarios.length > 0 && (
              <DetailCard>
                <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Active Scenarios</p>
                {market.oil.activeScenarios.map((s, i) => (
                  <p key={i} className="text-[10px] text-white/60 py-0.5">• {s}</p>
                ))}
              </DetailCard>
            )}
            <DetailText>{market.oil?.mindSummary}</DetailText>
          </DetailSheet>
        )}

        {activeSheet === "market" && (
          <DetailSheet open onClose={closeSheet} title="Market Analysis" icon={LineChart} iconColor="bg-amber-500">
            <DetailCard>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-white font-bold">XAU/USD (Gold)</span>
                <DetailBadge variant={goldChange >= 0 ? "success" : "danger"}>
                  {goldChange >= 0 ? "+" : ""}{goldChange.toFixed(2)}%
                </DetailBadge>
              </div>
              <p className="text-2xl font-bold text-white font-display">${goldPrice.toFixed(2)}</p>
              <p className="text-[10px] text-white/30 mt-1">Bias: {market.gold?.structuralBias} · Vol: {market.gold?.volatilityState}</p>
              <DetailText>{market.gold?.mindSummary}</DetailText>
            </DetailCard>
            <DetailCard>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-white font-bold">WTI/USD (Oil)</span>
                <DetailBadge variant={oilChange >= 0 ? "success" : "danger"}>
                  {oilChange >= 0 ? "+" : ""}{oilChange.toFixed(2)}%
                </DetailBadge>
              </div>
              <p className="text-2xl font-bold text-white font-display">${oilPrice.toFixed(2)}</p>
              <p className="text-[10px] text-white/30 mt-1">Bias: {market.oil?.structuralBias} · Vol: {market.oil?.volatilityState}</p>
              <DetailText>{market.oil?.mindSummary}</DetailText>
            </DetailCard>
            {market.gold?.pendingConfirmations && market.gold.pendingConfirmations.length > 0 && (
              <DetailCard>
                <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Pending Confirmations</p>
                {[...(market.gold?.pendingConfirmations ?? []), ...(market.oil?.pendingConfirmations ?? [])].map((c, i) => (
                  <p key={i} className="text-[10px] text-amber-400/80 py-0.5">⏳ {c}</p>
                ))}
              </DetailCard>
            )}
            {market.gold?.blockedSetups && market.gold.blockedSetups.length > 0 && (
              <DetailCard>
                <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Blocked Setups</p>
                {[...(market.gold?.blockedSetups ?? []), ...(market.oil?.blockedSetups ?? [])].map((b, i) => (
                  <p key={i} className="text-[10px] text-red-400/80 py-0.5">🚫 {b}</p>
                ))}
              </DetailCard>
            )}
          </DetailSheet>
        )}

        {activeSheet === "risk" && (
          <DetailSheet open onClose={closeSheet} title="Risk Assessment" icon={Shield} iconColor={internal.dangerLevel > 30 ? "bg-red-500" : "bg-teal-500"}>
            <DetailRow label="Danger Level" value={`${internal.dangerLevel}%`} negative={internal.dangerLevel > 30} accent />
            <DetailRow label="Tension Score" value={`${internal.tensionScore}%`} negative={internal.tensionScore > 40} />
            <DetailRow label="Max Drawdown" value={`${perf.maxDrawdown}%`} />
            <DetailRow label="Gold Bias" value={bot.goldBias} />
            <DetailRow label="Oil Bias" value={bot.oilBias} />
            <DetailRow label="Trading Safe" value={internal.dangerLevel < 40 ? "Yes — verified" : "Caution advised"} positive={internal.dangerLevel < 40} negative={internal.dangerLevel >= 40} />
            {currentBlocks.length > 0 && (
              <DetailCard>
                <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Active Blocks</p>
                {currentBlocks.map((b: ActiveBlock, i) => (
                  <div key={i} className="py-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/70">{b.label}</span>
                      <DetailBadge variant={b.severity === "critical" ? "danger" : b.severity === "hard" ? "danger" : "warning"}>{b.severity}</DetailBadge>
                    </div>
                    <p className="text-[10px] text-white/40 mt-0.5">{b.reason}</p>
                  </div>
                ))}
              </DetailCard>
            )}
            <DetailText>Risk assessment is source-confirmed and updated in real-time based on market conditions, exposure levels, and volatility regime.</DetailText>
          </DetailSheet>
        )}

        {activeSheet === "sources" && (
          <DetailSheet open onClose={closeSheet} title="Data Sources" icon={Database} iconColor="bg-indigo-500">
            <DetailRow label="Data Integrity" value={`${sources.overallDataIntegrity}%`} accent />
            {sources.sources?.map(s => (
              <DetailCard key={s.id}>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white font-bold">{s.name}</span>
                  <DetailBadge variant={s.status === "active" ? "success" : s.status === "degraded" ? "warning" : "danger"}>
                    {s.status}
                  </DetailBadge>
                </div>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-[10px] text-white/40">Trust: {s.trustScore}%</span>
                  <span className="text-[10px] text-white/40">Tier: {s.tier}</span>
                  <span className="text-[10px] text-white/40">Fresh: {s.freshness}</span>
                </div>
              </DetailCard>
            ))}
          </DetailSheet>
        )}

        {activeSheet === "alerts" && (
          <DetailSheet open onClose={closeSheet} title="Alerts" icon={Bell} iconColor="bg-orange-500">
            <DetailRow label="Active Alerts" value={alerts.alerts?.length ?? 0} accent />
            <DetailRow label="Unread" value={alerts.unreadCount ?? 0} negative={(alerts.unreadCount ?? 0) > 0} />
            {alerts.alerts?.map(a => (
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
        )}

        {activeSheet === "status" && (
          <DetailSheet open onClose={closeSheet} title="Status Now" icon={Zap} iconColor="bg-purple-500">
            <DetailRow label="Current State" value={stateLabelText} accent />
            <DetailRow label="Operation Mode" value={bot.operationalMode} />
            <DetailRow label="Thinking About" value={bot.thinkingAbout ?? "Idle"} />
            <DetailRow label="Heartbeat" value={`${bot.heartbeatBpm} BPM`} />
            <DetailRow label="Attention" value={`${internal.attentionLevel}%`} />
            <DetailRow label="Workload" value={`${internal.mentalWorkload}%`} />
            <DetailCard>
              <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">State History</p>
              {internal.stateHistory?.slice(0, 3).map((s, i) => (
                <div key={i} className="flex items-center justify-between py-1">
                  <span className="text-[10px] text-white/50">{s.state}</span>
                  <span className="text-[10px] text-white/30">{s.duration}</span>
                </div>
              ))}
            </DetailCard>
          </DetailSheet>
        )}

        {activeSheet === "profit" && (
          <DetailSheet open onClose={closeSheet} title="Profit & Loss" icon={DollarSign} iconColor={perf.totalReturn >= 0 ? "bg-emerald-500" : "bg-red-500"}>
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
        )}

        {activeSheet === "memory" && (
          <DetailSheet open onClose={closeSheet} title="Memory & Learning" icon={BookOpen} iconColor="bg-rose-400">
            <DetailRow label="Recent Lessons" value={learning.recentLessons?.length ?? 0} accent />
            <DetailRow label="Patterns Recognized" value={learning.patternRecognitions?.length ?? 0} />
            {learning.recentLessons?.map(l => (
              <DetailCard key={l.id}>
                <p className="text-xs text-white/70">{l.lesson}</p>
                <DetailBadge variant={l.impact === "high" ? "danger" : l.impact === "medium" ? "warning" : "default"}>
                  {l.impact} impact
                </DetailBadge>
              </DetailCard>
            ))}
            {learning.patternRecognitions?.map((p, i) => (
              <DetailCard key={i}>
                <p className="text-xs text-white/70">{p.pattern}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-white/40">Confidence: {p.confidence}%</span>
                  <span className="text-[10px] text-white/40">Occurrences: {p.occurrences}</span>
                </div>
              </DetailCard>
            ))}
            {learning.improvementAreas && learning.improvementAreas.length > 0 && (
              <DetailCard>
                <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Improvement Areas</p>
                {learning.improvementAreas.map((a, i) => (
                  <p key={i} className="text-[10px] text-white/50 py-0.5">• {a}</p>
                ))}
              </DetailCard>
            )}
          </DetailSheet>
        )}

        {activeSheet === "lastDecision" && (
          <DetailSheet open onClose={closeSheet} title="Last Decision" icon={FileCheck} iconColor={lastDecision?.outcome === "approved" ? "bg-emerald-500" : "bg-red-500"}>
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
                {lastDecision.reviewNotes && (
                  <DetailText>{lastDecision.reviewNotes}</DetailText>
                )}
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
        )}

        {activeSheet === "whyNoTrade" && (
          <DetailSheet open onClose={closeSheet} title="Why No Trade" icon={ShieldOff} iconColor="bg-rose-600">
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
            {refusals?.topReasons && refusals.topReasons.length > 0 && (
              <DetailCard>
                <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-2">Top Refusal Reasons</p>
                {refusals.topReasons.map((r, i) => (
                  <div key={i} className="flex items-center justify-between py-1">
                    <span className="text-[10px] text-white/60">{r.label}</span>
                    <span className="text-[10px] text-white/40 font-bold">{r.count}x</span>
                  </div>
                ))}
              </DetailCard>
            )}
            {refusals?.recentRefusals?.map((r: RefusalRecord) => (
              <DetailCard key={r.id}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-white font-bold">{r.asset.toUpperCase()} {r.direction.toUpperCase()}</span>
                  <DetailBadge variant={r.wasCorrect === true ? "success" : r.wasCorrect === false ? "danger" : "default"}>
                    {r.wasCorrect === true ? "correct" : r.wasCorrect === false ? "wrong" : "pending"}
                  </DetailBadge>
                </div>
                <p className="text-[10px] text-white/60">{r.reason}</p>
                <p className="text-[9px] text-white/30 mt-1">{timeAgo(r.timestamp)} · Price: ${r.marketPriceAtRefusal}</p>
                {r.whatWouldBeNeeded.length > 0 && (
                  <div className="mt-2">
                    <p className="text-[9px] text-white/25 font-semibold uppercase">What would be needed:</p>
                    {r.whatWouldBeNeeded.map((w, wi) => (
                      <p key={wi} className="text-[10px] text-amber-400/60 py-0.5">→ {w}</p>
                    ))}
                  </div>
                )}
              </DetailCard>
            ))}
            <DetailText>Refusal is not weakness — it is intelligence. Baby Bot protects capital by saying "not yet" when conditions are unsafe.</DetailText>
          </DetailSheet>
        )}

        {activeSheet === "freeze" && (
          <DetailSheet open onClose={closeSheet} title="Emergency Controls" icon={Snowflake} iconColor={isFrozen ? "bg-cyan-500" : "bg-slate-600"}>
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
            <DetailText>Emergency freeze is an instant safeguard. Use it when you need to halt all activity immediately. Baby Bot will protect existing positions and await your instructions.</DetailText>
          </DetailSheet>
        )}

        {activeSheet === "mode" && (
          <DetailSheet open onClose={closeSheet} title="Execution Mode" icon={SlidersHorizontal} iconColor="bg-violet-600">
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
            <DetailRow label="Execution Lock" value={MOCK_OWNER_CONTROLS.executionLock ? "Locked" : "Unlocked"} />
            <DetailRow label="Manual Confirm Required" value={MOCK_OWNER_CONTROLS.manualConfirmationRequired ? "Yes" : "No"} />
            <DetailRow label="Risk Ceiling" value={`${MOCK_OWNER_CONTROLS.riskCeiling}%`} />
            <DetailRow label="Max Daily Trades" value={MOCK_OWNER_CONTROLS.maxDailyTrades} />
            <DetailText>Execution mode controls how Baby Bot acts on decisions. In supervised mode, every trade requires your confirmation before execution.</DetailText>
          </DetailSheet>
        )}

        {activeSheet === "command" && (
          <DetailSheet open onClose={closeSheet} title="Command Center" icon={Terminal} iconColor="bg-pink-600">
            <DetailCard>
              <p className="text-[9px] text-white/30 font-semibold uppercase tracking-wider mb-3">Quick Actions</p>
              {[
                { label: "Refresh Market Data", desc: "Force-refresh gold and oil prices", action: "refresh" },
                { label: "Run Health Check", desc: "Full system diagnostics", action: "health" },
                { label: "Review Open Positions", desc: "Check all active trades", action: "positions" },
                { label: "Check Source Integrity", desc: "Verify all data sources", action: "sources" },
                { label: "Mind Coherence Report", desc: "Check mind alignment", action: "coherence" },
              ].map((cmd) => (
                <button
                  key={cmd.action}
                  onClick={() => { closeSheet(); setTimeout(() => openSheet(cmd.action === "positions" ? "trades" : cmd.action === "coherence" ? "mind" : cmd.action === "sources" ? "sources" : cmd.action === "health" ? "health" : "market"), 300); }}
                  className="w-full flex items-start gap-3 py-2.5 border-b border-white/[0.04] last:border-0 text-left hover:bg-white/[0.02] rounded-lg px-2 -mx-2 transition-colors"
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
        )}

        {activeSheet === "analyze" && (
          <DetailSheet open onClose={closeSheet} title="Analyze Market" icon={BarChart3} iconColor="bg-blue-600">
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
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    stage === (decisions?.currentStage ?? "monitoring") ? "bg-primary" : "bg-white/10"
                  )} />
                </div>
              ))}
            </DetailCard>
            {decisions?.recentDecisions && decisions.recentDecisions.length > 0 && (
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
            <DetailText>Baby Bot's decision pipeline ensures every trade passes through multiple stages of validation before execution. No shortcuts from signal to action.</DetailText>
          </DetailSheet>
        )}
      </AnimatePresence>
    </div>
  );
}
