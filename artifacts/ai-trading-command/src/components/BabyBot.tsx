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
      case "happy": case "confident": return "M 85 148 Q 100 164 115 148";
      case "excited": return "M 82 145 Q 100 172 118 145";
      case "thinking": case "analyzing": return "M 93 150 Q 100 155 107 150";
      case "alert": case "concerned": return "M 90 148 Q 100 142 110 148";
      case "sleeping": return "M 90 150 Q 100 155 110 150";
      default: return "M 85 148 Q 100 164 115 148";
    }
  })();

  const eyeH = mood === "alert" ? 18 : mood === "sleeping" ? 3 : 16;
  const eyeW = mood === "alert" ? 13 : 11;
  const pupilDx = mood === "thinking" || mood === "analyzing" ? -3 : 0;
  const pupilDy = mood === "thinking" || mood === "analyzing" ? -3 : mood === "alert" ? -1 : 0;

  const leftEyeX = 82;
  const rightEyeX = 118;
  const eyeY = 105;

  return (
    <div className={className}>
      <motion.svg
        viewBox="0 0 200 290"
        className="w-full h-full"
        role="img"
        aria-label={`Baby Bot is ${mood}`}
        animate={mood === "sleeping" ? {} : { y: [0, -4, 0] }}
        transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
      >
        <defs>
          <radialGradient id="bb-body" cx="38%" cy="28%">
            <stop offset="0%" stopColor="hsl(338 90% 84%)" />
            <stop offset="35%" stopColor="hsl(338 78% 70%)" />
            <stop offset="100%" stopColor="hsl(338 65% 55%)" />
          </radialGradient>
          <radialGradient id="bb-glow" cx="50%" cy="50%">
            <stop offset="0%" stopColor="hsl(338 76% 65% / 0.3)" />
            <stop offset="60%" stopColor="hsl(338 76% 65% / 0.06)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="bb-blush" cx="50%" cy="50%">
            <stop offset="0%" stopColor="hsl(350 95% 72% / 0.6)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="bb-shine" cx="35%" cy="25%">
            <stop offset="0%" stopColor="hsl(338 95% 92% / 0.45)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="bb-belly-light" cx="50%" cy="30%">
            <stop offset="0%" stopColor="hsl(338 90% 82% / 0.4)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        <motion.circle
          cx="100" cy="140" r="100"
          fill="url(#bb-glow)"
          animate={{ scale: speaking ? [1, 1.08, 1] : [1, 1.03, 1] }}
          transition={{ duration: speaking ? 1.5 : 5, ease: "easeInOut", repeat: Infinity }}
          style={{ transformOrigin: "100px 140px" }}
        />

        <motion.g
          animate={speaking
            ? { scale: [1, 1.02, 0.99, 1.01, 1] }
            : { scale: [1, 1.01, 1] }
          }
          transition={{ duration: speaking ? 1.2 : 4, ease: "easeInOut", repeat: Infinity }}
          style={{ transformOrigin: "100px 150px" }}
        >
          <motion.g
            animate={mood === "excited" ? { rotate: [0, 2, -2, 1, 0] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{ transformOrigin: "100px 140px" }}
          >
            <ellipse cx="84" cy="262" rx="16" ry="10" fill="url(#bb-body)" />
            <ellipse cx="116" cy="262" rx="16" ry="10" fill="url(#bb-body)" />

            <ellipse cx="84" cy="245" rx="14" ry="20" fill="url(#bb-body)" />
            <ellipse cx="116" cy="245" rx="14" ry="20" fill="url(#bb-body)" />

            <ellipse cx="100" cy="200" rx="46" ry="42" fill="url(#bb-body)" />
            <ellipse cx="100" cy="192" rx="38" ry="22" fill="url(#bb-belly-light)" />

            <motion.g
              animate={mood === "excited"
                ? { rotate: [-25, -45, -25] }
                : mood === "thinking" || mood === "analyzing"
                  ? { rotate: [-20, -28, -20] }
                  : { rotate: [-15, -18, -15] }
              }
              transition={{ duration: mood === "excited" ? 0.6 : 2.5, repeat: Infinity }}
              style={{ transformOrigin: "60px 185px" }}
            >
              <ellipse cx="50" cy="195" rx="10" ry="16" fill="url(#bb-body)" transform="rotate(-20 50 195)" />
              <circle cx="44" cy="208" r="7" fill="url(#bb-body)" />
            </motion.g>

            <motion.g
              animate={mood === "excited"
                ? { rotate: [25, 45, 25] }
                : mood === "thinking" || mood === "analyzing"
                  ? { rotate: [20, 30, 20] }
                  : { rotate: [15, 18, 15] }
              }
              transition={{ duration: mood === "excited" ? 0.6 : 2.5, repeat: Infinity }}
              style={{ transformOrigin: "140px 185px" }}
            >
              <ellipse cx="150" cy="195" rx="10" ry="16" fill="url(#bb-body)" transform="rotate(20 150 195)" />
              <circle cx="156" cy="208" r="7" fill="url(#bb-body)" />
            </motion.g>

            <ellipse cx="100" cy="118" rx="54" ry="50" fill="url(#bb-body)" />
            <ellipse cx="100" cy="102" rx="50" ry="48" fill="url(#bb-body)" />

            <ellipse cx="90" cy="68" rx="9" ry="7" fill="url(#bb-body)" transform="rotate(-20 90 68)" />
            <ellipse cx="110" cy="68" rx="9" ry="7" fill="url(#bb-body)" transform="rotate(20 110 68)" />

            <ellipse cx="85" cy="90" rx="26" ry="20" fill="url(#bb-shine)" />

            <motion.g
              animate={leftEyeCtrl}
              style={{ transformOrigin: `${leftEyeX}px ${eyeY}px` }}
            >
              <ellipse cx={leftEyeX} cy={eyeY} rx={eyeW} ry={eyeH} fill="white" />
              <ellipse
                cx={leftEyeX + pupilDx}
                cy={eyeY + pupilDy}
                rx={eyeW * 0.5}
                ry={eyeH * 0.55}
                fill="hsl(320 40% 12%)"
              />
              <circle cx={leftEyeX - 2 + pupilDx} cy={eyeY - 5 + pupilDy} r="3" fill="white" opacity="0.95" />
              <circle cx={leftEyeX + 2 + pupilDx} cy={eyeY - 2 + pupilDy} r="1.5" fill="white" opacity="0.6" />
            </motion.g>

            <motion.g
              animate={rightEyeCtrl}
              style={{ transformOrigin: `${rightEyeX}px ${eyeY}px` }}
            >
              <ellipse cx={rightEyeX} cy={eyeY} rx={eyeW} ry={eyeH} fill="white" />
              <ellipse
                cx={rightEyeX + pupilDx}
                cy={eyeY + pupilDy}
                rx={eyeW * 0.5}
                ry={eyeH * 0.55}
                fill="hsl(320 40% 12%)"
              />
              <circle cx={rightEyeX - 2 + pupilDx} cy={eyeY - 5 + pupilDy} r="3" fill="white" opacity="0.95" />
              <circle cx={rightEyeX + 2 + pupilDx} cy={eyeY - 2 + pupilDy} r="1.5" fill="white" opacity="0.6" />
            </motion.g>

            {mood === "sleeping" && (
              <>
                <line x1="72" y1={eyeY} x2="92" y2={eyeY} stroke="hsl(320 40% 18%)" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="108" y1={eyeY} x2="128" y2={eyeY} stroke="hsl(320 40% 18%)" strokeWidth="2.5" strokeLinecap="round" />
              </>
            )}

            <ellipse cx="64" cy="122" rx="12" ry="8" fill="url(#bb-blush)" />
            <ellipse cx="136" cy="122" rx="12" ry="8" fill="url(#bb-blush)" />

            {speaking ? (
              <motion.path
                key="mouth-speaking"
                d={mouthPath}
                fill="none"
                stroke="hsl(320 40% 20%)"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{
                  d: [
                    mouthPath,
                    "M 90 148 Q 100 160 110 148",
                    "M 93 150 Q 100 154 107 150",
                    mouthPath,
                  ]
                }}
                transition={{ duration: 0.6, ease: "easeInOut", repeat: Infinity }}
              />
            ) : (
              <path
                d={mouthPath}
                fill="none"
                stroke="hsl(320 40% 20%)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
          </motion.g>
        </motion.g>

        {(mood === "thinking" || mood === "analyzing") && (
          <>
            {[0, 1, 2].map(i => (
              <motion.circle
                key={i}
                cx={145 + i * 10}
                cy={62 - i * 10}
                r={2.5 + i * 1.5}
                fill="hsl(var(--primary) / 0.3)"
                animate={{ opacity: [0, 0.6, 0], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 2, delay: i * 0.4, repeat: Infinity }}
              />
            ))}
          </>
        )}

        {mood === "alert" && (
          <motion.text
            x="136" y="70"
            fill="hsl(var(--warning))"
            fontSize="18"
            fontWeight="bold"
            animate={{ opacity: [0.4, 1, 0.4], y: [70, 66, 70] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >!</motion.text>
        )}

        {mood === "sleeping" && (
          <motion.text
            x="132" y="78"
            fill="hsl(var(--primary) / 0.4)"
            fontSize="14"
            fontFamily="var(--font-display)"
            fontWeight="bold"
            animate={{ opacity: [0.2, 0.6, 0.2], y: [78, 68, 78] }}
            transition={{ duration: 3, repeat: Infinity }}
          >z z z</motion.text>
        )}

        {mood === "confident" && (
          <motion.text
            x="140" y="72"
            fill="hsl(var(--success) / 0.5)"
            fontSize="16"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          >✓</motion.text>
        )}

        {speaking && [0, 1].map(i => (
          <motion.circle
            key={`w-${i}`}
            cx="100" cy="130"
            r="60"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="0.8"
            animate={{ scale: [1, 1.5], opacity: [0.2, 0] }}
            transition={{ duration: 1.8, delay: i * 0.8, repeat: Infinity, ease: "easeOut" }}
            style={{ transformOrigin: "100px 130px" }}
          />
        ))}
      </motion.svg>
    </div>
  );
}
