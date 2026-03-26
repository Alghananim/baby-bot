import { ReactNode, useState } from "react";
import { Sidebar } from "./Sidebar";
import { motion } from "framer-motion";
import { Menu } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/bot-core-bg.png`} 
          alt="" 
          className="w-full h-full object-cover opacity-30 mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background/95 to-background" />
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 blur-[150px] rounded-full translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-secondary/5 blur-[120px] rounded-full translate-y-1/3" />
      </div>

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 relative z-10 h-screen overflow-y-auto">
        <div className="md:hidden sticky top-0 z-30 p-4 flex items-center gap-3 bg-background/80 backdrop-blur-xl border-b border-border/50">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl bg-card/60 border border-white/10 text-white">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-lg text-white">ARIA<span className="text-primary font-light">.core</span></span>
        </div>
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="p-4 md:p-10 max-w-7xl mx-auto w-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
