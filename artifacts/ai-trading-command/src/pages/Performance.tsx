import { Layout } from "@/components/layout/Layout";
import { useGetPerformance } from "@workspace/api-client-react";
import { MOCK_PERFORMANCE } from "@/lib/mock-data";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency, formatPercent } from "@/lib/utils";

export default function Performance() {
  const { data = MOCK_PERFORMANCE } = useGetPerformance({ period: 'year' }, { query: { initialData: MOCK_PERFORMANCE } });

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">System Performance</h1>
        <p className="text-muted-foreground">Historical returns, drawdown analysis, and equity curve.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass-panel p-6 rounded-2xl border-l-2 border-primary">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Net Return</p>
          <p className="text-3xl font-bold text-white font-mono">{formatCurrency(data.totalReturn)}</p>
          <p className="text-sm text-success font-medium mt-1">+{formatPercent(data.totalReturnPercent)}</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Win Rate</p>
          <p className="text-3xl font-bold text-white font-mono">{data.winRate}%</p>
          <p className="text-sm text-muted-foreground mt-1">{data.profitableTrades} W / {data.losingTrades} L</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Max Drawdown</p>
          <p className="text-3xl font-bold text-destructive font-mono">{data.maxDrawdown}%</p>
        </div>
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Sharpe Ratio</p>
          <p className="text-3xl font-bold text-white font-mono">{data.sharpeRatio}</p>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-3xl mb-8">
        <h3 className="text-lg font-bold text-white mb-6">Equity Curve</h3>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.equityCurve} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" tick={{fontSize: 12}} tickLine={false} axisLine={false} />
              <YAxis 
                stroke="rgba(255,255,255,0.3)" 
                tick={{fontSize: 12}} 
                tickFormatter={(val) => `$${val/1000}k`}
                tickLine={false} 
                axisLine={false}
                domain={['auto', 'auto']}
              />
              <RechartsTooltip 
                contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                itemStyle={{ color: 'white' }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Layout>
  );
}
