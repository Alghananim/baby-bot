import { Layout } from "@/components/layout/Layout";
import { useGetControls, useUpdateControls } from "@workspace/api-client-react";
import { MOCK_OWNER_CONTROLS } from "@/lib/mock-data";
import { Shield, Lock, Unlock, Settings2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

export default function OwnerControls() {
  const { data = MOCK_OWNER_CONTROLS, refetch } = useGetControls({ query: { initialData: MOCK_OWNER_CONTROLS } });
  const updateMutation = useUpdateControls();
  const { toast } = useToast();

  const handleToggle = (key: keyof typeof MOCK_OWNER_CONTROLS) => {
    const newValue = !data[key];
    updateMutation.mutate({ data: { [key]: newValue } }, {
      onSuccess: () => {
        refetch();
        toast({
          title: "Setting Updated",
          description: `${key} is now ${newValue ? 'enabled' : 'disabled'}`,
        });
      }
    });
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Shield className="w-8 h-8 text-primary" /> Private Control Room
        </h1>
        <p className="text-muted-foreground">Absolute authority over ARIA's execution boundaries.</p>
      </div>

      <div className="max-w-3xl space-y-6">
        <div className="glass-panel p-6 rounded-3xl flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              {data.executionLock ? <Lock className="w-5 h-5 text-destructive" /> : <Unlock className="w-5 h-5 text-success" />}
              Master Execution Lock
            </h3>
            <p className="text-sm text-muted-foreground mt-1">When locked, ARIA cannot place live orders under any circumstances.</p>
          </div>
          <Switch 
            checked={data.executionLock} 
            onCheckedChange={() => handleToggle('executionLock')}
            className={data.executionLock ? "!bg-destructive" : ""}
          />
        </div>

        <div className="glass-panel p-6 rounded-3xl flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Manual Confirmation Mode</h3>
            <p className="text-sm text-muted-foreground mt-1">ARIA will prepare setups but wait for your explicit approval.</p>
          </div>
          <Switch 
            checked={data.manualConfirmationRequired} 
            onCheckedChange={() => handleToggle('manualConfirmationRequired')}
          />
        </div>

        <div className="glass-panel p-6 rounded-3xl flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2 text-warning">
               Safe Mode (De-risk)
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Halves all position sizing and tightens stop losses globally.</p>
          </div>
          <Switch 
            checked={data.safeMode} 
            onCheckedChange={() => handleToggle('safeMode')}
            className={data.safeMode ? "!bg-warning" : ""}
          />
        </div>

        <div className="glass-panel p-6 rounded-3xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
             <Settings2 className="w-5 h-5 text-primary" /> Risk Parameters
          </h3>
          <div className="grid grid-cols-2 gap-6">
             <div>
                <label className="text-xs text-muted-foreground uppercase tracking-widest block mb-2">Max Risk Per Trade (%)</label>
                <input 
                  type="number" 
                  value={data.riskCeiling} 
                  disabled 
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary opacity-70 cursor-not-allowed" 
                />
             </div>
             <div>
                <label className="text-xs text-muted-foreground uppercase tracking-widest block mb-2">Max Position Size (Lots)</label>
                <input 
                  type="number" 
                  value={data.maxPositionSize} 
                  disabled 
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary opacity-70 cursor-not-allowed" 
                />
             </div>
          </div>
          <p className="text-xs text-primary/80 mt-4 italic">* Numerical parameters must be adjusted via the secure config file, not the UI.</p>
        </div>
      </div>
    </Layout>
  );
}
