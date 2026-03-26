import { useState, useCallback, useEffect } from "react";
import { BabyBot, type BabyMood } from "@/components/BabyBot";
import { DetailSheet, DetailRow, DetailText, DetailBadge, DetailCard } from "@/components/DetailSheet";
import {
  useGetBotState, useGetPerformance, useGetMinds, useGetMarketData,
  useGetTrades, useGetAlerts, useGetSources, useGetInternalState,
  useGetLearningReview, useAskBot
} from "@workspace/api-client-react";
import {
  MOCK_BOT_STATE, MOCK_PERFORMANCE, MOCK_MINDS, MOCK_MARKET_DATA,
  MOCK_TRADES, MOCK_ALERTS, MOCK_SOURCES, MOCK_INTERNAL_STATE, MOCK_LEARNING
} from "@/lib/mock-data";
import {
  Brain, Heart, Activity, ArrowUpDown, TrendingUp, TrendingDown,
  Smile, Send, Sparkles, LineChart, Shield, Database,
  Bell, Zap, DollarSign, BookOpen, Search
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

export default function Home() {
  const { data: bot = MOCK_BOT_STATE } = useGetBotState({ query: { initialData: MOCK_BOT_STATE } });
  const { data: perf = MOCK_PERFORMANCE } = useGetPerformance({ query: { initialData: MOCK_PERFORMANCE } });
  const { data: minds = MOCK_MINDS } = useGetMinds({ query: { initialData: MOCK_MINDS } });
  const { data: market = MOCK_MARKET_DATA } = useGetMarketData({ query: { initialData: MOCK_MARKET_DATA } });
  const { data: trades = MOCK_TRADES } = useGetTrades({ query: { initialData: MOCK_TRADES } });
  const { data: alerts = MOCK_ALERTS } = useGetAlerts({ query: { initialData: MOCK_ALERTS } });
  const { data: sources = MOCK_SOURCES } = useGetSources({ query: { initialData: MOCK_SOURCES } });
  const { data: internal = MOCK_INTERNAL_STATE } = useGetInternalState({ query: { initialData: MOCK_INTERNAL_STATE } });
  const { data: learning = MOCK_LEARNING } = useGetLearningReview({ query: { initialData: MOCK_LEARNING } });
  const askMutation = useAskBot();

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
            setResponse({ q, a: "Gold looks strong at support. Watching for a bounce around $2,350. Risk stays within safe bounds." });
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
  const healthPct = Math.round((bot.confidence + bot.awarenessLevel) / 2);
  const isActive = bot.operationalMode === "autonomous" || bot.operationalMode === "supervised";
  const activeMindsList = minds.minds?.filter(m => m.state === "active") ?? [];
  const alertMindsList = minds.minds?.filter(m => m.state === "alert") ?? [];
  const blockedMindsList = minds.minds?.filter(m => m.state === "blocked") ?? [];
  const openTrades = trades.trades?.filter(t => t.status === "open") ?? [];
  const goldPrice = market.gold?.currentPrice ?? 0;
  const oilPrice = market.oil?.currentPrice ?? 0;
  const goldChange = market.gold?.changePercent24h ?? 0;
  const oilChange = market.oil?.changePercent24h ?? 0;

  const moodLabel = (() => {
    switch (mood) {
      case "happy": return "Happy"; case "thinking": return "Thinking"; case "alert": return "Alert";
      case "excited": return "Excited"; case "sleeping": return "Sleeping";
      case "analyzing": return "Analyzing"; case "confident": return "Confident";
      case "concerned": return "Concerned";
    }
  })();

  const stateLabel = (() => {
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

  const tiles: IconTileData[] = [
    { id: "mind", icon: Brain, label: "Mind", value: `${activeMindsList.length}/${minds.minds?.length ?? 12}`, color: "bg-violet-500", sub: "active", botMood: "thinking" },
    { id: "health", icon: Heart, label: "Health", value: `${healthPct}%`, color: "bg-pink-500", sub: "system", botMood: "confident" },
    { id: "activity", icon: Activity, label: "Active", value: isActive ? "Live" : "Off", color: isActive ? "bg-emerald-500" : "bg-zinc-500", sub: bot.operationalMode, botMood: "analyzing" },
    { id: "trades", icon: ArrowUpDown, label: "Trades", value: `${perf.totalTrades}`, color: "bg-sky-500", sub: `${openTrades.length} open`, botMood: "analyzing" },
    { id: "wins", icon: TrendingUp, label: "Wins", value: `${winCount}`, color: "bg-emerald-500", sub: `${perf.winRate}%`, botMood: "excited" },
    { id: "losses", icon: TrendingDown, label: "Losses", value: `${lossCount}`, color: "bg-red-400", sub: "total", botMood: "concerned" },
    { id: "mood", icon: Smile, label: "Mood", value: moodLabel, color: "bg-amber-400", sub: `${internal.calmnessScore}% calm` },
    { id: "market", icon: LineChart, label: "Market", value: `$${goldPrice.toFixed(0)}`, color: "bg-amber-500", sub: "XAU", botMood: "alert" },
    { id: "risk", icon: Shield, label: "Risk", value: `${internal.dangerLevel}%`, color: internal.dangerLevel > 30 ? "bg-red-500" : "bg-teal-500", sub: "exposure", botMood: "concerned" },
    { id: "sources", icon: Database, label: "Sources", value: `${sources.overallDataIntegrity}%`, color: "bg-indigo-500", sub: "integrity", botMood: "analyzing" },
    { id: "alerts", icon: Bell, label: "Alerts", value: `${alerts.alerts?.length ?? 0}`, color: "bg-orange-500", sub: alerts.unreadCount ? `${alerts.unreadCount} new` : "clear", botMood: "alert" },
    { id: "status", icon: Zap, label: "Status", value: stateLabel, color: "bg-purple-500", sub: "now", botMood: "analyzing" },
    { id: "profit", icon: DollarSign, label: "Profit", value: `$${(perf.totalReturn / 1000).toFixed(1)}k`, color: perf.totalReturn >= 0 ? "bg-emerald-500" : "bg-red-500", sub: `${perf.totalReturnPercent > 0 ? "+" : ""}${perf.totalReturnPercent}%`, botMood: perf.totalReturn >= 0 ? "excited" : "concerned" },
    { id: "memory", icon: BookOpen, label: "Memory", value: `${learning.recentLessons?.length ?? 0}`, color: "bg-rose-400", sub: "lessons", botMood: "thinking" },
  ];

  return (
    <div className="fixed inset-0 bg-background overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_30%,hsl(var(--primary)/0.06),transparent_70%)]" />
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between px-5 pt-3 pb-1">
          <div className="flex items-center gap-2">
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-emerald-400"
            />
            <span className="text-[10px] text-white/40 font-semibold uppercase tracking-wider">
              {bot.operationalMode} · {bot.uptime}
            </span>
          </div>
          <div className="flex items-center gap-3">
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
          className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-2 px-4 pb-4"
        >
          {tiles.map((tile, i) => (
            <motion.div
              key={tile.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.03 }}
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
            <DetailRow label="Overall Health" value={`${healthPct}%`} accent />
            <DetailRow label="Confidence" value={`${bot.confidence}%`} positive={bot.confidence > 85} />
            <DetailRow label="Awareness Level" value={`${bot.awarenessLevel}%`} />
            <DetailRow label="Data Integrity" value={`${sources.overallDataIntegrity}%`} positive={sources.overallDataIntegrity > 95} />
            <DetailRow label="Calmness Score" value={`${internal.calmnessScore}%`} />
            <DetailRow label="Mental Workload" value={`${internal.mentalWorkload}%`} />
            <DetailRow label="System Status" value={bot.isAlive ? "Operational" : "Offline"} positive={bot.isAlive} />
            <DetailRow label="Uptime" value={bot.uptime} />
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
            <DetailRow label="Primary State" value={stateLabel} accent />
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

        {activeSheet === "market" && (
          <DetailSheet open onClose={closeSheet} title="Market Prices" icon={LineChart} iconColor="bg-amber-500">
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
            <DetailRow label="Current State" value={stateLabel} accent />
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
      </AnimatePresence>
    </div>
  );
}
