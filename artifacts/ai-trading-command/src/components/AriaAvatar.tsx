import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { BotStateMood } from "@workspace/api-client-react";
import { useMemo } from "react";

interface AriaAvatarProps {
  mood?: BotStateMood | string;
  size?: "sm" | "md" | "lg" | "xl" | "hero";
  className?: string;
  speaking?: boolean;
}

const MOOD_THEMES = {
  calm: { h: 330, s: 85, l: 56 },
  focused: { h: 330, s: 85, l: 56 },
  alert: { h: 38, s: 95, l: 52 },
  cautious: { h: 38, s: 95, l: 52 },
  defensive: { h: 348, s: 85, l: 52 },
  excited: { h: 330, s: 90, l: 60 },
  frozen: { h: 210, s: 80, l: 60 },
} as const;

export function AriaAvatar({ mood = "calm", size = "md", className, speaking = false }: AriaAvatarProps) {
  const sizeMap = {
    sm: { container: "w-14 h-14", rings: 3, particles: 2 },
    md: { container: "w-28 h-28", rings: 4, particles: 3 },
    lg: { container: "w-48 h-48", rings: 5, particles: 4 },
    xl: { container: "w-64 h-64", rings: 5, particles: 5 },
    hero: { container: "w-72 h-72 md:w-80 md:h-80", rings: 6, particles: 6 },
  };

  const s = sizeMap[size];
  const theme = MOOD_THEMES[mood as keyof typeof MOOD_THEMES] || MOOD_THEMES.calm;
  const isFrozen = mood === "frozen";
  const hsl = `${theme.h} ${theme.s}% ${theme.l}%`;
  const hslBright = `${theme.h} ${theme.s}% ${Math.min(theme.l + 25, 90)}%`;
  const hslDark = `${theme.h} ${Math.max(theme.s - 15, 30)}% ${Math.max(theme.l - 15, 20)}%`;

  const particles = useMemo(() => {
    return Array.from({ length: s.particles }).map((_, i) => ({
      startAngle: (360 / s.particles) * i,
      delay: i * 0.7,
      duration: 3.5 + i * 0.6,
      distance: 36 + i * 5,
    }));
  }, [s.particles]);

  return (
    <div className={cn("relative flex items-center justify-center", s.container, className)}>
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 200">
        <defs>
          <radialGradient id={`core-g-${mood}`} cx="40%" cy="35%">
            <stop offset="0%" stopColor={`hsl(${hslBright})`} />
            <stop offset="50%" stopColor={`hsl(${hsl})`} />
            <stop offset="100%" stopColor={`hsl(${hslDark})`} />
          </radialGradient>
          <radialGradient id={`glow-g-${mood}`} cx="50%" cy="50%">
            <stop offset="0%" stopColor={`hsl(${hsl} / 0.45)`} />
            <stop offset="55%" stopColor={`hsl(${hsl} / 0.12)`} />
            <stop offset="100%" stopColor={`hsl(${hsl} / 0)`} />
          </radialGradient>
          <filter id="ab-lg"><feGaussianBlur stdDeviation="12" /></filter>
          <filter id="ab-md"><feGaussianBlur stdDeviation="6" /></filter>
          <filter id="ab-sm"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>

        <motion.g
          style={{ transformOrigin: "100px 100px" }}
          animate={isFrozen ? {} : {
            scale: speaking ? [0.92, 1.06, 0.92] : [0.96, 1.02, 0.96],
            opacity: [0.4, 0.7, 0.4],
          }}
          transition={{ duration: speaking ? 1.5 : 5, ease: "easeInOut", repeat: Infinity }}
        >
          <circle cx="100" cy="100" r="90" fill={`url(#glow-g-${mood})`} filter="url(#ab-lg)" />
        </motion.g>

        {Array.from({ length: s.rings }).map((_, i) => {
          const radius = 35 + i * 12;
          const opacity = 0.12 - i * 0.015;
          return (
            <motion.circle
              key={`ring-${i}`}
              cx="100" cy="100" r={radius}
              fill="none"
              stroke={`hsl(${hsl} / ${Math.max(opacity, 0.03)})`}
              strokeWidth={i === 0 ? 1.5 : 0.8}
              strokeDasharray={i % 2 === 0 ? "4 8" : "2 12"}
              animate={isFrozen ? {} : {
                rotate: i % 2 === 0 ? [0, 360] : [360, 0],
              }}
              transition={{ duration: 25 + i * 8, ease: "linear", repeat: Infinity }}
              style={{ transformOrigin: "100px 100px" }}
            />
          );
        })}

        <motion.g
          style={{ transformOrigin: "100px 100px" }}
          animate={isFrozen ? {} : {
            scale: speaking ? [0.9, 1.15, 0.9] : [0.95, 1.05, 0.95],
          }}
          transition={{ duration: speaking ? 1 : 4, ease: "easeInOut", repeat: Infinity }}
        >
          <circle cx="100" cy="100" r="30" fill={`hsl(${hsl} / 0.2)`} filter="url(#ab-md)" />
        </motion.g>

        <motion.g
          style={{ transformOrigin: "100px 100px" }}
          animate={isFrozen ? {} : {
            scale: speaking ? [0.9, 1.15, 0.9, 1.08, 0.9] : [0.95, 1.05, 0.95],
          }}
          transition={{ duration: speaking ? 1.2 : 4, ease: "easeInOut", repeat: Infinity }}
        >
          <circle cx="100" cy="100" r="22" fill={`url(#core-g-${mood})`} />
        </motion.g>

        <circle cx="92" cy="90" r="8" fill="white" opacity="0.2" filter="url(#ab-sm)" />
        <circle cx="90" cy="88" r="4" fill="white" opacity="0.3" />

        <motion.g
          style={{ transformOrigin: "100px 100px" }}
          animate={isFrozen ? {} : {
            scale: speaking ? [0.92, 1.12, 0.92] : [0.96, 1.04, 0.96],
            opacity: [0.08, 0.18, 0.08],
          }}
          transition={{ duration: speaking ? 1.5 : 4, ease: "easeInOut", repeat: Infinity }}
        >
          <circle cx="100" cy="100" r="24" fill="none" stroke="white" strokeWidth="0.5" />
        </motion.g>

        {!isFrozen && particles.map((p, i) => {
          const r1 = p.distance - 8;
          const r2 = p.distance;
          const r3 = p.distance - 4;
          const a1 = (p.startAngle * Math.PI) / 180;
          const a2 = ((p.startAngle + 60) * Math.PI) / 180;
          const a3 = ((p.startAngle + 120) * Math.PI) / 180;

          const x1 = Math.cos(a1) * r1;
          const y1 = Math.sin(a1) * r1;
          const x2 = Math.cos(a2) * r2;
          const y2 = Math.sin(a2) * r2;
          const x3 = Math.cos(a3) * r3;
          const y3 = Math.sin(a3) * r3;

          return (
            <motion.circle
              key={`p-${i}`}
              cx="100"
              cy="100"
              r="2"
              fill={`hsl(${hsl})`}
              animate={{
                x: [x1, x2, x3],
                y: [y1, y2, y3],
                opacity: [0, 0.65, 0],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: "easeInOut",
                repeat: Infinity,
              }}
            />
          );
        })}

        {!isFrozen && speaking && [0, 1, 2].map(i => (
          <motion.g key={`sp-${i}`} style={{ transformOrigin: "100px 100px" }}>
            <motion.circle
              cx="100" cy="100" r="22"
              fill="none"
              stroke={`hsl(${hsl})`}
              strokeWidth="1"
              animate={{
                scale: [1, 2.8],
                opacity: [0.35, 0],
              }}
              transition={{
                duration: 2,
                delay: i * 0.6,
                ease: "easeOut",
                repeat: Infinity,
              }}
              style={{ transformOrigin: "100px 100px" }}
            />
          </motion.g>
        ))}
      </svg>

      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: '55%',
          height: '55%',
          background: `radial-gradient(circle, hsl(${hsl} / 0.25) 0%, transparent 70%)`,
          filter: 'blur(20px)',
        }}
      />
    </div>
  );
}
