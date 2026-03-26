import { Layout } from "@/components/layout/Layout";
import { useGetMarketData } from "@workspace/api-client-react";
import { MOCK_MARKET_DATA } from "@/lib/mock-data";
import { cn, formatCurrency } from "@/lib/utils";
import { TrendingUp, TrendingDown, Layers, ActivitySquare, AlertTriangle } from "lucide-react";

export default function MarketRoom() {
  const { data = MOCK_MARKET_DATA } = useGetMarketData({ query: { initialData: MOCK_MARKET_DATA } });

  const renderAssetPanel = (assetData: typeof data.gold, type: 'gold' | 'oil') => {
    const isBullish = assetData.structuralBias === 'bullish';
    const isBearish = assetData.structuralBias === 'bearish';
    
    return (
      <div className="glass-panel rounded-3xl overflow-hidden flex flex-col relative border-white/5">
        {/* Glow header based on bias */}
        <div className={cn("absolute top-0 inset-x-0 h-1", 
          isBullish ? "bg-success shadow-[0_0_15px_hsl(var(--success))]" : 
          isBearish ? "bg-destructive shadow-[0_0_15px_hsl(var(--destructive))]" : 
          "bg-white/20"
        )} />
        
        <div className="p-8 border-b border-white/5">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-4xl font-display font-bold text-white uppercase tracking-wider">{assetData.asset}</h2>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-3xl font-mono text-white/90">{formatCurrency(assetData.currentPrice)}</span>
                <span className={cn("text-lg font-mono font-medium flex items-center gap-1", assetData.change24h >= 0 ? "text-success" : "text-destructive")}>
                  {assetData.change24h >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                  {Math.abs(assetData.change24h)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-muted-foreground uppercase tracking-widest block mb-1">Structural Bias</span>
              <span className={cn("px-4 py-1.5 rounded-lg text-sm font-bold uppercase border", 
                isBullish ? "bg-success/10 text-success border-success/20" : 
                isBearish ? "bg-destructive/10 text-destructive border-destructive/20" : 
                "bg-white/5 text-white/80 border-white/10"
              )}>
                {assetData.structuralBias}
              </span>
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-2 gap-8 bg-black/20 flex-1">
          <div>
            <h4 className="text-xs text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" /> Key Levels
            </h4>
            <div className="space-y-4">
              <div>
                <span className="text-xs text-destructive uppercase">Resistance</span>
                <div className="mt-1 flex flex-col gap-1">
                  {assetData.keyLevels?.resistance.map((lvl, i) => (
                    <span key={i} className="font-mono text-sm text-white/80 bg-destructive/10 px-2 py-1 rounded border border-destructive/20 w-fit">{formatCurrency(lvl)}</span>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-xs text-success uppercase">Support</span>
                <div className="mt-1 flex flex-col gap-1">
                  {assetData.keyLevels?.support.map((lvl, i) => (
                    <span key={i} className="font-mono text-sm text-white/80 bg-success/10 px-2 py-1 rounded border border-success/20 w-fit">{formatCurrency(lvl)}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h4 className="text-xs text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-2">
                <ActivitySquare className="w-4 h-4 text-primary" /> Regime State
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                  <span className="block text-[10px] text-muted-foreground uppercase">Volatility</span>
                  <span className="text-white text-sm font-medium capitalize">{assetData.volatilityState}</span>
                </div>
                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                  <span className="block text-[10px] text-muted-foreground uppercase">Liquidity</span>
                  <span className="text-white text-sm font-medium capitalize">{assetData.liquidityState}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-warning" /> Blocks & Pending
              </h4>
              <ul className="space-y-2">
                {assetData.blockedSetups?.map((block, i) => (
                  <li key={i} className="text-xs text-white/70 bg-warning/10 border border-warning/20 p-2 rounded-lg leading-relaxed">
                    Blocked: {block}
                  </li>
                ))}
                {assetData.pendingConfirmations?.map((pend, i) => (
                  <li key={i} className="text-xs text-white/70 bg-primary/10 border border-primary/20 p-2 rounded-lg leading-relaxed">
                    Waiting: {pend}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-white/5 bg-primary/5">
           <p className="text-sm text-primary font-medium italic leading-relaxed">
             "ARIA Synthesis: {assetData.mindSummary}"
           </p>
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">Market War Room</h1>
        <p className="text-muted-foreground">Live intelligence mapping for Gold and Crude Oil structural regimes.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {renderAssetPanel(data.gold, 'gold')}
        {renderAssetPanel(data.oil, 'oil')}
      </div>
    </Layout>
  );
}
