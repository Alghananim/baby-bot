import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { BotStateMood } from "@workspace/api-client-react";

interface AriaAvatarProps {
  mood?: BotStateMood | string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  speaking?: boolean;
}

export function AriaAvatar({ mood = "calm", size = "md", className, speaking = false }: AriaAvatarProps) {
  const sizeClasses = {
    sm: "w-12 h-12",
    md: "w-24 h-24",
    lg: "w-48 h-48",
    xl: "w-64 h-64",
  };

  const getMoodColors = () => {
    switch (mood) {
      case "calm":
      case "focused":
        return {
          core: "bg-primary",
          glow: "shadow-[0_0_40px_hsl(var(--primary)/0.4)]",
          ring: "border-primary/30",
          particle: "bg-primary/50",
        };
      case "alert":
      case "cautious":
        return {
          core: "bg-warning",
          glow: "shadow-[0_0_40px_hsl(var(--warning)/0.4)]",
          ring: "border-warning/30",
          particle: "bg-warning/50",
        };
      case "defensive":
        return {
          core: "bg-destructive",
          glow: "shadow-[0_0_40px_hsl(var(--destructive)/0.4)]",
          ring: "border-destructive/30",
          particle: "bg-destructive/50",
        };
      case "excited":
        return {
          core: "bg-accent",
          glow: "shadow-[0_0_60px_hsl(var(--accent)/0.6)]",
          ring: "border-accent/50",
          particle: "bg-accent/80",
        };
      case "frozen":
        return {
          core: "bg-blue-400",
          glow: "shadow-[0_0_20px_rgba(96,165,250,0.4)]",
          ring: "border-blue-400/30",
          particle: "bg-blue-400/50",
        };
      default:
        return {
          core: "bg-primary",
          glow: "shadow-[0_0_40px_hsl(var(--primary)/0.4)]",
          ring: "border-primary/30",
          particle: "bg-primary/50",
        };
    }
  };

  const colors = getMoodColors();
  
  // Animation variants
  const coreAnimation = mood === "frozen" ? {} : {
    scale: speaking ? [1, 1.1, 1, 1.05, 1] : [1, 1.02, 1],
    opacity: [0.9, 1, 0.9],
    transition: {
      duration: speaking ? 1.5 : 4,
      ease: "easeInOut",
      repeat: Infinity,
    }
  };

  const ringAnimation = mood === "frozen" ? {} : {
    scale: speaking ? [1, 1.2, 1] : [1, 1.05, 1],
    rotate: [0, 90, 180, 270, 360],
    transition: {
      scale: { duration: speaking ? 1 : 3, ease: "easeInOut", repeat: Infinity },
      rotate: { duration: 20, ease: "linear", repeat: Infinity }
    }
  };

  return (
    <div className={cn("relative flex items-center justify-center", sizeClasses[size], className)}>
      {/* Outer Ring */}
      <motion.div
        animate={ringAnimation}
        className={cn("absolute inset-0 rounded-full border border-dashed opacity-50", colors.ring)}
      />
      
      {/* Middle Ring */}
      <motion.div
        animate={{
          rotate: [360, 0],
          scale: [1, 1.03, 1]
        }}
        transition={{
          rotate: { duration: 15, ease: "linear", repeat: Infinity },
          scale: { duration: 5, ease: "easeInOut", repeat: Infinity }
        }}
        className={cn("absolute inset-2 rounded-full border border-dotted opacity-30", colors.ring)}
      />

      {/* Glow Backdrop */}
      <div className={cn("absolute inset-4 rounded-full blur-xl opacity-60", colors.core)} />

      {/* Core Sphere */}
      <motion.div
        animate={coreAnimation}
        className={cn(
          "relative w-1/2 h-1/2 rounded-full z-10",
          colors.core,
          colors.glow,
          "bg-gradient-to-br from-white/40 to-transparent",
          "backdrop-blur-sm border border-white/20"
        )}
      >
        {/* Inner core detail */}
        <div className="absolute inset-1 rounded-full bg-black/20 blur-sm" />
        <div className="absolute inset-2 rounded-full bg-white/30" />
      </motion.div>

      {/* Floating Particles */}
      {!["frozen"].includes(mood) && Array.from({ length: 3 }).map((_, i) => (
        <motion.div
          key={i}
          animate={{
            y: [-10, 10, -10],
            x: [-5, 5, -5],
            opacity: [0, 1, 0],
            scale: [0.5, 1, 0.5]
          }}
          transition={{
            duration: 3 + i,
            delay: i * 0.5,
            ease: "easeInOut",
            repeat: Infinity,
          }}
          className={cn(
            "absolute w-1.5 h-1.5 rounded-full z-20",
            colors.particle,
            i === 0 ? "top-1/4 right-1/4" : i === 1 ? "bottom-1/4 left-1/4" : "top-1/2 left-1/4"
          )}
        />
      ))}
    </div>
  );
}
