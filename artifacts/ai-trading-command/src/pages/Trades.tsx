import { Layout } from "@/components/layout/Layout";
import { useGetTrades } from "@workspace/api-client-react";
import { MOCK_TRADES } from "@/lib/mock-data";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight, Clock, Target, Shield, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function Trades() {
  const [filter, setFilter] = useState<'open' | 'closed' | 'all'>('open');
  const { data = MOCK_TRADES } = useGetTrades(
    { status: filter === 'all' ? undefined : filter }, 
    { query: { initialData: MOCK_TRADES } }
  );

  const filteredTrades = data.trades.filter(t => filter === 'all' || t.status === filter);

  return (
    <Layout>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Trade Execution</h1>
          <p className="text-muted-foreground">Live positions and historical performance log.</p>
        </div>
        <div className="flex items-center gap-2 bg-black/40 p-1 rounded-xl border border-white/5">
          {(['open', 'closed', 'all'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all",
                filter === f ? "bg-primary text-white shadow-lg" : "text-white/50 hover:text-white"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-panel p-5 rounded-2xl">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Total P&L</span>
          <p className={cn("text-2xl font-bold font-mono mt-1", data.totalProfitLoss! >= 0 ? "text-success" : "text-destructive")}>
            {data.totalProfitLoss! >= 0 ? "+" : ""}{formatCurrency(data.totalProfitLoss)}
          </p>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Win Rate</span>
          <p className="text-2xl font-bold font-mono text-white mt-1">{typeof data.winRate === 'number' ? data.winRate.toFixed(1) : data.winRate}%</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Open Positions</span>
          <p className="text-2xl font-bold font-mono text-white mt-1">{data.openCount}</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Closed Positions</span>
          <p className="text-2xl font-bold font-mono text-white mt-1">{data.closedCount}</p>
        </div>
      </div>

      <div className="space-y-4">
        {filteredTrades.map((trade, i) => (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            key={trade.id} 
            className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row items-center gap-6 group hover:border-primary/30 transition-colors relative overflow-hidden"
          >
            {trade.status === 'open' && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_10px_hsl(var(--primary))]" />
            )}
            
            <div className="flex items-center gap-4 w-full md:w-auto md:min-w-[200px]">
              <div className={cn("w-12 h-12 rounded-full flex items-center justify-center border", 
                trade.direction === 'long' ? "bg-success/10 border-success/30 text-success" : "bg-destructive/10 border-destructive/30 text-destructive"
              )}>
                {trade.direction === 'long' ? <ArrowUpRight className="w-6 h-6" /> : <ArrowDownRight className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="font-bold text-white text-lg uppercase tracking-wide">{trade.asset}</h3>
                <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(trade.entryTime!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Entry</span>
                <p className="font-mono text-white font-medium">{formatCurrency(trade.entryPrice)}</p>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{trade.status === 'open' ? 'Current' : 'Exit'}</span>
                <p className="font-mono text-white font-medium">{formatCurrency(trade.status === 'open' ? trade.currentPrice : trade.exitPrice)}</p>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Size</span>
                <p className="font-mono text-white font-medium">{trade.size} Lots</p>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">P&L</span>
                <p className={cn("font-mono font-bold", trade.profitLoss! >= 0 ? "text-success" : "text-destructive")}>
                  {trade.profitLoss! >= 0 ? "+" : ""}{formatCurrency(trade.profitLoss)}
                </p>
              </div>
            </div>

            <div className="w-full md:w-1/3 bg-black/30 p-3 rounded-xl border border-white/5">
               <p className="text-xs text-white/80 line-clamp-2">"{trade.entryReason}"</p>
               {trade.supportingMinds && (
                 <div className="flex gap-1 mt-2 flex-wrap">
                   {trade.supportingMinds.map(m => (
                     <span key={m} className="text-[9px] px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">{m}</span>
                   ))}
                 </div>
               )}
            </div>
            
          </motion.div>
        ))}
        {filteredTrades.length === 0 && (
          <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center text-center">
            <Shield className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
            <p className="text-white font-medium">No {filter} trades found.</p>
            <p className="text-sm text-muted-foreground mt-1">ARIA is analyzing the market for setups.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
