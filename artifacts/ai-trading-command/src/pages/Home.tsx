import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { AriaAvatar } from "@/components/AriaAvatar";
import { useGetBotState, useGetMarketData, useAskBot } from "@workspace/api-client-react";
import { MOCK_BOT_STATE, MOCK_MARKET_DATA } from "@/lib/mock-data";
import { Activity, Zap, ShieldAlert, Send, BrainCircuit, HeartPulse } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";

export default function Home() {
  const { data: botState = MOCK_BOT_STATE } = useGetBotState({ query: { initialData: MOCK_BOT_STATE } });
  const { data: marketData = MOCK_MARKET_DATA } = useGetMarketData({ query: { initialData: MOCK_MARKET_DATA } });
  const askMutation = useAskBot();
  
  const [question, setQuestion] = useState("");
  const [responses, setResponses] = useState<Array<{q: string, a: string}>>([]);

  const handleAsk = () => {
    if (!question.trim() || askMutation.isPending) return;
    
    // Optimistic UI update
    const q = question;
    setQuestion("");
    
    askMutation.mutate({ data: { question: q } }, {
      onSuccess: (res) => {
        setResponses(prev => [{ q, a: res.answer }, ...prev].slice(0, 3));
      },
      onError: () => {
        // Fallback simulated response
        setTimeout(() => {
          setResponses(prev => [{ 
            q, 
            a: "I am actively monitoring the structural bias in Gold. Liquidity pools suggest a pending markup phase. Ensure risk parameters remain within the 5% ceiling." 
          }, ...prev].slice(0, 3));
        }, 800);
      }
    });
  };

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Left Column: Avatar & Interaction */}
        <div className="w-full lg:w-1/3 flex flex-col items-center space-y-8">
          <div className="relative pt-10">
            <AriaAvatar mood={botState.mood} size="xl" speaking={askMutation.isPending} />
            
            {/* Status floating badge */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute -bottom-4 left-1/2 -translate-x-1/2 glass-panel px-4 py-1.5 rounded-full flex items-center gap-2 whitespace-nowrap"
            >
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-white capitalize">{botState.mood}</span>
            </motion.div>
          </div>

          <div className="w-full space-y-4">
            <div className="glass-panel p-4 rounded-2xl border-white/5 bg-black/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                  <BrainCircuit className="w-3 h-3 text-primary" /> Current Focus
                </span>
                <span className="text-xs font-mono text-white/50">{botState.awarenessLevel}% Attention</span>
              </div>
              <p className="text-sm text-white/90 leading-relaxed font-medium">
                "{botState.thinkingAbout}"
              </p>
            </div>

            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5 focus-within:border-primary/50 focus-within:shadow-[0_0_20px_rgba(233,30,140,0.15)] transition-all">
              <textarea 
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAsk(); } }}
                placeholder="Ask ARIA a question..."
                className="w-full bg-transparent p-4 text-sm text-white placeholder:text-white/30 resize-none outline-none h-24"
              />
              <div className="bg-black/40 p-2 flex justify-between items-center border-t border-white/5">
                <span className="text-[10px] text-white/40 px-2 font-mono">CMD + ENTER</span>
                <button 
                  onClick={handleAsk}
                  disabled={!question.trim() || askMutation.isPending}
                  className="bg-primary hover:bg-primary/90 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {askMutation.isPending ? "Thinking..." : "Ask"}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {responses.map((r, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  key={i}
                  className="glass-panel p-4 rounded-2xl border-l-2 border-l-primary"
                >
                  <p className="text-xs text-white/50 mb-1">You asked: {r.q}</p>
                  <p className="text-sm text-white/90">{r.a}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Dashboard Stats */}
        <div className="w-full lg:w-2/3 space-y-6">
          
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-3xl font-display font-bold text-white mb-1">Command Center</h2>
              <p className="text-muted-foreground text-sm flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-primary animate-pulse" />
                Heartbeat: {botState.heartbeatBpm} BPM | Uptime: {botState.uptime}
              </p>
            </div>
            <div className="glass-panel px-4 py-2 rounded-xl flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Mode</span>
                <span className="text-sm font-bold text-white capitalize">{botState.operationalMode}</span>
              </div>
              <div className={cn("w-3 h-3 rounded-full", botState.operationalMode === 'autonomous' ? "bg-success shadow-[0_0_10px_hsl(var(--success))]" : "bg-warning")} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Gold Card */}
            <div className="glass-panel-interactive p-6 rounded-2xl group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-[50px] -translate-y-1/2 translate-x-1/2 group-hover:bg-yellow-500/20 transition-colors" />
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">XAU/USD</h3>
                  <p className="text-sm text-muted-foreground">Spot Gold</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-mono font-bold text-white">{formatCurrency(marketData.gold.currentPrice)}</p>
                  <p className={cn("text-sm font-mono flex items-center justify-end gap-1", marketData.gold.change24h >= 0 ? "text-success" : "text-destructive")}>
                    {marketData.gold.change24h >= 0 ? "+" : ""}{marketData.gold.change24h} ({formatPercent(marketData.gold.changePercent24h)})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <span className="text-xs text-white/50">Bias:</span>
                <span className={cn("text-xs font-bold px-2 py-0.5 rounded border capitalize", 
                  marketData.gold.structuralBias === 'bullish' ? "bg-success/10 text-success border-success/20" : 
                  marketData.gold.structuralBias === 'bearish' ? "bg-destructive/10 text-destructive border-destructive/20" : 
                  "bg-white/5 text-white/80 border-white/10"
                )}>
                  {marketData.gold.structuralBias}
                </span>
              </div>
            </div>

            {/* Oil Card */}
            <div className="glass-panel-interactive p-6 rounded-2xl group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[50px] -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/20 transition-colors" />
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">WTI/USD</h3>
                  <p className="text-sm text-muted-foreground">Crude Oil</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-mono font-bold text-white">{formatCurrency(marketData.oil.currentPrice)}</p>
                  <p className={cn("text-sm font-mono flex items-center justify-end gap-1", marketData.oil.change24h >= 0 ? "text-success" : "text-destructive")}>
                    {marketData.oil.change24h >= 0 ? "+" : ""}{marketData.oil.change24h} ({formatPercent(marketData.oil.changePercent24h)})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <span className="text-xs text-white/50">Bias:</span>
                <span className={cn("text-xs font-bold px-2 py-0.5 rounded border capitalize", 
                  marketData.oil.structuralBias === 'bullish' ? "bg-success/10 text-success border-success/20" : 
                  marketData.oil.structuralBias === 'bearish' ? "bg-destructive/10 text-destructive border-destructive/20" : 
                  "bg-white/5 text-white/80 border-white/10"
                )}>
                  {marketData.oil.structuralBias}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
             <div className="glass-panel p-5 rounded-2xl flex flex-col justify-center">
                <Activity className="w-5 h-5 text-primary mb-2" />
                <span className="text-2xl font-bold text-white">{botState.activeMindCount}/12</span>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Active Minds</span>
             </div>
             <div className="glass-panel p-5 rounded-2xl flex flex-col justify-center">
                <Zap className="w-5 h-5 text-warning mb-2" />
                <span className="text-2xl font-bold text-white">{botState.openTradeCount}</span>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Open Positions</span>
             </div>
             <div className="glass-panel p-5 rounded-2xl flex flex-col justify-center border-l-2 border-l-destructive">
                <ShieldAlert className="w-5 h-5 text-destructive mb-2" />
                <span className="text-2xl font-bold text-white">{botState.activeAlertCount}</span>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Active Alerts</span>
             </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-secondary" />
            <h3 className="text-sm font-semibold text-white/80 uppercase tracking-widest mb-2 flex items-center gap-2">
               Last Major Decision
            </h3>
            <p className="text-lg text-white font-medium">"{botState.lastMajorDecision}"</p>
            <p className="text-xs text-muted-foreground mt-2 font-mono">{new Date(botState.lastMajorDecisionTime!).toLocaleString()}</p>
          </div>

        </div>
      </div>
    </Layout>
  );
}
