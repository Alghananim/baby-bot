import { Layout } from "@/components/layout/Layout";
import { useGetEmergencyState, useActivateEmergencyFreeze, useDeactivateEmergencyFreeze } from "@workspace/api-client-react";
import { MOCK_EMERGENCY_STATE } from "@/lib/mock-data";
import { AlertOctagon, ShieldX, Unlock } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Emergency() {
  const { data = MOCK_EMERGENCY_STATE, refetch } = useGetEmergencyState({ query: { initialData: MOCK_EMERGENCY_STATE } });
  const freezeMutation = useActivateEmergencyFreeze();
  const unfreezeMutation = useDeactivateEmergencyFreeze();

  const handleToggleFreeze = () => {
    if (data.isFrozen) {
      unfreezeMutation.mutate(undefined, { onSuccess: () => refetch() });
    } else {
      freezeMutation.mutate(undefined, { onSuccess: () => refetch() });
    }
  };

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center max-w-2xl mx-auto">
        
        {data.isFrozen && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
             <div className="w-full h-full" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #EF4444 0, #EF4444 20px, transparent 20px, transparent 40px)' }} />
          </div>
        )}

        <motion.div 
          animate={{ scale: data.isFrozen ? [1, 1.02, 1] : 1 }}
          transition={{ duration: 2, repeat: Infinity }}
          className={cn(
            "w-32 h-32 rounded-full flex items-center justify-center mb-8 shadow-2xl relative",
            data.isFrozen ? "bg-destructive/20 text-destructive border-2 border-destructive shadow-destructive/50" : "bg-black/50 text-muted-foreground border border-white/10"
          )}
        >
          {data.isFrozen && <div className="absolute inset-0 rounded-full bg-destructive/20 animate-ping" />}
          <AlertOctagon className="w-16 h-16 relative z-10" />
        </motion.div>

        <h1 className={cn("text-5xl font-display font-bold mb-4 tracking-tight", data.isFrozen ? "text-destructive" : "text-white")}>
          {data.isFrozen ? "SYSTEM FROZEN" : "EMERGENCY PROTOCOLS"}
        </h1>
        
        <p className="text-xl text-white/70 mb-12 leading-relaxed">
          {data.isFrozen 
            ? "All trading execution is hard-locked. ARIA is in monitor-only mode. Existing positions remain open unless manually closed."
            : "Use this control only in extreme market anomalies or system unresponsiveness. Engaging the freeze will instantly lock all autonomous execution."}
        </p>

        <button
          onClick={handleToggleFreeze}
          disabled={freezeMutation.isPending || unfreezeMutation.isPending}
          className={cn(
            "group relative px-12 py-6 rounded-2xl font-bold text-xl transition-all duration-300 overflow-hidden outline-none w-full max-w-md",
            data.isFrozen 
              ? "bg-black hover:bg-white/5 text-white border border-white/20"
              : "bg-destructive hover:bg-destructive/90 text-white shadow-[0_0_40px_hsl(var(--destructive)/0.5)]"
          )}
        >
          {!data.isFrozen && (
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
          )}
          <span className="relative z-10 flex items-center justify-center gap-3">
            {data.isFrozen ? <Unlock className="w-6 h-6" /> : <ShieldX className="w-6 h-6" />}
            {data.isFrozen ? "Disengage Freeze (Resume)" : "ENGAGE HARD FREEZE"}
          </span>
        </button>

      </div>
    </Layout>
  );
}
