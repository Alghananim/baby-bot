import { Layout } from "@/components/layout/Layout";
import { useGetAlerts, useDismissAlert } from "@workspace/api-client-react";
import { MOCK_ALERTS } from "@/lib/mock-data";
import { Bell, AlertTriangle, ShieldAlert, Zap, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function Alerts() {
  const { data, refetch } = useGetAlerts({}, { query: { initialData: MOCK_ALERTS } });
  const dismissMutation = useDismissAlert();

  const handleDismiss = (id: string) => {
    dismissMutation.mutate({ alertId: id }, {
      onSuccess: () => refetch()
    });
  };

  const getIcon = (severity: string) => {
    switch(severity) {
      case 'emergency': return <AlertTriangle className="w-6 h-6 text-destructive" />;
      case 'risk': return <ShieldAlert className="w-6 h-6 text-warning" />;
      case 'opportunity': return <Zap className="w-6 h-6 text-success" />;
      default: return <Bell className="w-6 h-6 text-primary" />;
    }
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">System Alerts</h1>
        <p className="text-muted-foreground">Prioritized notifications, risks, and opportunities.</p>
      </div>

      <div className="max-w-4xl space-y-4">
        <AnimatePresence>
          {data?.alerts.map((alert) => (
            <motion.div 
              key={alert.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, x: 50 }}
              className={cn(
                "glass-panel p-4 rounded-2xl flex items-start gap-4 relative overflow-hidden border-l-4",
                alert.severity === 'emergency' ? "border-l-destructive bg-destructive/5" :
                alert.severity === 'risk' ? "border-l-warning bg-warning/5" :
                alert.severity === 'opportunity' ? "border-l-success bg-success/5" :
                "border-l-primary bg-primary/5"
              )}
            >
              <div className="mt-1">
                {getIcon(alert.severity)}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-white">{alert.title}</h3>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm text-white/80 mt-1 leading-relaxed">{alert.message}</p>
                
                {alert.actionRequired && (
                  <button className="mt-3 px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors border border-white/10">
                    Review Required Action
                  </button>
                )}
              </div>
              <button 
                onClick={() => handleDismiss(alert.id)}
                className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          ))}
          {data?.alerts.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No active alerts.</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
