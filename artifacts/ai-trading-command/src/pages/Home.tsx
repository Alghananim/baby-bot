import { useState, useEffect, useCallback } from "react";
import { Layout } from "@/components/layout/Layout";
import { AriaAvatar } from "@/components/AriaAvatar";
import { useGetBotState, useGetMarketData, useAskBot } from "@workspace/api-client-react";
import { MOCK_BOT_STATE, MOCK_MARKET_DATA } from "@/lib/mock-data";
import {
  Activity, Zap, ShieldAlert, Send, BrainCircuit,
  HeartPulse, ArrowUpRight, ArrowDownRight, Eye, Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { Link } from "wouter";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

function HeartbeatLine() {
  return (
    <svg viewBox="0 0 120 24" className="w-20 h-5 text-primary" fill="none" strokeWidth="1.5" stroke="currentColor">
      <motion.path
        d="M0 12 L20 12 L28 4 L36 20 L44 8 L52 16 L60 12 L120 12"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0.3 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.5 }}
      />
    </svg>
  );
}

function MoodIndicator({ mood, confidence }: { mood: string; confidence: number }) {
  const moodEmoji: Record<string, string> = {
    calm: "Calm",
    focused: "Deep Focus",
    alert: "Alert",
    cautious: "Cautious",
    defensive: "Defensive",
    excited: "Excited",
    frozen: "Frozen",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="glass-panel-elevated px-5 py-2.5 rounded-full flex items-center gap-3"
    >
      <div className="w-2 h-2 rounded-full bg-primary relative">
        <div className="absolute inset-0 rounded-full bg-primary animate-ping opacity-30" />
      </div>
      <span className="text-sm font-display font-semibold text-white">
        {moodEmoji[mood] || mood}
      </span>
      <div className="w-px h-4 bg-white/10" />
      <span className="text-xs font-mono text-primary">{confidence}%</span>
    </motion.div>
  );
}

export default function Home() {
  const { data: botState = MOCK_BOT_STATE } = useGetBotState({ query: { initialData: MOCK_BOT_STATE } });
  const { data: marketData = MOCK_MARKET_DATA } = useGetMarketData({ query: { initialData: MOCK_MARKET_DATA } });
  const askMutation = useAskBot();

  const [question, setQuestion] = useState("");
  const [responses, setResponses] = useState<Array<{ q: string; a: string }>>([]);
  const [typedText, setTypedText] = useState("");
  const thinkingText = botState.thinkingAbout || "";

  useEffect(() => {
    let i = 0;
    setTypedText("");
    const interval = setInterval(() => {
      if (i < thinkingText.length) {
        setTypedText(thinkingText.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 25);
    return () => clearInterval(interval);
  }, [thinkingText]);

  const handleAsk = useCallback(() => {
    if (!question.trim() || askMutation.isPending) return;
    const q = question;
    setQuestion("");

    askMutation.mutate(
      { data: { question: q } },
      {
        onSuccess: (res) => {
          setResponses((prev) => [{ q, a: res.answer }, ...prev].slice(0, 3));
        },
        onError: () => {
          setTimeout(() => {
            setResponses((prev) =>
              [
                {
                  q,
                  a: "I am actively monitoring the structural bias in Gold. Liquidity pools suggest a pending markup phase. Ensure risk parameters remain within the 5% ceiling.",
                },
                ...prev,
              ].slice(0, 3)
            );
          }, 800);
        },
      }
    );
  }, [question, askMutation]);

  return (
    <Layout>
      <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
        <motion.div variants={fadeUp} className="flex flex-col items-center text-center pt-4 md:pt-6 pb-2">
          <div className="relative">
            <AriaAvatar mood={botState.mood} size="hero" speaking={askMutation.isPending} />
          </div>

          <div className="mt-2">
            <MoodIndicator mood={botState.mood} confidence={botState.confidence} />
          </div>

          <motion.div
            variants={fadeUp}
            className="mt-6 max-w-lg mx-auto"
          >
            <div className="glass-panel rounded-2xl p-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/[0.03] to-transparent pointer-events-none" />
              <div className="flex items-center gap-2 mb-2 relative z-10">
                <BrainCircuit className="w-3.5 h-3.5 text-primary" />
                <span className="label-micro text-primary/80">Currently Processing</span>
                <div className="flex-1" />
                <span className="text-[10px] font-mono text-white/30">{botState.awarenessLevel}% attention</span>
              </div>
              <p className="text-sm text-white/80 leading-relaxed font-medium relative z-10 min-h-[20px]">
                {typedText}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                  className="text-primary ml-0.5"
                >|</motion.span>
              </p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div variants={fadeUp} className="max-w-2xl mx-auto w-full">
          <div className="glass-panel-elevated rounded-2xl overflow-hidden transition-all duration-300 focus-within:shadow-[0_0_60px_-15px_hsl(var(--primary)/0.2)] shimmer-border">
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleAsk();
                }
              }}
              placeholder="Ask ARIA anything about the markets..."
              className="w-full bg-transparent p-5 pb-3 text-sm text-white placeholder:text-white/20 resize-none outline-none h-[100px] relative z-10"
            />
            <div className="px-5 pb-4 flex justify-between items-center relative z-10">
              <span className="text-[10px] text-white/25 font-mono tracking-wider">ENTER to send</span>
              <button
                onClick={handleAsk}
                disabled={!question.trim() || askMutation.isPending}
                className={cn(
                  "flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-300",
                  "disabled:opacity-30 disabled:cursor-not-allowed",
                  question.trim()
                    ? "bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98]"
                    : "bg-white/5 text-white/30"
                )}
              >
                {askMutation.isPending ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-pulse" />
                    Thinking...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Ask
                  </>
                )}
              </button>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {responses.map((r, i) => (
              <motion.div
                key={`${r.q}-${i}`}
                initial={{ opacity: 0, y: 12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 glass-panel rounded-2xl p-5 relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-transparent" />
                <p className="text-[11px] text-white/35 mb-2 font-medium">{r.q}</p>
                <p className="text-sm text-white/85 leading-relaxed">{r.a}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <motion.div variants={fadeUp}>
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
                Command Center
              </h2>
              <div className="flex items-center gap-3 mt-1.5">
                <div className="flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5 text-primary" />
                  <HeartbeatLine />
                </div>
                <span className="text-xs text-muted-foreground font-mono">
                  {botState.heartbeatBpm} BPM
                </span>
                <div className="w-px h-3 bg-white/10" />
                <span className="text-xs text-muted-foreground font-mono">{botState.uptime}</span>
              </div>
            </div>
            <div className="glass-panel px-4 py-2.5 rounded-xl flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="label-micro">Mode</span>
                <span className="text-sm font-display font-bold text-white capitalize mt-0.5">
                  {botState.operationalMode}
                </span>
              </div>
              <div className={cn(
                "w-2.5 h-2.5 rounded-full relative",
                botState.operationalMode === "autonomous" ? "bg-success" : "bg-warning"
              )}>
                <div className={cn(
                  "absolute inset-0 rounded-full animate-ping opacity-40",
                  botState.operationalMode === "autonomous" ? "bg-success" : "bg-warning"
                )} />
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              asset: "XAU/USD",
              label: "Spot Gold",
              data: marketData.gold,
              gradient: "from-amber-500/8 via-yellow-500/4 to-transparent",
              accentColor: "amber",
            },
            {
              asset: "WTI/USD",
              label: "Crude Oil",
              data: marketData.oil,
              gradient: "from-sky-500/8 via-blue-500/4 to-transparent",
              accentColor: "sky",
            },
          ].map((market) => (
            <div
              key={market.asset}
              className="glass-panel-interactive p-5 md:p-6 rounded-2xl group relative overflow-hidden"
            >
              <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500", market.gradient)} />

              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-base font-display font-bold text-white">{market.asset}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{market.label}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl md:text-2xl font-mono font-bold text-white tracking-tight">
                      {formatCurrency(market.data.currentPrice)}
                    </p>
                    <div className={cn(
                      "flex items-center justify-end gap-1 mt-0.5",
                      market.data.change24h >= 0 ? "text-success" : "text-destructive"
                    )}>
                      {market.data.change24h >= 0 ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      )}
                      <span className="text-xs font-mono font-semibold">
                        {market.data.change24h >= 0 ? "+" : ""}
                        {market.data.change24h.toFixed(2)} ({formatPercent(market.data.changePercent24h)})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-white/[0.04]">
                  <div className="flex items-center gap-1.5">
                    <span className="label-micro">Bias</span>
                    <span className={cn(
                      "text-[11px] font-bold px-2 py-0.5 rounded-md capitalize",
                      market.data.structuralBias === "bullish"
                        ? "bg-success/10 text-success border border-success/15"
                        : market.data.structuralBias === "bearish"
                        ? "bg-destructive/10 text-destructive border border-destructive/15"
                        : "bg-white/5 text-white/60 border border-white/5"
                    )}>
                      {market.data.structuralBias}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="label-micro">Vol</span>
                    <span className="text-[11px] text-white/50 capitalize">{market.data.volatilityState}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        <motion.div variants={fadeUp} className="grid grid-cols-3 gap-3 md:gap-4">
          {[
            {
              icon: Activity,
              value: `${botState.activeMindCount}/12`,
              label: "Active Minds",
              color: "primary" as const,
              href: "/minds",
            },
            {
              icon: Zap,
              value: `${botState.openTradeCount}`,
              label: "Open Positions",
              color: "warning" as const,
              href: "/trades",
            },
            {
              icon: ShieldAlert,
              value: `${botState.activeAlertCount}`,
              label: "Active Alerts",
              color: "destructive" as const,
              href: "/alerts",
            },
          ].map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="glass-panel-interactive p-4 md:p-5 rounded-2xl flex flex-col gap-2 group"
            >
              <stat.icon className={cn("w-4 h-4", `text-${stat.color}`)} />
              <span className="text-xl md:text-2xl stat-value text-white group-hover:text-primary transition-colors">
                {stat.value}
              </span>
              <span className="label-micro leading-tight">{stat.label}</span>
            </Link>
          ))}
        </motion.div>

        <motion.div variants={fadeUp}>
          <div className="glass-panel p-5 md:p-6 rounded-2xl relative overflow-hidden group">
            <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-full bg-gradient-to-b from-primary via-secondary to-primary/30" />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="pl-4 relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <Eye className="w-3.5 h-3.5 text-primary/60" />
                <span className="label-micro">Last Major Decision</span>
              </div>
              <p className="text-base md:text-lg text-white/90 font-medium leading-relaxed">
                &ldquo;{botState.lastMajorDecision}&rdquo;
              </p>
              <div className="flex items-center gap-2 mt-3">
                <span className="text-[10px] text-muted-foreground font-mono">
                  {new Date(botState.lastMajorDecisionTime!).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeUp}>
          <div className="glass-panel p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-3.5 h-3.5 text-primary/60" />
              <span className="label-micro">Emotional Presence</span>
            </div>
            <p className="text-sm text-white/70 leading-relaxed italic">
              &ldquo;{botState.emotionalPresence}&rdquo;
            </p>
          </div>
        </motion.div>
      </motion.div>
    </Layout>
  );
}
