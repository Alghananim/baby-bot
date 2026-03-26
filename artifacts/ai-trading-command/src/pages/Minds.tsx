import { Layout } from "@/components/layout/Layout";
import { useGetMinds } from "@workspace/api-client-react";
import { MOCK_MINDS } from "@/lib/mock-data";
import { BrainCircuit, Activity, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Minds() {
  const { data = MOCK_MINDS } = useGetMinds({ query: { initialData: MOCK_MINDS } });

  const getStatusColor = (state: string) => {
    switch(state) {
      case 'active': return 'text-success bg-success/10 border-success/20';
      case 'resting': return 'text-muted-foreground bg-white/5 border-white/10';
      case 'alert': return 'text-warning bg-warning/10 border-warning/20';
      case 'blocked': return 'text-destructive bg-destructive/10 border-destructive/20';
      default: return 'text-white/50 bg-white/5 border-white/10';
    }
  };

  return (
    <Layout>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Neural Modules</h1>
          <p className="text-muted-foreground">12 specialized intelligence cores operating in parallel.</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-panel px-4 py-2 rounded-xl flex flex-col items-center justify-center">
            <span className="text-xs text-muted-foreground uppercase">Coherence</span>
            <span className="text-xl font-bold text-primary">{data.overallCoherence}%</span>
          </div>
          <div className="glass-panel px-4 py-2 rounded-xl flex flex-col items-center justify-center">
            <span className="text-xs text-muted-foreground uppercase">Conflicts</span>
            <span className={cn("text-xl font-bold", data.conflictCount! > 0 ? "text-warning" : "text-success")}>{data.conflictCount}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {data.minds.map((mind, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            key={mind.id} 
            className="glass-panel-interactive p-6 rounded-2xl flex flex-col relative overflow-hidden group"
          >
            {/* Status Glow */}
            <div className={cn("absolute top-0 right-0 w-24 h-24 blur-[40px] opacity-20 group-hover:opacity-40 transition-opacity -translate-y-1/2 translate-x-1/2", 
              mind.state === 'active' ? "bg-success" : 
              mind.state === 'alert' ? "bg-warning" : 
              mind.state === 'blocked' ? "bg-destructive" : "bg-white"
            )} />

            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/5 flex items-center justify-center">
                  <BrainCircuit className={cn("w-5 h-5", mind.state === 'active' ? 'text-primary' : 'text-muted-foreground')} />
                </div>
                <div>
                  <h3 className="font-bold text-white">{mind.name}</h3>
                  <p className="text-xs text-muted-foreground">{mind.role}</p>
                </div>
              </div>
              <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase border", getStatusColor(mind.state))}>
                {mind.state}
              </span>
            </div>

            <div className="space-y-4 mb-4 flex-1">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white/60">Confidence</span>
                  <span className="text-white font-mono">{mind.confidence}%</span>
                </div>
                <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full" style={{ width: `${mind.confidence}%` }} />
                </div>
              </div>
              
              <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                <p className="text-xs text-white/80 leading-relaxed">
                  "{mind.reasoningSummary}"
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between mt-auto">
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40">Asset focus:</span>
                <span className="text-xs font-medium text-white capitalize px-2 py-0.5 bg-white/5 rounded border border-white/10">
                  {mind.asset}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {mind.health === 100 ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-warning" />
                )}
                <span className="text-xs font-mono text-white/70">H:{mind.health}%</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Layout>
  );
}
