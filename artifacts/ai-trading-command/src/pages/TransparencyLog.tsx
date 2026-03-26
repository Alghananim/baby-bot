import { Layout } from "@/components/layout/Layout";
import { useGetTransparencyLog } from "@workspace/api-client-react";
import { MOCK_TRANSPARENCY } from "@/lib/mock-data";
import { FileText, AlignLeft, ShieldAlert, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TransparencyLog() {
  const { data = MOCK_TRANSPARENCY } = useGetTransparencyLog({ limit: 50 }, { query: { initialData: MOCK_TRANSPARENCY } });

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">Transparency Log</h1>
        <p className="text-muted-foreground">Immutable audit trail of ARIA's logic, alignments, and blocked actions.</p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden border border-white/5">
        <div className="p-4 border-b border-white/5 bg-black/40 grid grid-cols-12 gap-4 text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          <div className="col-span-2">Time</div>
          <div className="col-span-2">Event</div>
          <div className="col-span-5">Description & Logic</div>
          <div className="col-span-3">Status/Alignment</div>
        </div>
        
        <div className="divide-y divide-white/5 max-h-[70vh] overflow-y-auto">
          {data.entries.map((entry) => (
            <div key={entry.id} className="p-4 grid grid-cols-12 gap-4 items-start hover:bg-white/[0.02] transition-colors">
              <div className="col-span-2 text-xs font-mono text-white/50">
                {new Date(entry.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
              </div>
              <div className="col-span-2">
                <span className={cn("px-2 py-1 rounded text-[10px] font-bold uppercase border whitespace-nowrap", 
                  entry.severity === 'high' || entry.severity === 'critical' ? "bg-destructive/10 text-destructive border-destructive/20" : 
                  entry.event.includes('Trade') ? "bg-success/10 text-success border-success/20" : 
                  "bg-primary/10 text-primary border-primary/20"
                )}>
                  {entry.event}
                </span>
              </div>
              <div className="col-span-5 space-y-2">
                <p className="text-sm font-medium text-white">{entry.description}</p>
                <div className="flex items-start gap-2 text-xs text-white/60 bg-black/30 p-2 rounded-lg border border-white/5">
                  <AlignLeft className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <p>"{entry.reason}"</p>
                </div>
              </div>
              <div className="col-span-3 space-y-2 text-xs">
                {entry.alignedMinds && entry.alignedMinds.length > 0 && (
                  <div className="flex flex-col gap-1">
                    <span className="text-success flex items-center gap-1"><CheckCircle className="w-3 h-3"/> Aligned:</span>
                    <span className="text-white/70">{entry.alignedMinds.join(', ')}</span>
                  </div>
                )}
                {entry.opposedMinds && entry.opposedMinds.length > 0 && (
                  <div className="flex flex-col gap-1 mt-2">
                    <span className="text-warning flex items-center gap-1"><ShieldAlert className="w-3 h-3"/> Opposed:</span>
                    <span className="text-white/70">{entry.opposedMinds.join(', ')}</span>
                  </div>
                )}
                {entry.blockedBy && (
                  <div className="flex flex-col gap-1 mt-2">
                    <span className="text-destructive flex items-center gap-1"><ShieldAlert className="w-3 h-3"/> Blocked By:</span>
                    <span className="text-white/70">{entry.blockedBy}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
