import { Link, useLocation } from "wouter";
import { 
  Activity, Brain, LayoutDashboard, ListOrdered, 
  Database, LineChart, FileText, GraduationCap, 
  Bell, TrendingUp, Sliders, Settings, AlertTriangle, X
} from "lucide-react";
import { cn } from "@/lib/utils";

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
      {open && (
        <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={onClose} />
      )}
      <aside className={cn(
        "fixed md:sticky top-0 left-0 z-50 w-72 h-screen border-r border-sidebar-border bg-sidebar/95 backdrop-blur-2xl flex flex-col flex-shrink-0 transition-transform duration-300",
        open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-display font-bold text-xl text-white tracking-wide">ARIA<span className="text-primary font-light">.core</span></h1>
          </div>
          <button onClick={onClose} className="md:hidden p-1 rounded-lg hover:bg-white/10 text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-8">
          <div>
            <h2 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Intelligence</h2>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = location === item.href;
                const Icon = item.icon;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                      active 
                        ? "bg-primary/10 text-primary font-medium shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] border border-primary/20" 
                        : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-white"
                    )}
                  >
                    <Icon className={cn("w-5 h-5 transition-colors", active ? "text-primary" : "text-muted-foreground group-hover:text-white")} />
                    {item.label}
                    {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_10px_hsl(var(--primary))]" />}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <h2 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">System</h2>
            <nav className="space-y-1">
              {CONTROL_ITEMS.map((item) => {
                const active = location === item.href;
                const Icon = item.icon;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                      active && !item.danger ? "bg-primary/10 text-primary font-medium border border-primary/20" : "",
                      active && item.danger ? "bg-destructive/20 text-destructive font-medium border border-destructive/30 shadow-[0_0_15px_hsl(var(--destructive)/0.2)]" : "",
                      !active && item.danger ? "text-destructive/80 hover:bg-destructive/10 hover:text-destructive" : "",
                      !active && !item.danger ? "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-white" : ""
                    )}
                  >
                    <Icon className={cn("w-5 h-5", 
                      active && !item.danger ? "text-primary" : "",
                      item.danger ? "text-destructive" : (!active && "text-muted-foreground group-hover:text-white")
                    )} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
        
        <div className="p-4 mt-auto border-t border-sidebar-border/50">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-black/20 border border-white/5">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse shadow-[0_0_8px_hsl(var(--success))]" />
            <div className="flex flex-col">
              <span className="text-xs font-medium text-white">System Active</span>
              <span className="text-[10px] text-muted-foreground">Uptime: 148h 22m</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
