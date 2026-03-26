import { motion, useAnimation } from "framer-motion";
import { useEffect, useCallback, useRef } from "react";

export type BabyMood = "happy" | "thinking" | "alert" | "sleeping" | "excited" | "analyzing" | "confident" | "concerned";

interface BabyBotProps {
  mood?: BabyMood;
  speaking?: boolean;
  className?: string;
}

export function BabyBot({ mood = "happy", speaking = false, className }: BabyBotProps) {
  const leftEyeCtrl = useAnimation();
  const rightEyeCtrl = useAnimation();
  const blinkTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const blink = useCallback(async () => {
    if (mood === "sleeping") return;
    await Promise.all([
      leftEyeCtrl.start({ scaleY: 0.05, transition: { duration: 0.08 } }),
      rightEyeCtrl.start({ scaleY: 0.05, transition: { duration: 0.08 } }),
    ]);
    await new Promise(r => setTimeout(r, 80));
    await Promise.all([
      leftEyeCtrl.start({ scaleY: 1, transition: { duration: 0.12 } }),
      rightEyeCtrl.start({ scaleY: 1, transition: { duration: 0.12 } }),
    ]);
  }, [leftEyeCtrl, rightEyeCtrl, mood]);

  useEffect(() => {
    const scheduleBlink = () => {
      const delay = 2500 + Math.random() * 3000;
      blinkTimeout.current = setTimeout(async () => {
        await blink();
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();
    return () => { if (blinkTimeout.current !== null) clearTimeout(blinkTimeout.current); };
  }, [blink]);

  const mouthPath = (() => {
    switch (mood) {
      case "happy": case "confident": return "M 90 128 Q 100 140 110 128";
      case "excited": return "M 87 126 Q 100 144 113 126";
      case "thinking": case "analyzing": return "M 95 130 Q 100 134 105 130";
      case "alert": case "concerned": return "M 93 130 Q 100 125 107 130";
      case "sleeping": return "M 93 131 Q 100 135 107 131";
      default: return "M 90 128 Q 100 140 110 128";
    }
  })();

  const eyeH = mood === "alert" ? 13 : mood === "sleeping" ? 2 : mood === "excited" ? 12 : 11;
  const eyeW = mood === "alert" ? 10 : 8;
  const pupilDx = mood === "thinking" || mood === "analyzing" ? -2 : 0;
  const pupilDy = mood === "thinking" || mood === "analyzing" ? -2 : 0;
  const lx = 88, rx = 112, ey = 114;

  const armLAngle = (() => {
    switch (mood) {
      case "excited": return -40;
      case "happy": case "confident": return -20;
      case "thinking": case "analyzing": return -15;
      default: return -10;
    }
  })();
  const armRAngle = (() => {
    switch (mood) {
      case "excited": return 40;
      case "thinking": case "analyzing": return 25;
      case "happy": case "confident": return 20;
      default: return 10;
    }
  })();

  return (
    <div className={className}>
      <motion.svg
        viewBox="0 0 200 280"
        className="w-full h-full"
        role="img"
        aria-label={`Baby Bot is ${mood}`}
        animate={mood === "sleeping" ? {} : { y: [0, -3, 0] }}
        transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
      >
        <defs>
          <radialGradient id="bb-body" cx="38%" cy="25%">
            <stop offset="0%" stopColor="hsl(338 90% 84%)" />
            <stop offset="35%" stopColor="hsl(338 78% 70%)" />
            <stop offset="100%" stopColor="hsl(338 62% 54%)" />
          </radialGradient>
          <radialGradient id="bb-belly" cx="50%" cy="35%">
            <stop offset="0%" stopColor="hsl(338 90% 86%)" />
            <stop offset="100%" stopColor="hsl(338 78% 70%)" />
          </radialGradient>
          <radialGradient id="bb-glow" cx="50%" cy="40%">
            <stop offset="0%" stopColor="hsl(338 76% 65% / 0.25)" />
            <stop offset="60%" stopColor="hsl(338 76% 65% / 0.05)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="bb-blush" cx="50%" cy="50%">
            <stop offset="0%" stopColor="hsl(350 95% 72% / 0.55)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="bb-shine" cx="35%" cy="22%">
            <stop offset="0%" stopColor="hsl(338 95% 92% / 0.4)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <linearGradient id="bb-leg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(338 70% 60%)" />
            <stop offset="100%" stopColor="hsl(338 60% 50%)" />
          </linearGradient>
          <linearGradient id="bb-shoe" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(338 55% 45%)" />
            <stop offset="100%" stopColor="hsl(338 50% 38%)" />
          </linearGradient>
        </defs>

        <motion.ellipse
          cx="100" cy="160" rx="90" ry="100"
          fill="url(#bb-glow)"
          animate={{ scale: speaking ? [1, 1.06, 1] : [1, 1.02, 1] }}
          transition={{ duration: speaking ? 1.5 : 5, ease: "easeInOut", repeat: Infinity }}
          style={{ transformOrigin: "100px 160px" }}
        />

        <motion.g
          animate={speaking
            ? { scale: [1, 1.015, 0.995, 1.01, 1] }
            : { scale: [1, 1.008, 1] }
          }
          transition={{ duration: speaking ? 1.2 : 4, ease: "easeInOut", repeat: Infinity }}
          style={{ transformOrigin: "100px 160px" }}
        >
          <motion.g
            animate={mood === "excited" ? { rotate: [0, 1.5, -1.5, 0.5, 0] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{ transformOrigin: "100px 160px" }}
          >
            <ellipse cx="82" cy="248" rx="14" ry="8" fill="url(#bb-shoe)" />
            <ellipse cx="118" cy="248" rx="14" ry="8" fill="url(#bb-shoe)" />
            <rect x="74" y="220" width="16" height="30" rx="8" fill="url(#bb-leg)" />
            <rect x="110" y="220" width="16" height="30" rx="8" fill="url(#bb-leg)" />

            <ellipse cx="100" cy="190" rx="42" ry="40" fill="url(#bb-body)" />
            <ellipse cx="100" cy="180" rx="38" ry="25" fill="url(#bb-belly)" opacity="0.5" />

            <motion.g
              animate={mood === "excited"
                ? { rotate: [armLAngle, armLAngle - 15, armLAngle] }
                : mood === "thinking" || mood === "analyzing"
                  ? { rotate: [armLAngle, armLAngle - 5, armLAngle] }
                  : {}
              }
              transition={{ duration: mood === "excited" ? 0.6 : 2, repeat: Infinity }}
              style={{ transformOrigin: "65px 170px" }}
            >
              <ellipse cx="55" cy="185" rx="10" ry="16" fill="url(#bb-body)" transform="rotate(-15 55 185)" />
              <circle cx="50" cy="198" r="7" fill="url(#bb-body)" />
            </motion.g>

            <motion.g
              animate={mood === "excited"
                ? { rotate: [armRAngle, armRAngle + 15, armRAngle] }
                : mood === "thinking" || mood === "analyzing"
                  ? { rotate: [armRAngle, armRAngle + 8, armRAngle] }
                  : {}
              }
              transition={{ duration: mood === "excited" ? 0.6 : 2.5, repeat: Infinity }}
              style={{ transformOrigin: "135px 170px" }}
            >
              <ellipse cx="145" cy="185" rx="10" ry="16" fill="url(#bb-body)" transform="rotate(15 145 185)" />
              <circle cx="150" cy="198" r="7" fill="url(#bb-body)" />
            </motion.g>

            <ellipse cx="100" cy="108" rx="40" ry="38" fill="url(#bb-body)" />

            <ellipse cx="92" cy="82" rx="7" ry="5" fill="url(#bb-body)" transform="rotate(-18 92 82)" />
            <ellipse cx="108" cy="82" rx="7" ry="5" fill="url(#bb-body)" transform="rotate(18 108 82)" />

            <ellipse cx="90" cy="100" rx="20" ry="15" fill="url(#bb-shine)" />

            <motion.g animate={leftEyeCtrl} style={{ transformOrigin: `${lx}px ${ey}px` }}>
              <ellipse cx={lx} cy={ey} rx={eyeW} ry={eyeH} fill="white" />
              <ellipse cx={lx + pupilDx} cy={ey + pupilDy} rx={eyeW * 0.5} ry={eyeH * 0.5} fill="hsl(320 40% 12%)" />
              <circle cx={lx - 2 + pupilDx} cy={ey - 4 + pupilDy} r="2.5" fill="white" opacity="0.95" />
              <circle cx={lx + 1.5 + pupilDx} cy={ey - 1.5 + pupilDy} r="1.2" fill="white" opacity="0.5" />
            </motion.g>

            <motion.g animate={rightEyeCtrl} style={{ transformOrigin: `${rx}px ${ey}px` }}>
              <ellipse cx={rx} cy={ey} rx={eyeW} ry={eyeH} fill="white" />
              <ellipse cx={rx + pupilDx} cy={ey + pupilDy} rx={eyeW * 0.5} ry={eyeH * 0.5} fill="hsl(320 40% 12%)" />
              <circle cx={rx - 2 + pupilDx} cy={ey - 4 + pupilDy} r="2.5" fill="white" opacity="0.95" />
              <circle cx={rx + 1.5 + pupilDx} cy={ey - 1.5 + pupilDy} r="1.2" fill="white" opacity="0.5" />
            </motion.g>

            {mood === "sleeping" && (
              <>
                <line x1={lx - 6} y1={ey} x2={lx + 6} y2={ey} stroke="hsl(320 40% 18%)" strokeWidth="2" strokeLinecap="round" />
                <line x1={rx - 6} y1={ey} x2={rx + 6} y2={ey} stroke="hsl(320 40% 18%)" strokeWidth="2" strokeLinecap="round" />
              </>
            )}

            <ellipse cx="73" cy="124" rx="9" ry="6" fill="url(#bb-blush)" />
            <ellipse cx="127" cy="124" rx="9" ry="6" fill="url(#bb-blush)" />

            {speaking ? (
              <motion.path
                key="mouth-speak"
                d={mouthPath}
                fill="none" stroke="hsl(320 40% 20%)" strokeWidth="2.2" strokeLinecap="round"
                animate={{ d: [mouthPath, "M 93 130 Q 100 138 107 130", "M 95 131 Q 100 134 105 131", mouthPath] }}
                transition={{ duration: 0.6, ease: "easeInOut", repeat: Infinity }}
              />
            ) : (
              <path d={mouthPath} fill="none" stroke="hsl(320 40% 20%)" strokeWidth="2.2" strokeLinecap="round" />
            )}
          </motion.g>
        </motion.g>

        {(mood === "thinking" || mood === "analyzing") && [0, 1, 2].map(i => (
          <motion.circle
            key={i}
            cx={138 + i * 9} cy={78 - i * 9}
            r={2 + i * 1.2}
            fill="hsl(var(--primary) / 0.3)"
            animate={{ opacity: [0, 0.6, 0], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 2, delay: i * 0.4, repeat: Infinity }}
          />
        ))}

        {mood === "alert" && (
          <motion.text x="135" y="82" fill="hsl(var(--warning))" fontSize="16" fontWeight="bold"
            animate={{ opacity: [0.4, 1, 0.4], y: [82, 78, 82] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >!</motion.text>
        )}

        {mood === "sleeping" && (
          <motion.text x="128" y="88" fill="hsl(var(--primary) / 0.4)" fontSize="12" fontWeight="bold"
            animate={{ opacity: [0.2, 0.6, 0.2], y: [88, 78, 88] }}
            transition={{ duration: 3, repeat: Infinity }}
          >z z z</motion.text>
        )}

        {mood === "confident" && (
          <motion.text x="130" y="85" fill="hsl(var(--success) / 0.6)" fontSize="14"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          >✓</motion.text>
        )}

        {speaking && [0, 1].map(i => (
          <motion.circle
            key={`w-${i}`} cx="100" cy="150" r="50" fill="none"
            stroke="hsl(var(--primary))" strokeWidth="0.6"
            animate={{ scale: [1, 1.5], opacity: [0.15, 0] }}
            transition={{ duration: 1.8, delay: i * 0.8, repeat: Infinity, ease: "easeOut" }}
            style={{ transformOrigin: "100px 150px" }}
          />
        ))}
      </motion.svg>
    </div>
  );
}
