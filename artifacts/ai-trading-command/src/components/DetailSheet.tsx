import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useCallback } from "react";

interface DetailSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon: React.ElementType;
  iconColor: string;
  children: React.ReactNode;
}

export function DetailSheet({ open, onClose, title, icon: Icon, iconColor, children }: DetailSheetProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
  }, [onClose]);

  useEffect(() => {
    if (open) {
      previousFocus.current = document.activeElement as HTMLElement;
      document.addEventListener("keydown", handleKeyDown);
      setTimeout(() => closeRef.current?.focus(), 100);
      return () => { document.removeEventListener("keydown", handleKeyDown); };
    }
    previousFocus.current?.focus();
    return undefined;
  }, [open, handleKeyDown]);

  if (!open) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-sheet-title"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="fixed bottom-0 left-0 right-0 z-50 max-h-[75vh] rounded-t-3xl overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, hsl(320 25% 12%) 0%, hsl(320 30% 8%) 100%)',
          border: '1px solid hsl(var(--primary) / 0.1)',
          borderBottom: 'none',
        }}
      >
        <div className="w-10 h-1 bg-white/15 rounded-full mx-auto mt-3" />

        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${iconColor}`}>
              <Icon className="w-4 h-4 text-white" />
            </div>
            <h2 id="detail-sheet-title" className="font-display font-bold text-lg text-white">{title}</h2>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close details"
            className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4 text-white/60" />
          </button>
        </div>

        <div className="px-5 pb-8 overflow-y-auto max-h-[60vh] space-y-3">
          {children}
        </div>
      </motion.div>
    </>
  );
}

interface DetailRowProps {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
  positive?: boolean;
  negative?: boolean;
}

export function DetailRow({ label, value, sub, accent, positive, negative }: DetailRowProps) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0">
      <div>
        <p className="text-xs text-white/50 font-medium">{label}</p>
        {sub && <p className="text-[10px] text-white/30 mt-0.5">{sub}</p>}
      </div>
      <span className={`text-sm font-bold font-display ${
        accent ? 'text-primary' :
        positive ? 'text-emerald-400' :
        negative ? 'text-red-400' :
        'text-white'
      }`}>
        {value}
      </span>
    </div>
  );
}

export function DetailText({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-white/60 leading-relaxed">{children}</p>;
}

export function DetailBadge({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "success" | "warning" | "danger" }) {
  const colors = {
    default: "bg-white/5 text-white/70",
    success: "bg-emerald-500/15 text-emerald-400",
    warning: "bg-amber-500/15 text-amber-400",
    danger: "bg-red-500/15 text-red-400",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${colors[variant]}`}>
      {children}
    </span>
  );
}

export function DetailCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl bg-white/[0.03] border border-white/[0.04] p-3.5 ${className}`}>
      {children}
    </div>
  );
}
