import { ReactNode, useState } from "react";
import { Sidebar } from "./Sidebar";
import { motion } from "framer-motion";
import { Menu, Brain } from "lucide-react";
import { useLocation } from "wouter";

export function Layout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [location] = useLocation();

  return (
    <div className="flex min-h-screen bg-background relative overflow-hidden noise-overlay">
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,hsl(var(--primary)/0.06),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_80%_100%,hsl(var(--secondary)/0.04),transparent_50%)]" />

        <motion.div
          animate={{ x: [0, 30, -20, 15, 0], y: [0, -20, 10, -30, 0] }}
          transition={{ duration: 20, ease: "easeInOut", repeat: Infinity }}
          className="absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.05) 0%, transparent 70%)', filter: 'blur(80px)' }}
        />
        <motion.div
          animate={{ x: [0, -15, 25, -10, 0], y: [0, 15, -25, 20, 0] }}
          transition={{ duration: 25, ease: "easeInOut", repeat: Infinity }}
          className="absolute -bottom-40 -left-20 w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--secondary) / 0.05) 0%, transparent 70%)', filter: 'blur(80px)' }}
        />
        <motion.div
          animate={{ x: [0, 20, -15, 0], y: [0, -15, 25, 0] }}
          transition={{ duration: 30, ease: "easeInOut", repeat: Infinity }}
          className="absolute top-1/3 left-1/2 w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.03) 0%, transparent 60%)', filter: 'blur(100px)' }}
        />
      </div>

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 relative z-10 h-screen overflow-y-auto">
        <div className="md:hidden sticky top-0 z-30 backdrop-blur-2xl border-b border-white/[0.04]"
          style={{ background: 'linear-gradient(180deg, hsl(var(--background) / 0.9) 0%, hsl(var(--background) / 0.8) 100%)' }}
        >
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="p-2.5 rounded-xl glass-subtle text-white/80 active:scale-95 transition-transform"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <Brain className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-display font-bold text-base text-white tracking-wide">
                  ARIA<span className="text-primary font-light">.core</span>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-subtle">
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              <span className="text-[10px] font-medium text-white/60 uppercase tracking-wider">Live</span>
            </div>
          </div>
        </div>

        <motion.div
          key={location}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="p-4 md:p-8 lg:p-10 max-w-7xl mx-auto w-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
