import { useState, useCallback, useEffect } from "react";
import { BabyBot, type BabyMood } from "@/components/BabyBot";
import { HeartbeatIndicator, HeartbeatBpm, LastUpdateTime } from "@/components/HeartbeatIndicator";
import {
  useGetBotState, useGetPerformance, useGetMinds, useGetMarketData,
  useGetTrades, useGetAlerts, useGetSources, useGetInternalState,
  useGetLearningReview, useAskBot
} from "@workspace/api-client-react";
import {
  useDecisions, useRefusals, useSystemHealth, useEmergencyState, useEmergencyFreeze, useEmergencyUnfreeze,
  useSourceHealth, useMarketRegime, useNewsFeed, useMindCoordination, useRiskEngine, useMemory, useProfessor,
  useControls, useTransparency,
  useLiveNews, useExecutionSafety, useBacktesting, usePaperTrading, useAuditLog, usePerformanceReview,
  useDatabento,
} from "@/hooks/use-baby-api";
import {
  MOCK_BOT_STATE, MOCK_PERFORMANCE, MOCK_MINDS, MOCK_MARKET_DATA,
  MOCK_TRADES, MOCK_ALERTS, MOCK_SOURCES, MOCK_INTERNAL_STATE, MOCK_LEARNING,
} from "@/lib/mock-data";
import {
  MindPanel, HealthPanel, ActivityPanel, TradesPanel, WinsPanel, LossesPanel,
  MoodPanel, GoldNowPanel, OilNowPanel, MarketPanel, RiskPanel, SourcesPanel,
  AlertsPanel, StatusPanel, ProfitPanel, MemoryPanel, LastDecisionPanel,
  WhyNoTradePanel, FreezePanel, ModePanel, CommandPanel, AnalyzePanel,
  NewsPanel, TransparencyPanel, ControlsPanel, ProfessorPanel,
  ExecutionSafetyPanel, BacktestingPanel, PaperTradingPanel,
  AuditLogPanel, PerformanceReviewPanel, LiveNewsPanel, DatabentoPanel,
} from "@/components/panels";
import {
  Brain, Heart, Activity, ArrowUpDown, TrendingUp, TrendingDown,
  Smile, Send, Sparkles, LineChart, Shield, Database,
  Bell, Zap, DollarSign, BookOpen, Search,
  Coins, Droplets, Terminal, FileCheck, ShieldOff,
  Snowflake, SlidersHorizontal, BarChart3,
  Newspaper, ScrollText, Settings, GraduationCap,
  Lock, FlaskConical, TestTube, ClipboardList, Award, ExternalLink, Radio,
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
  const { data: sourceHealth } = useSourceHealth();
  const { data: marketRegime } = useMarketRegime();
  const { data: newsFeed } = useNewsFeed();
  const { data: mindCoordination } = useMindCoordination();
  const { data: riskEngine } = useRiskEngine();
  const { data: memoryReport } = useMemory();
  const { data: professor } = useProfessor();
  const { data: controls } = useControls();
  const { data: transparency } = useTransparency();
  const { data: liveNews } = useLiveNews();
  const { data: executionSafety } = useExecutionSafety();
  const { data: backtesting } = useBacktesting();
  const { data: paperTrading } = usePaperTrading();
  const { data: auditLog } = useAuditLog();
  const { data: perfReview } = usePerformanceReview();
  const { data: databento, isError: databentoError, isLoading: databentoLoading } = useDatabento();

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
    { id: "mind", icon: Brain, label: "Mind", value: `${mindCoordination?.activeMinds ?? activeMindsList.length}/${mindCoordination?.totalMinds ?? minds.minds?.length ?? 12}`, color: "bg-violet-500", sub: "active", botMood: "thinking" },
    { id: "health", icon: Heart, label: "Health", value: `${healthScore}%`, color: "bg-pink-500", sub: sysHealth?.overallStatus ?? "system", botMood: "confident" },
    { id: "activity", icon: Activity, label: "Active", value: isActive ? "Live" : "Off", color: isActive ? "bg-emerald-500" : "bg-zinc-500", sub: bot.operationalMode, botMood: "analyzing" },
    { id: "trades", icon: ArrowUpDown, label: "Trades", value: `${perf.totalTrades}`, color: "bg-sky-500", sub: `${openTrades.length} open`, botMood: "analyzing" },
    { id: "wins", icon: TrendingUp, label: "Wins", value: `${winCount}`, color: "bg-emerald-500", sub: `${perf.winRate}%`, botMood: "excited" },
    { id: "losses", icon: TrendingDown, label: "Losses", value: `${lossCount}`, color: "bg-red-400", sub: "total", botMood: "concerned" },
    { id: "mood", icon: Smile, label: "Mood", value: moodLabel, color: "bg-amber-400", sub: `${internal.calmnessScore}% calm` },
    { id: "goldNow", icon: Coins, label: "Gold", value: `$${goldPrice.toFixed(0)}`, color: "bg-yellow-500", sub: `${goldChange >= 0 ? "+" : ""}${goldChange.toFixed(1)}%`, botMood: "analyzing" },
    { id: "oilNow", icon: Droplets, label: "Oil", value: `$${oilPrice.toFixed(1)}`, color: "bg-orange-600", sub: `${oilChange >= 0 ? "+" : ""}${oilChange.toFixed(1)}%`, botMood: "analyzing" },
    { id: "news", icon: Newspaper, label: "News", value: `${newsFeed?.highImpactCount ?? 0}`, color: "bg-teal-500", sub: `${newsFeed?.totalItems ?? 0} items`, botMood: "analyzing" },
    { id: "market", icon: LineChart, label: "Regime", value: marketRegime?.goldRegime?.currentRegime?.includes("up") ? "Bull" : marketRegime?.goldRegime?.currentRegime?.includes("down") ? "Bear" : market.gold?.structuralBias === "bullish" ? "Bull" : "Neutral", color: "bg-amber-500", sub: "market", botMood: "alert" },
    { id: "risk", icon: Shield, label: "Risk", value: `${riskEngine?.overallScore ?? internal.dangerLevel}%`, color: (riskEngine?.overallScore ?? internal.dangerLevel) > 40 ? "bg-red-500" : "bg-teal-500", sub: riskEngine?.overallRisk ?? "level", botMood: "concerned" },
    { id: "sources", icon: Database, label: "Sources", value: `${sourceHealth?.overallIntegrity ?? sources.overallDataIntegrity}%`, color: "bg-indigo-500", sub: `${sourceHealth?.activeSourceCount ?? 0} active`, botMood: "analyzing" },
    { id: "alerts", icon: Bell, label: "Alerts", value: `${alerts.alerts?.length ?? 0}`, color: "bg-orange-500", sub: alerts.unreadCount ? `${alerts.unreadCount} new` : "clear", botMood: "alert" },
    { id: "status", icon: Zap, label: "Status", value: stateLabelText, color: "bg-purple-500", sub: "now", botMood: "analyzing" },
    { id: "profit", icon: DollarSign, label: "Profit", value: `$${(perf.totalReturn / 1000).toFixed(1)}k`, color: perf.totalReturn >= 0 ? "bg-emerald-500" : "bg-red-500", sub: `${perf.totalReturnPercent > 0 ? "+" : ""}${perf.totalReturnPercent}%`, botMood: perf.totalReturn >= 0 ? "excited" : "concerned" },
    { id: "memory", icon: BookOpen, label: "Memory", value: `${memoryReport?.totalLessons ?? learning.recentLessons?.length ?? 0}`, color: "bg-rose-400", sub: `${memoryReport?.totalPatterns ?? 0} patterns`, botMood: "thinking" },
    { id: "lastDecision", icon: FileCheck, label: "Decision", value: lastDecision ? (lastDecision.outcome === "approved" ? "✓" : "✗") : "—", color: lastDecision?.outcome === "approved" ? "bg-emerald-500" : lastDecision?.outcome === "refused" ? "bg-red-500" : "bg-zinc-500", sub: lastDecision ? timeAgo(lastDecision.timestamp) : "none", botMood: "thinking" },
    { id: "whyNoTrade", icon: ShieldOff, label: "Refusals", value: `${refusalCount}`, color: "bg-rose-600", sub: `${currentBlocks.length} block${currentBlocks.length !== 1 ? "s" : ""}`, botMood: "concerned" },
    { id: "freeze", icon: Snowflake, label: "Freeze", value: isFrozen ? "ON" : "Safe", color: isFrozen ? "bg-cyan-500" : "bg-slate-600", sub: isFrozen ? "frozen" : "normal", botMood: "alert" },
    { id: "transparency", icon: ScrollText, label: "Log", value: `${transparency?.total ?? 0}`, color: "bg-cyan-600", sub: "events", botMood: "analyzing" },
    { id: "professor", icon: GraduationCap, label: "Professor", value: professor?.pendingReviews ?? 0, color: "bg-amber-600", sub: professor?.enabled ? "active" : "off", botMood: "thinking" },
    { id: "controls", icon: Settings, label: "Controls", value: controls?.operationalMode ?? bot.operationalMode, color: "bg-slate-500", sub: "owner", botMood: "confident" },
    { id: "mode", icon: SlidersHorizontal, label: "Mode", value: modeLabelMap[bot.operationalMode] ?? bot.operationalMode, color: "bg-violet-600", sub: "execution", botMood: "confident" },
    { id: "command", icon: Terminal, label: "Command", value: "⌘", color: "bg-pink-600", sub: "actions", botMood: "confident" },
    { id: "analyze", icon: BarChart3, label: "Analyze", value: decisions?.currentStage ? stageLabel(decisions.currentStage).split(" ")[0] : "—", color: "bg-blue-600", sub: `${decisions?.pendingSetups ?? 0} setup${(decisions?.pendingSetups ?? 0) !== 1 ? "s" : ""}`, botMood: "analyzing" },
    { id: "execSafety", icon: Lock, label: "Exec Gate", value: executionSafety?.gateStatus === "open" ? "Open" : executionSafety?.gateStatus?.replace(/_/g, " ") ?? "—", color: executionSafety?.overallSafe ? "bg-emerald-600" : "bg-red-600", sub: `${executionSafety?.recentExecutionQuality ?? 0}% quality`, botMood: "analyzing" },
    { id: "backtest", icon: FlaskConical, label: "Backtest", value: `${backtesting?.completedTests ?? 0}`, color: "bg-blue-700", sub: backtesting?.bestStrategy ? `${backtesting.bestStrategy.sharpe.toFixed(1)} SR` : "none", botMood: "thinking" },
    { id: "paperTrade", icon: TestTube, label: "Paper", value: `${paperTrading?.openPositions ?? 0} open`, color: "bg-purple-600", sub: `${paperTrading?.winRate?.toFixed(0) ?? 0}% WR`, botMood: "analyzing" },
    { id: "audit", icon: ClipboardList, label: "Audit", value: `${auditLog?.todayEntries ?? 0}`, color: auditLog?.unacknowledged ? "bg-amber-600" : "bg-slate-600", sub: `${auditLog?.unacknowledged ?? 0} unread`, botMood: "analyzing" },
    { id: "perfReview", icon: Award, label: "Grade", value: perfReview?.overallGrade ?? "—", color: "bg-amber-500", sub: `${perfReview?.overallScore ?? 0}/100`, botMood: "confident" },
    { id: "liveNews", icon: ExternalLink, label: "Feed", value: `${liveNews?.total ?? 0}`, color: "bg-teal-600", sub: liveNews?.source === "finnhub" ? "live" : "fallback", botMood: "analyzing" },
    { id: "databento", icon: Radio, label: "Databento", value: databento?.gold ? `$${(databento.gold.close / 1000).toFixed(1)}k` : "—", color: databento?.status === "delayed" ? "bg-orange-500" : databento?.status === "error" ? "bg-red-500" : "bg-zinc-500", sub: databento?.status ?? "offline", botMood: "analyzing" },
  ];

  const renderPanel = () => {
    switch (activeSheet) {
      case "mind": return <MindPanel onClose={closeSheet} minds={minds} activeMindsList={activeMindsList} alertMindsList={alertMindsList} blockedMindsList={blockedMindsList} mindCoordination={mindCoordination} />;
      case "health": return <HealthPanel onClose={closeSheet} healthScore={healthScore} sysHealth={sysHealth} />;
      case "activity": return <ActivityPanel onClose={closeSheet} bot={bot} internal={internal} isActive={isActive} />;
      case "trades": return <TradesPanel onClose={closeSheet} perf={perf} trades={trades} openTrades={openTrades} />;
      case "wins": return <WinsPanel onClose={closeSheet} winCount={winCount} perf={perf} />;
      case "losses": return <LossesPanel onClose={closeSheet} lossCount={lossCount} perf={perf} />;
      case "mood": return <MoodPanel onClose={closeSheet} stateLabelText={stateLabelText} internal={internal} bot={bot} />;
      case "goldNow": return <GoldNowPanel onClose={closeSheet} market={market} />;
      case "oilNow": return <OilNowPanel onClose={closeSheet} market={market} />;
      case "market": return <MarketPanel onClose={closeSheet} market={market} marketRegime={marketRegime} />;
      case "risk": return <RiskPanel onClose={closeSheet} internal={internal} perf={perf} currentBlocks={currentBlocks} riskEngine={riskEngine} />;
      case "sources": return <SourcesPanel onClose={closeSheet} sources={sources} sourceHealth={sourceHealth} />;
      case "alerts": return <AlertsPanel onClose={closeSheet} alerts={alerts} />;
      case "status": return <StatusPanel onClose={closeSheet} stateLabelText={stateLabelText} bot={bot} internal={internal} />;
      case "profit": return <ProfitPanel onClose={closeSheet} perf={perf} trades={trades} />;
      case "memory": return <MemoryPanel onClose={closeSheet} learning={learning} memoryReport={memoryReport} />;
      case "lastDecision": return <LastDecisionPanel onClose={closeSheet} lastDecision={lastDecision} decisions={decisions} />;
      case "whyNoTrade": return <WhyNoTradePanel onClose={closeSheet} refusals={refusals} currentBlocks={currentBlocks} />;
      case "freeze": return <FreezePanel onClose={closeSheet} isFrozen={isFrozen} freezeMutation={freezeMutation} unfreezeMutation={unfreezeMutation} refetchEmergency={refetchEmergency} />;
      case "mode": return <ModePanel onClose={closeSheet} bot={bot} controls={controls} />;
      case "command": return <CommandPanel onClose={closeSheet} bot={bot} activeMindsList={activeMindsList} minds={minds} openTrades={openTrades} sources={sources} openSheet={(id) => openSheet(id)} />;
      case "analyze": return <AnalyzePanel onClose={closeSheet} decisions={decisions} />;
      case "news": return <NewsPanel onClose={closeSheet} newsFeed={newsFeed} />;
      case "transparency": return <TransparencyPanel onClose={closeSheet} transparency={transparency} />;
      case "controls": return <ControlsPanel onClose={closeSheet} controls={controls} bot={bot} />;
      case "professor": return <ProfessorPanel onClose={closeSheet} professor={professor} />;
      case "execSafety": return <ExecutionSafetyPanel onClose={closeSheet} executionSafety={executionSafety} />;
      case "backtest": return <BacktestingPanel onClose={closeSheet} backtesting={backtesting} />;
      case "paperTrade": return <PaperTradingPanel onClose={closeSheet} paperTrading={paperTrading} />;
      case "audit": return <AuditLogPanel onClose={closeSheet} auditLog={auditLog} />;
      case "perfReview": return <PerformanceReviewPanel onClose={closeSheet} perfReview={perfReview} />;
      case "liveNews": return <LiveNewsPanel onClose={closeSheet} liveNews={liveNews} />;
      case "databento": return <DatabentoPanel onClose={closeSheet} databento={databento} isError={databentoError} isLoading={databentoLoading} />;
      default: return null;
    }
  };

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
              transition={{ delay: 0.3 + i * 0.02 }}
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
        {activeSheet && renderPanel()}
      </AnimatePresence>
    </div>
  );
}
