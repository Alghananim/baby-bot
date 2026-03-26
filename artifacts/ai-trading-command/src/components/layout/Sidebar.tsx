import { Link, useLocation } from "wouter";
import {
  Activity, Brain, LayoutDashboard, ListOrdered,
  Database, LineChart, FileText, GraduationCap,
  Bell, TrendingUp, Sliders, Settings, AlertTriangle, X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const NAV_ITEMS = [
  { href: "/", label: "Command Center", icon: LayoutDashboard },
  { href: "/minds", label: "Minds", icon: Brain },
  { href: "/internal-state", label: "Internal State", icon: Activity },
  { href: "/trades", label: "Trades", icon: ListOrdered },
  { href: "/market", label: "Market Room", icon: LineChart },
  { href: "/performance", label: "Performance", icon: TrendingUp },
  { href: "/sources", label: "Sources", icon: Database },
  { href: "/transparency", label: "Transparency Log", icon: FileText },
  { href: "/learning", label: "Learning & Review", icon: GraduationCap },
  { href: "/alerts", label: "Alerts", icon: Bell },
];

const CONTROL_ITEMS = [
  { href: "/controls", label: "Owner Controls", icon: Sliders },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/emergency", label: "Emergency", icon: AlertTriangle, danger: true },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [location] = useLocation();

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed md:sticky top-0 left-0 z-50 w-72 h-screen flex flex-col flex-shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "border-r border-white/[0.04]",
        open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}
        style={{
          background: 'linear-gradient(180deg, hsl(var(--sidebar)) 0%, hsl(228 15% 3%) 100%)',
        }}
      >
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full"
            style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.04) 0%, transparent 70%)', filter: 'blur(40px)' }}
          />
        </div>

        <div className="p-5 pb-4 flex items-center justify-between relative">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/25 relative">
              <Brain className="w-5 h-5 text-white relative z-10" />
              <div className="absolute inset-0 rounded-xl bg-primary/30 animate-pulse-slow" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-white tracking-wide leading-none">
                ARIA<span className="text-primary font-light">.core</span>
              </h1>
              <p className="text-[9px] text-muted-foreground uppercase tracking-[0.2em] mt-0.5 font-medium">Intelligence Platform</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close navigation menu" className="md:hidden p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="h-px mx-5 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          <div>
            <h2 className="px-3 text-[9px] font-semibold text-muted-foreground/60 uppercase tracking-[0.2em] mb-2">Intelligence</h2>
            <nav className="space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const active = location === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 group relative",
                      active
                        ? "text-white font-medium"
                        : "text-sidebar-foreground hover:text-white/90"
                    )}
                  >
                    {active && (
                      <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-xl"
                        style={{
                          background: 'linear-gradient(135deg, hsl(var(--primary) / 0.12), hsl(var(--primary) / 0.06))',
                          border: '1px solid hsl(var(--primary) / 0.15)',
                          boxShadow: '0 0 20px -5px hsl(var(--primary) / 0.15)',
                        }}
                        transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                      />
                    )}
                    {!active && (
                      <div className="absolute inset-0 rounded-xl bg-white/[0.02] opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                    <Icon className={cn(
                      "w-4 h-4 transition-colors relative z-10",
                      active ? "text-primary" : "text-muted-foreground/60 group-hover:text-white/60"
                    )} />
                    <span className="text-[13px] relative z-10">{item.label}</span>
                    {active && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary relative z-10"
                        style={{ boxShadow: '0 0 8px hsl(var(--primary)), 0 0 20px hsl(var(--primary) / 0.4)' }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="h-px mx-2 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />

          <div>
            <h2 className="px-3 text-[9px] font-semibold text-muted-foreground/60 uppercase tracking-[0.2em] mb-2">System</h2>
            <nav className="space-y-0.5">
              {CONTROL_ITEMS.map((item) => {
                const active = location === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 group relative",
                      active && !item.danger ? "text-white font-medium" : "",
                      active && item.danger ? "text-destructive font-medium" : "",
                      !active && item.danger ? "text-destructive/60 hover:text-destructive" : "",
                      !active && !item.danger ? "text-sidebar-foreground hover:text-white/90" : ""
                    )}
                  >
                    {active && (
                      <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-xl"
                        style={{
                          background: item.danger
                            ? 'linear-gradient(135deg, hsl(var(--destructive) / 0.12), hsl(var(--destructive) / 0.06))'
                            : 'linear-gradient(135deg, hsl(var(--primary) / 0.12), hsl(var(--primary) / 0.06))',
                          border: `1px solid ${item.danger ? 'hsl(var(--destructive) / 0.2)' : 'hsl(var(--primary) / 0.15)'}`,
                        }}
                        transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                      />
                    )}
                    <Icon className={cn("w-4 h-4 relative z-10",
                      active && !item.danger ? "text-primary" : "",
                      item.danger ? "text-destructive/70" : (!active && "text-muted-foreground/60 group-hover:text-white/60")
                    )} />
                    <span className="text-[13px] relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 mt-auto">
          <div className="h-px mb-4 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl glass-subtle">
            <div className="relative">
              <div className="w-2 h-2 rounded-full bg-success" />
              <div className="absolute inset-0 w-2 h-2 rounded-full bg-success animate-ping opacity-40" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold text-white/80">System Active</span>
              <span className="text-[9px] text-muted-foreground font-mono">uptime 148h 22m</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
