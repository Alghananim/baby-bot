import { Layout } from "@/components/layout/Layout";
import { Settings as SettingsIcon } from "lucide-react";

export default function Settings() {
  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-primary" /> System Settings
        </h1>
        <p className="text-muted-foreground">UI Preferences and Notifications.</p>
      </div>

      <div className="glass-panel p-12 rounded-3xl text-center max-w-2xl mx-auto mt-12 border-white/5">
         <SettingsIcon className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4 animate-[spin_10s_linear_infinite]" />
         <h2 className="text-xl font-bold text-white mb-2">Settings Managed via Config</h2>
         <p className="text-white/60">
           To ensure maximum security and prevent accidental fat-finger errors on mobile, 
           core system settings (API keys, webhook endpoints, UI theme variables) are locked 
           to environment variables and cannot be mutated via the frontend interface.
         </p>
      </div>
    </Layout>
  );
}
