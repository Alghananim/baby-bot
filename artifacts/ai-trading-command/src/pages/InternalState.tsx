import { Layout } from "@/components/layout/Layout";
import { useGetInternalState } from "@workspace/api-client-react";
import { MOCK_INTERNAL_STATE } from "@/lib/mock-data";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Activity, Brain, Shield, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function InternalState() {
  const { data = MOCK_INTERNAL_STATE } = useGetInternalState({ query: { initialData: MOCK_INTERNAL_STATE } });

  const radarData = [
    { subject: 'Attention', A: data.attentionLevel, fullMark: 100 },
    { subject: 'Confidence', A: data.confidenceAtmosphere, fullMark: 100 },
    { subject: 'Calmness', A: data.calmnessScore, fullMark: 100 },
    { subject: 'Tension', A: data.tensionScore, fullMark: 100 },
    { subject: 'Workload', A: data.mentalWorkload, fullMark: 100 },
    { subject: 'Danger', A: data.dangerLevel, fullMark: 100 },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">Internal State Matrix</h1>
        <p className="text-muted-foreground">Real-time emotional-operational core mapping.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Radar Chart Panel */}
        <div className="lg:col-span-2 glass-panel p-8 rounded-3xl flex flex-col">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Brain className="text-primary w-5 h-5" /> Cognitive Footprint
            </h2>
          </div>
          <div className="flex-1 min-h-[400px] -ml-8">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="ARIA" dataKey="A" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* State details side panel */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
             <div className="absolute inset-0 bg-primary/5 blur-xl" />
             <h3 className="text-xs text-muted-foreground uppercase tracking-widest mb-1 relative z-10">Primary State</h3>
             <p className="text-2xl font-bold text-primary capitalize relative z-10">{data.primaryState.replace(/([A-Z])/g, ' $1').trim()}</p>
             <p className="text-sm text-white/70 mt-2 relative z-10">{data.secondaryState}</p>
          </div>

          <div className="glass-panel p-6 rounded-3xl">
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-white" /> Active Processes
            </h3>
            <ul className="space-y-3">
              {data.activeProcesses?.map((proc, i) => (
                <motion.li 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={i} 
                  className="text-sm text-white/90 flex items-start gap-2"
                >
                  <Zap className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  {proc}
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="glass-panel p-6 rounded-3xl">
            <h3 className="text-xs text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-white" /> State History
            </h3>
            <div className="space-y-4 border-l border-white/10 ml-2 pl-4">
              {data.stateHistory?.map((hist, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-background" />
                  <p className="text-sm font-medium text-white capitalize">{hist.state.replace(/([A-Z])/g, ' $1').trim()}</p>
                  <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                    {new Date(hist.timestamp).toLocaleTimeString()} ({hist.duration})
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
