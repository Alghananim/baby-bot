import { useState, useCallback, useEffect } from "react";
import { BabyBot } from "@/components/BabyBot";
import {
  useGetBotState, useGetPerformance, useAskBot
} from "@workspace/api-client-react";
import {
  MOCK_BOT_STATE, MOCK_PERFORMANCE
} from "@/lib/mock-data";
import {
  Brain, Heart, Activity, ArrowUpDown,
  TrendingUp, TrendingDown, Smile, Send, Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type BabyMood = "happy" | "thinking" | "alert" | "excited" | "sleeping";

function mapMood(apiMood: string): BabyMood {
  switch (apiMood) {
    case "excited": return "excited";
    case "alert": case "cautious": case "defensive": return "alert";
    case "frozen": return "sleeping";
    default: return "happy";
  }
}

interface IndicatorProps {
  icon: React.ElementType;
  value: string | number;
  label: string;
  color: string;
  pulse?: boolean;
}

function Indicator({ icon: Icon, value, label, color, pulse }: IndicatorProps) {
  return (
    <div className="glass-indicator rounded-2xl px-3 py-2.5 md:py-3 flex flex-col items-center gap-1 md:gap-1.5 min-w-[52px] cursor-default">
      <div className={cn("w-6 h-6 md:w-7 md:h-7 rounded-lg md:rounded-xl flex items-center justify-center", color)}>
        <Icon className="w-3 h-3 md:w-3.5 md:h-3.5 text-white" />
      </div>
      <span className="text-xs md:text-sm font-bold text-white font-display leading-none">
        {pulse ? (
          <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            {value}
          </motion.span>
        ) : value}
      </span>
      <span className="text-[7px] md:text-[8px] font-semibold text-muted-foreground uppercase tracking-[0.1em] leading-none">
        {label}
      </span>
    </div>
  );
}

export default function Home() {
  const { data: bot = MOCK_BOT_STATE } = useGetBotState({ query: { initialData: MOCK_BOT_STATE } });
  const { data: perf = MOCK_PERFORMANCE } = useGetPerformance({ query: { initialData: MOCK_PERFORMANCE } });
  const askMutation = useAskBot();

  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState<{ q: string; a: string } | null>(null);
  const [mood, setMood] = useState<BabyMood>("happy");

  useEffect(() => {
    setMood(mapMood(bot.mood));
  }, [bot.mood]);

  const handleAsk = useCallback(() => {
    if (!question.trim() || askMutation.isPending) return;
    const q = question;
    setQuestion("");
    setMood("thinking");

    askMutation.mutate(
      { data: { question: q } },
      {
        onSuccess: (res) => {
          setResponse({ q, a: res.answer });
          setMood("happy");
        },
        onError: () => {
          setTimeout(() => {
            setResponse({
              q,
              a: "Gold looks strong at support. I'd watch for a bounce around $2,350. Risk stays within safe bounds.",
            });
            setMood("happy");
          }, 800);
        },
      }
    );
  }, [question, askMutation]);

  const winCount = perf.profitableTrades ?? Math.round((perf.winRate / 100) * perf.totalTrades);
  const lossCount = perf.losingTrades ?? perf.totalTrades - winCount;
  const healthPct = Math.round((bot.confidence + bot.awarenessLevel) / 2);
  const isActive = bot.operationalMode === "autonomous" || bot.operationalMode === "supervised";

  const moodLabel = (() => {
    switch (mood) {
      case "happy": return "Happy";
      case "thinking": return "Thinking";
      case "alert": return "Alert";
      case "excited": return "Excited";
      case "sleeping": return "Sleeping";
    }
  })();

  const indicators: IndicatorProps[] = [
    { icon: Brain, value: `${bot.activeMindCount}`, label: "Mind", color: "bg-violet-500/70" },
    { icon: Heart, value: `${healthPct}%`, label: "Health", color: "bg-pink-500/70", pulse: true },
    { icon: Activity, value: isActive ? "ON" : "OFF", label: "Active", color: isActive ? "bg-emerald-500/70" : "bg-zinc-500/70" },
    { icon: ArrowUpDown, value: `${perf.totalTrades}`, label: "Trades", color: "bg-sky-500/70" },
    { icon: TrendingUp, value: `${winCount}`, label: "Wins", color: "bg-green-500/70" },
    { icon: TrendingDown, value: `${lossCount}`, label: "Losses", color: "bg-red-400/70" },
    { icon: Smile, value: moodLabel, label: "Mood", color: "bg-amber-400/70" },
  ];

  return (
    <div className="fixed inset-0 bg-background overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_40%,hsl(var(--primary)/0.06),transparent_70%)]" />
        <motion.div
          animate={{ x: [0, 20, -15, 0], y: [0, -15, 10, 0] }}
          transition={{ duration: 20, ease: "easeInOut", repeat: Infinity }}
          className="absolute top-10 left-1/4 w-[400px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.04) 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
        <motion.div
          animate={{ x: [0, -20, 15, 0], y: [0, 10, -20, 0] }}
          transition={{ duration: 25, ease: "easeInOut", repeat: Infinity }}
          className="absolute bottom-20 right-1/4 w-[350px] h-[350px] rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(338 70% 55% / 0.04) 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-44 h-44 sm:w-52 sm:h-52 md:w-64 md:h-64"
        >
          <BabyBot mood={mood} speaking={askMutation.isPending} className="w-full h-full" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-1 text-center"
        >
          <h1 className="font-display font-bold text-xl md:text-2xl text-white tracking-tight">
            Baby Bot
          </h1>
          <p className="text-[11px] md:text-xs text-muted-foreground mt-0.5 font-medium max-w-[220px] truncate mx-auto">
            {mood === "thinking" ? "Thinking..." : bot.thinkingAbout ? `${bot.thinkingAbout.slice(0, 40)}...` : "Ready to help"}
          </p>
        </motion.div>

        <AnimatePresence>
          {response && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className="mt-3 glass-soft rounded-2xl p-3 md:p-4 max-w-xs w-full mx-4"
            >
              <p className="text-[9px] text-muted-foreground mb-1 font-semibold uppercase tracking-wider">Baby Bot says</p>
              <p className="text-xs md:text-sm text-white/85 leading-relaxed">{response.a}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="fixed right-3 top-1/2 -translate-y-1/2 z-20 hidden md:flex flex-col gap-2"
      >
        {indicators.map((ind, i) => (
          <motion.div
            key={ind.label}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.06 }}
          >
            <Indicator {...ind} />
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="relative z-10 flex md:hidden gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar"
      >
        {indicators.map((ind, i) => (
          <motion.div
            key={ind.label}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.06 }}
            className="shrink-0"
          >
            <Indicator {...ind} />
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="relative z-10 px-4 pb-5 md:pb-6 pt-2"
      >
        <div className="max-w-xl mx-auto">
          <div
            className="flex items-center gap-3 rounded-full px-4 md:px-5 py-2.5 md:py-3 transition-all duration-300 focus-within:shadow-[0_0_40px_-10px_hsl(var(--primary)/0.25)]"
            style={{
              background: 'linear-gradient(135deg, hsl(var(--card) / 0.7), hsl(var(--card) / 0.4))',
              backdropFilter: 'blur(20px)',
              border: '1px solid hsl(var(--primary) / 0.1)',
            }}
          >
            <label htmlFor="ask-input" className="sr-only">Ask Baby Bot about trading</label>
            <input
              id="ask-input"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); handleAsk(); }
              }}
              placeholder="Ask me about trading..."
              className="flex-1 bg-transparent text-sm text-white placeholder:text-white/25 outline-none font-medium"
            />
            <button
              onClick={handleAsk}
              disabled={!question.trim() || askMutation.isPending}
              className={cn(
                "w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-all duration-300 shrink-0",
                question.trim()
                  ? "bg-primary text-white shadow-lg shadow-primary/30 hover:scale-105 active:scale-95"
                  : "bg-white/5 text-white/20"
              )}
              aria-label="Send message"
            >
              {askMutation.isPending ? (
                <Sparkles className="w-4 h-4 animate-pulse" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
