import { Layout } from "@/components/layout/Layout";
import { useGetSources } from "@workspace/api-client-react";
import { MOCK_SOURCES } from "@/lib/mock-data";
import { Database, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sources() {
  const { data = MOCK_SOURCES } = useGetSources({ query: { initialData: MOCK_SOURCES } });

  return (
    <Layout>
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Data Intelligence Sources</h1>
          <p className="text-muted-foreground">Real-time health and trust scoring of external feeds.</p>
        </div>
        <div className="glass-panel px-6 py-3 rounded-2xl flex items-center gap-4">
          <Database className="w-6 h-6 text-primary" />
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-widest">Global Integrity</p>
            <p className="text-2xl font-bold text-white">{data.overallDataIntegrity}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.sources.map(source => (
          <div key={source.id} className="glass-panel p-6 rounded-3xl flex flex-col justify-between">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">{source.name}</h3>
                <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                  {source.category}
                </span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Trust Score</span>
                <span className={cn("text-xl font-mono font-bold", source.trustScore > 90 ? "text-success" : source.trustScore > 75 ? "text-warning" : "text-destructive")}>
                  {source.trustScore}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-auto border-t border-white/5 pt-4">
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">Status</span>
                <div className="flex items-center gap-1.5">
                  {source.status === 'active' ? <CheckCircle2 className="w-4 h-4 text-success" /> : 
                   source.status === 'degraded' || source.status === 'delayed' ? <AlertTriangle className="w-4 h-4 text-warning" /> : 
                   <XCircle className="w-4 h-4 text-destructive" />}
                  <span className="text-sm font-medium text-white capitalize">{source.status}</span>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-1">Tier</span>
                <span className="text-sm font-medium text-white capitalize">{source.tier}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
