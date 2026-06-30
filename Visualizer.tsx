import React, { useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";

type VisualizerState = "idle" | "listening" | "processing" | "speaking";

interface VisualizerProps {
  state: VisualizerState;
  persona: "Zoya" | "Aira" | "Sabih";
  themeName?: "cyberpunk" | "minimal" | "glass" | "matrix" | "aurora" | "space" | "sunset" | "midnight" | "forest" | "neon-gold" | "crimson" | "royal" | "custom";
  customTheme?: { primary: string, secondary: string, accent: string };
}

export default function Visualizer({ state, persona, themeName = "cyberpunk", customTheme }: VisualizerProps) {
  const isMinimal = themeName === "minimal";
  const isMatrix = themeName === "matrix";
  const isGlass = themeName === "glass";
  const isAurora = themeName === "aurora";
  const isSpace = themeName === "space";
  const isSunset = themeName === "sunset";
  const isMidnight = themeName === "midnight";
  const isForest = themeName === "forest";
  const isNeonGold = themeName === "neon-gold";
  const isCrimson = themeName === "crimson";
  const isRoyal = themeName === "royal";
  const isCustom = themeName === "custom";

  // Dynamic spring and transition configuration to guarantee 100% smooth transitions
  const smoothTransition = useMemo(() => ({
    type: "spring",
    stiffness: 80,
    damping: 15,
    mass: 1
  }), []);

  const getTheme = () => {
    const isAira = persona === "Aira";
    const isSabih = persona === "Sabih";
    
    if (isMinimal) {
      if (state === "idle") return { color: "rgba(255, 255, 255, 0.2)", glow: "shadow-white/10", border: "border-white/20", rawColor: "rgba(255, 255, 255, 0.2)" };
      return { 
        color: isAira ? "rgba(244, 63, 94, 0.8)" : isSabih ? "rgba(234, 179, 8, 0.8)" : "rgba(255, 255, 255, 0.9)", 
        glow: isAira ? "shadow-rose-500/40" : isSabih ? "shadow-amber-500/40" : "shadow-white/40", 
        border: "border-white/40",
        rawColor: isAira ? "#f43f5e" : isSabih ? "#eab308" : "#ffffff"
      };
    }

    if (isMatrix) {
      return { 
        color: "rgba(34, 197, 94, 1)", 
        glow: "shadow-green-500/80", 
        border: "border-green-500",
        rawColor: "#22c55e"
      };
    }

    if (isGlass) {
      return { 
        color: "rgba(255, 255, 255, 0.4)", 
        glow: "shadow-white/20", 
        border: "border-white/30",
        rawColor: "rgba(255, 255, 255, 0.5)"
      };
    }

    if (isAurora) {
      return { 
        color: "rgba(45, 212, 191, 0.8)", 
        glow: "shadow-teal-500/50", 
        border: "border-teal-400",
        rawColor: "#2dd4bf"
      };
    }

    if (isSpace) {
      return { 
        color: "rgba(139, 92, 246, 0.8)", 
        glow: "shadow-purple-500/50", 
        border: "border-purple-400",
        rawColor: "#8b5cf6"
      };
    }

    if (isSunset) {
      return { color: "rgba(249, 115, 22, 1)", glow: "shadow-orange-500/50", border: "border-orange-400", rawColor: "#f97316" };
    }
    if (isMidnight) {
      return { color: "rgba(99, 102, 241, 1)", glow: "shadow-indigo-500/50", border: "border-indigo-400", rawColor: "#6366f1" };
    }
    if (isForest) {
      return { color: "rgba(16, 185, 129, 1)", glow: "shadow-emerald-500/50", border: "border-emerald-400", rawColor: "#10b981" };
    }
    if (isNeonGold) {
      return { color: "rgba(234, 179, 8, 1)", glow: "shadow-yellow-500/50", border: "border-yellow-500", rawColor: "#eab308" };
    }
    if (isCrimson) {
      return { color: "rgba(220, 38, 38, 1)", glow: "shadow-red-500/50", border: "border-red-500", rawColor: "#dc2626" };
    }
    if (isRoyal) {
      return { color: "rgba(37, 99, 235, 1)", glow: "shadow-blue-500/50", border: "border-blue-500", rawColor: "#2563eb" };
    }
    if (isCustom && customTheme) {
      return { color: customTheme.primary, glow: `shadow-[${customTheme.primary}]/50`, border: `border-[${customTheme.primary}]`, rawColor: customTheme.primary };
    }

    switch (state) {
      case "listening": return { 
        color: isAira ? "rgba(251, 146, 60, 1)" : isSabih ? "rgba(234, 179, 8, 1)" : "rgba(139, 92, 246, 1)", 
        glow: isAira ? "shadow-orange-500/60" : isSabih ? "shadow-amber-500/60" : "shadow-violet-500/60", 
        border: isAira ? "border-orange-400" : isSabih ? "border-amber-400" : "border-violet-400",
        rawColor: isAira ? "#f97316" : isSabih ? "#eab308" : "#8b5cf6"
      };
      case "processing": return { 
        color: isAira ? "rgba(244, 63, 94, 1)" : isSabih ? "rgba(16, 185, 129, 1)" : "rgba(56, 189, 248, 1)", 
        glow: isAira ? "shadow-rose-400/80" : isSabih ? "shadow-emerald-400/80" : "shadow-sky-400/80", 
        border: isAira ? "border-rose-400" : isSabih ? "border-emerald-400" : "border-sky-400",
        rawColor: isAira ? "#f43f5e" : isSabih ? "#10b981" : "#38bdf8"
      };
      case "speaking": return { 
        color: isAira ? "rgba(244, 33, 114, 1)" : isSabih ? "rgba(245, 158, 11, 1)" : "rgba(236, 72, 153, 1)", 
        glow: isAira ? "shadow-rose-600/80" : isSabih ? "shadow-amber-600/80" : "shadow-pink-500/80", 
        border: isAira ? "border-rose-500" : isSabih ? "border-amber-500" : "border-pink-400",
        rawColor: isAira ? "#f42172" : isSabih ? "#f59e0b" : "#ec4899"
      };
      default: return { 
        color: isAira ? "rgba(251, 146, 60, 0.8)" : isSabih ? "rgba(234, 179, 8, 0.8)" : "rgba(6, 182, 212, 0.8)", 
        glow: isAira ? "shadow-orange-500/40" : isSabih ? "shadow-amber-500/40" : "shadow-cyan-500/40", 
        border: isAira ? "border-orange-500/50" : isSabih ? "border-amber-500/50" : "border-cyan-500/50",
        rawColor: isAira ? "#f97316" : isSabih ? "#eab308" : "#06b6d4"
      };
    }
  };

  const theme = getTheme();

  // A helper component to render radial visualizer bars around the orb
  const renderRadialBars = () => {
    const barsCount = 36;
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {Array.from({ length: barsCount }).map((_, index) => {
          const angle = (360 / barsCount) * index;
          
          // Generate organic reactive heights depending on state
          let scaleYVal: number | number[] = 1;
          let duration = 1.5;
          let delay = index * 0.03;

          if (state === "speaking") {
            // Highly dynamic active speech wave
            const scaleFactor = 1.8 + Math.sin(index * 0.8) * 1.2;
            scaleYVal = [1, scaleFactor, 0.7, scaleFactor * 1.3, 1];
            duration = 0.45 + (index % 5) * 0.06;
            delay = (index % 6) * 0.04;
          } else if (state === "listening") {
            // Gentle ambient waveform
            const scaleFactor = 1.2 + Math.sin(index * 0.4) * 0.3;
            scaleYVal = [1, scaleFactor, 1];
            duration = 1.2 + (index % 3) * 0.15;
            delay = index * 0.02;
          } else if (state === "processing") {
            // Contracted uniform breathing pattern
            scaleYVal = [0.4, 0.6, 0.4];
            duration = 0.8;
            delay = index * 0.015;
          } else {
            // Idle state: very tiny breathing bars
            scaleYVal = [0.2, 0.3, 0.2];
            duration = 2.0;
            delay = index * 0.03;
          }

          return (
            <motion.div
              key={index}
              className="absolute w-[3px] rounded-full origin-bottom"
              style={{
                height: "35px",
                bottom: "50%",
                left: "calc(50% - 1.5px)",
                transformOrigin: "bottom center",
                transform: `rotate(${angle}deg) translateY(-140px)`,
                backgroundColor: theme.color,
                boxShadow: `0 0 10px ${theme.color}`,
                opacity: state === "idle" ? 0.25 : 0.9,
              }}
              animate={{
                scaleY: scaleYVal,
              }}
              transition={{
                duration: duration,
                repeat: Infinity,
                repeatType: "reverse",
                delay: delay,
                ease: state === "speaking" ? "easeInOut" : "linear",
              }}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
      {/* 1. MINIMAL THEME IMPLEMENTATION */}
      {isMinimal ? (
        <div className="relative flex items-center justify-center">
          {/* Gentle background orbs */}
          <motion.div
            animate={{
              scale: state === "speaking" ? [1, 1.4, 1] : state === "listening" ? [1, 1.15, 1] : [1, 1.05, 1],
              x: state === "processing" ? [0, 15, -15, 0] : [0, 20, -10, 0],
              y: state === "processing" ? [0, -15, 15, 0] : [0, -20, 10, 0],
            }}
            transition={{ duration: state === "processing" ? 5 : 10, repeat: Infinity, ease: "easeInOut" }}
            className={`absolute w-[400px] h-[400px] rounded-full blur-[120px] ${persona === "Aira" ? 'bg-rose-500/15' : persona === "Sabih" ? "bg-amber-500/15" : 'bg-white/15'}`}
          />
          <motion.div
            animate={{
              scale: state === "speaking" ? [1, 1.3, 1] : state === "listening" ? [1, 1.2, 1] : [1, 1.1, 1],
              x: [0, -30, 20, 0],
              y: [0, 20, -30, 0],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className={`absolute w-[350px] h-[350px] rounded-full blur-[100px] ${persona === "Aira" ? 'bg-orange-500/15' : persona === "Sabih" ? "bg-yellow-500/15" : 'bg-blue-400/15'}`}
          />
          
          <div className="relative flex items-center justify-center">
            {/* Spinning orbital dots for processing state */}
            {state === "processing" && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                className="absolute w-80 h-80 rounded-full border border-dashed border-white/20 flex items-center justify-center"
              />
            )}

            {/* Speaking concentric rings expansion */}
            {state === "speaking" && (
              <>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.8 }}
                  animate={{ scale: 1.6, opacity: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                  className="absolute w-64 h-64 border border-white/25 rounded-full"
                />
                <motion.div
                  initial={{ scale: 0.9, opacity: 0.6 }}
                  animate={{ scale: 2.0, opacity: 0 }}
                  transition={{ duration: 2.0, repeat: Infinity, ease: "easeOut", delay: 0.4 }}
                  className="absolute w-64 h-64 border border-white/10 rounded-full"
                />
              </>
            )}

            {/* Dynamic Minimal Wave Bars below the orb for Listening & Speaking */}
            {(state === "listening" || state === "speaking") && (
              <div className="absolute top-[160px] flex items-center gap-1.5 h-12">
                {Array.from({ length: 15 }).map((_, idx) => (
                  <motion.div
                    key={idx}
                    className="w-[3px] rounded-full bg-white/40"
                    animate={{
                      height: state === "speaking" ? [8, 36, 12, 44, 8] : [6, 18, 8, 22, 6],
                    }}
                    transition={{
                      duration: state === "speaking" ? 0.4 + (idx % 3) * 0.12 : 1.0 + (idx % 4) * 0.15,
                      repeat: Infinity,
                      repeatType: "reverse",
                      delay: idx * 0.04,
                      ease: "easeInOut"
                    }}
                  />
                ))}
              </div>
            )}

            {/* Morphing glass core */}
            <motion.div
              animate={{
                scale: state === "speaking" ? [1, 1.08, 0.96, 1.04, 1] : state === "processing" ? [0.95, 1.05, 0.95] : [1, 1.02, 1],
                borderRadius: state === "speaking" 
                  ? ["42% 58% 68% 32% / 45% 48% 62% 52%", "58% 42% 35% 65% / 48% 55% 38% 58%", "42% 58% 68% 32% / 45% 48% 62% 52%"]
                  : state === "listening"
                  ? ["45% 55% 65% 35% / 42% 48% 58% 52%", "52% 48% 42% 58% / 46% 52% 44% 56%", "45% 55% 65% 35% / 42% 48% 58% 52%"]
                  : ["50% 50% 50% 50%", "52% 48% 52% 48%", "50% 50% 50% 50%"],
              }}
              transition={{ 
                duration: state === "speaking" ? 1.5 : state === "processing" ? 0.8 : 4, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className={`w-64 h-64 bg-gradient-to-br ${persona === "Aira" ? 'from-rose-400/40 via-orange-500/40 to-pink-500/40' : persona === "Sabih" ? 'from-amber-400/40 via-yellow-500/40 to-orange-500/40' : 'from-white/50 via-gray-100/30 to-white/50'} backdrop-blur-2xl border border-white/30 shadow-[0_0_100px_rgba(255,255,255,0.1)]`}
              style={{ boxShadow: `0 0 80px ${theme.color}` }}
            />

            <div className="absolute inset-0 flex items-center justify-center">
              <motion.span 
                animate={{ 
                  opacity: state === "speaking" ? [0.3, 0.6, 0.3] : [0.15, 0.3, 0.15],
                  scale: state === "speaking" ? 1.15 : 1
                }}
                transition={{ duration: state === "speaking" ? 0.4 : 3, repeat: Infinity, ease: "easeInOut" }}
                className="font-serif italic text-6xl text-white select-none"
              >
                {persona[0]}
              </motion.span>
            </div>
          </div>
        </div>

      /* 2. MATRIX THEME IMPLEMENTATION */
      ) : isMatrix ? (
        <div className="relative w-full h-full flex items-center justify-center">
          {/* Matrix green horizontal scanning sweep */}
          <motion.div
            animate={{ top: ["0%", "100%", "0%"] }}
            transition={{ duration: state === "processing" ? 2 : 4, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-[2px] bg-green-500/50 shadow-[0_0_20px_#22c55e] z-10"
          />

          <div className="relative w-96 h-96 flex items-center justify-center">
            {/* Inner Rotating Hexagonal/Circular Coordinate System */}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  rotate: state === "processing" ? (i % 2 === 0 ? 360 : -360) : (i % 2 === 0 ? 180 : -180),
                  scale: state === "speaking" ? [1, 1.15, 0.95, 1.05, 1] : 1 
                }}
                transition={{ 
                  rotate: { duration: state === "processing" ? 4 + i * 2 : 12 + i * 4, repeat: Infinity, ease: "linear" }, 
                  scale: { duration: 0.5, repeat: Infinity, ease: "easeInOut" } 
                }}
                className={`absolute rounded-full border-2 border-green-500/20`}
                style={{ 
                  borderTopColor: 'rgba(34, 197, 94, 0.8)',
                  borderBottomColor: 'rgba(34, 197, 94, 0.4)',
                  padding: i * 24,
                  width: `${80 - i * 15}%`,
                  height: `${80 - i * 15}%`,
                }}
              />
            ))}

            {/* Matrix Digit Wave / Code Grid in Listening & Speaking */}
            {(state === "listening" || state === "speaking") && (
              <div className="absolute inset-0 flex justify-around items-center opacity-30 z-0">
                {Array.from({ length: 12 }).map((_, idx) => (
                  <motion.div
                    key={idx}
                    className="text-[10px] font-mono text-green-500 font-bold"
                    animate={{
                      y: state === "speaking" ? [-40, 40] : [-20, 20],
                      opacity: [0, 1, 0]
                    }}
                    transition={{
                      duration: state === "speaking" ? 1.0 + idx * 0.1 : 2.0 + idx * 0.2,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  >
                    {idx % 2 === 0 ? "1" : "0"}
                  </motion.div>
                ))}
              </div>
            )}

            {/* Active Matrix Waveform Bars */}
            {state === "speaking" && (
              <div className="absolute inset-x-0 bottom-10 flex items-end justify-center gap-1 h-16">
                {Array.from({ length: 24 }).map((_, idx) => (
                  <motion.div
                    key={idx}
                    className="w-1 bg-green-500 shadow-[0_0_8px_#22c55e]"
                    animate={{
                      height: [4, 40 + Math.sin(idx) * 20, 4]
                    }}
                    transition={{
                      duration: 0.4 + (idx % 3) * 0.08,
                      repeat: Infinity,
                      repeatType: "reverse",
                      delay: idx * 0.02
                    }}
                  />
                ))}
              </div>
            )}

            {/* Central Terminal Core */}
            <motion.div 
              animate={{
                boxShadow: state === "speaking" 
                  ? "0 0 45px rgba(34, 197, 94, 0.6), inset 0 0 15px rgba(34, 197, 94, 0.4)" 
                  : state === "processing"
                  ? "0 0 30px rgba(34, 197, 94, 0.4), inset 0 0 25px rgba(34, 197, 94, 0.2)"
                  : "0 0 20px rgba(34, 197, 94, 0.2)"
              }}
              transition={smoothTransition}
              className="z-10 w-44 h-44 rounded-full border border-green-500/40 bg-black/80 flex flex-col items-center justify-center p-4 shadow-[inset_0_0_30px_rgba(34,197,94,0.3)]"
            >
              <div className="text-green-500 font-mono text-[10px] tracking-widest opacity-60 mb-1">
                SYSTEM CORE
              </div>
              <div className="text-green-400 font-mono text-xl font-black tracking-widest drop-shadow-[0_0_8px_#22c55e] animate-pulse">
                {state === "idle" ? "READY" : state === "processing" ? "CALC..." : state.toUpperCase()}
              </div>
              <div className="text-[9px] text-green-500 font-mono mt-2 tracking-wider opacity-80 text-center uppercase">
                {persona} v6.0
              </div>
            </motion.div>
          </div>
        </div>

      /* 3. GLASS THEME IMPLEMENTATION */
      ) : isGlass ? (
        <div className="relative flex items-center justify-center">
          {/* Concentric Frost Ripples */}
          <AnimatePresence>
            {state === "speaking" && (
              <motion.div
                initial={{ scale: 0.6, opacity: 0.8 }}
                animate={{ scale: 1.8, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                className="absolute w-80 h-80 rounded-full border border-white/30 backdrop-blur-md bg-white/2 shadow-[inset_0_0_30px_rgba(255,255,255,0.05)]"
              />
            )}
          </AnimatePresence>

          {/* Frosted Rotating Panels */}
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                rotate: state === "processing" ? [0, 180, 360] : [0, 90, 180, 270, 360],
                scale: state === "speaking" ? [1, 1.15, 0.95, 1.05, 1] : state === "listening" ? [1, 1.03, 1] : 1,
                borderRadius: state === "speaking"
                  ? ["35% 65% 65% 35% / 35% 35% 65% 65%", "65% 35% 35% 65% / 65% 65% 35% 35%"]
                  : ["30% 70% 70% 30% / 30% 30% 70% 70%", "70% 30% 30% 70% / 70% 70% 30% 30%"],
              }}
              transition={{ 
                rotate: { duration: state === "processing" ? 10 + i * 5 : 24 + i * 12, repeat: Infinity, ease: "linear" },
                borderRadius: { duration: state === "speaking" ? 3 : 6, repeat: Infinity, ease: "easeInOut" },
                scale: { duration: state === "speaking" ? 0.6 : 3, repeat: Infinity, ease: "easeInOut" }
              }}
              className="absolute w-72 h-72 border border-white/20 backdrop-blur-3xl bg-white/5"
              style={{
                transform: `rotate(${i * 45}deg)`,
                boxShadow: 'inset 0 0 25px rgba(255,255,255,0.08)'
              }}
            />
          ))}

          {/* Concentric rotating loading ring for Thinking State */}
          {state === "processing" && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="absolute w-80 h-80 rounded-full border-2 border-t-white/80 border-r-white/30 border-b-white/10 border-l-transparent"
            />
          )}

          {/* Energetic glass waveform */}
          {state === "speaking" && (
            <div className="absolute inset-x-0 flex items-center justify-center gap-1.5 h-16 pointer-events-none">
              {Array.from({ length: 18 }).map((_, idx) => (
                <motion.div
                  key={idx}
                  className="w-1 bg-white/60 shadow-[0_0_12px_rgba(255,255,255,0.4)]"
                  animate={{
                    height: [6, 44 + Math.cos(idx * 0.7) * 20, 6],
                    opacity: [0.3, 0.9, 0.3]
                  }}
                  transition={{
                    duration: 0.5 + (idx % 4) * 0.08,
                    repeat: Infinity,
                    repeatType: "reverse",
                    delay: idx * 0.03
                  }}
                />
              ))}
            </div>
          )}

          <div className="z-10 text-white font-light tracking-[0.5em] text-xl uppercase backdrop-blur-md bg-white/5 px-6 py-2 rounded-full border border-white/10">
            {persona}
          </div>
        </div>

      /* 4. AURORA THEME IMPLEMENTATION */
      ) : isAurora ? (
        <div className="relative flex items-center justify-center">
          {/* Smooth fluid blending blobs */}
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                scale: state === "speaking" ? [1, 1.35, 0.85, 1.15, 1] : state === "listening" ? [1, 1.1, 0.95, 1] : [1, 1.05, 1],
                borderRadius: ["40% 60% 70% 30% / 40% 50% 60% 50%", "60% 40% 30% 70% / 50% 60% 30% 60%"],
                x: state === "speaking" ? [0, 30, -30, 0] : state === "processing" ? [0, 40, -40, 0] : [0, 10, -10, 0],
                y: state === "speaking" ? [0, -30, 30, 0] : state === "processing" ? [0, -40, 40, 0] : [0, 10, -10, 0],
                rotate: state === "processing" ? [0, 180, 360] : [0, 90, 180, 270, 360]
              }}
              transition={{ 
                duration: state === "processing" ? 5 + i * 2 : 12 + i * 3, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className={`absolute w-80 h-80 blur-[80px] opacity-40 ${
                i === 0 ? "bg-emerald-500" : i === 1 ? "bg-teal-500" : i === 2 ? "bg-cyan-500" : "bg-green-400"
              }`}
              style={{ transform: `scale(${1.2 - i * 0.15})` }}
            />
          ))}

          {/* Fluid aurora spectrum ring in Speaking State */}
          {state === "speaking" && (
            <div className="absolute w-[320px] h-[320px] rounded-full border border-emerald-400/30 flex items-center justify-center animate-pulse">
              {Array.from({ length: 20 }).map((_, idx) => {
                const angle = (360 / 20) * idx;
                return (
                  <motion.div
                    key={idx}
                    className="absolute w-[4px] rounded-full bg-gradient-to-t from-emerald-400 to-cyan-400"
                    style={{
                      height: "25px",
                      transform: `rotate(${angle}deg) translateY(-150px)`,
                      opacity: 0.8
                    }}
                    animate={{
                      scaleY: [1, 1.8, 0.8, 1.5, 1]
                    }}
                    transition={{
                      duration: 0.6 + (idx % 3) * 0.1,
                      repeat: Infinity,
                      repeatType: "reverse",
                      delay: idx * 0.05
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Rotating orbit ring in Processing State */}
          {state === "processing" && (
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute w-80 h-80 rounded-full border border-dashed border-teal-300/40"
            />
          )}

          <div className="z-10 font-serif italic text-4xl text-white tracking-widest drop-shadow-[0_0_15px_rgba(45,212,191,0.6)]">
            {persona}
          </div>
        </div>

      /* 5. SPACE THEME IMPLEMENTATION */
      ) : isSpace ? (
        <div className="relative flex items-center justify-center">
          {/* Deep celestial nebula */}
          <motion.div
            animate={{
              scale: state === "speaking" ? [1, 1.25, 0.9, 1.15, 1] : [1, 1.05, 1],
              opacity: state === "speaking" ? [0.6, 1, 0.6] : [0.4, 0.6, 0.4]
            }}
            transition={{ duration: state === "speaking" ? 0.45 : 3, repeat: Infinity }}
            className="absolute w-96 h-96 rounded-full bg-indigo-900/20 blur-[90px] shadow-[0_0_100px_rgba(139,92,246,0.3)]"
          />

          {/* Central shining star */}
          <motion.div
            animate={{
              scale: state === "speaking" ? [1, 1.6, 1] : state === "listening" ? [1, 1.2, 1] : [1, 1.05, 1],
              opacity: [0.7, 1, 0.7]
            }}
            transition={{ duration: state === "speaking" ? 0.35 : 2, repeat: Infinity }}
            className="w-6 h-6 bg-white rounded-full shadow-[0_0_25px_#fff,0_0_50px_#8b5cf6,0_0_80px_#ec4899] z-10"
          />

          {/* Gyroscopic Saturn/Cosmic Space Rings */}
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ 
                rotate: state === "processing" ? 360 : (i % 2 === 0 ? 360 : -360),
                scale: state === "speaking" ? [1, 1.15, 1] : 1
              }}
              transition={{ 
                rotate: { duration: state === "processing" ? 5 + i * 2 : 15 + i * 5, repeat: Infinity, ease: "linear" },
                scale: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
              }}
              className="absolute rounded-full border border-purple-500/15"
              style={{ 
                width: 110 + i * 65, 
                height: 110 + i * 65,
                transform: `rotateX(75deg) rotateY(${i * 20}deg)`,
                borderTopColor: "rgba(139, 92, 246, 0.6)",
                borderBottomColor: "rgba(236, 72, 153, 0.4)",
                boxShadow: "0 0 15px rgba(139, 92, 246, 0.15)"
              }}
            />
          ))}

          {/* Spinning particles/stardust for thinking state */}
          {state === "processing" && (
            <>
              {[...Array(12)].map((_, idx) => {
                const angle = (Math.PI * 2 / 12) * idx;
                const radius = 120;
                return (
                  <motion.div
                    key={idx}
                    animate={{
                      rotate: 360,
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                    className="absolute w-1.5 h-1.5 rounded-full bg-pink-400"
                    style={{
                      transformOrigin: "center center",
                      transform: `rotate(${angle}rad) translateX(${radius}px)`
                    }}
                  />
                );
              })}
            </>
          )}

          {/* High frequency celestial waves */}
          {state === "speaking" && (
            <div className="absolute w-[360px] h-[360px] flex items-center justify-center">
              {Array.from({ length: 24 }).map((_, idx) => {
                const angle = (360 / 24) * idx;
                return (
                  <motion.div
                    key={idx}
                    className="absolute w-[3px] bg-indigo-400"
                    style={{
                      height: "30px",
                      transform: `rotate(${angle}deg) translateY(-160px)`,
                      boxShadow: "0 0 8px #8b5cf6"
                    }}
                    animate={{
                      scaleY: [1, 2.0, 0.7, 1.6, 1]
                    }}
                    transition={{
                      duration: 0.5 + (idx % 3) * 0.08,
                      repeat: Infinity,
                      repeatType: "reverse",
                      delay: idx * 0.04
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>

      /* 6. FLAGSHIP CYBERPUNK / COLOR PRESETS THEME (DEFAULT IMPLEMENTATION) */
      ) : (
        <>
          {/* Pulsating surrounding ambient glow (smooth size changes) */}
          <motion.div
            animate={{
              scale: state === "speaking" ? [1, 1.25, 0.9, 1.15, 1] : state === "listening" ? [1, 1.1, 1] : [1, 1.02, 1],
              opacity: state === "speaking" ? [0.25, 0.45, 0.25] : state === "processing" ? [0.15, 0.35, 0.15] : [0.1, 0.2, 0.1]
            }}
            transition={{
              duration: state === "speaking" ? 0.5 : state === "processing" ? 1.0 : 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className={`absolute w-[60%] h-[60%] rounded-full blur-[90px] ${theme.glow}`}
            style={{ backgroundColor: theme.color }}
          />

          {/* Nested Concentric Orbit Rings (Transitioning dynamically in speeds/styles) */}
          {[...Array(6)].map((_, i) => {
            let rotationAnim: any = {};
            if (state === "processing") {
              // Rapid high-tech system sweep rotation in opposite directions
              rotationAnim = {
                rotate: i % 2 === 0 ? [0, 360] : [0, -360],
                transition: { duration: 3 + i * 1, repeat: Infinity, ease: "linear" }
              };
            } else if (state === "speaking") {
              // Smooth vibration rotate
              rotationAnim = {
                rotate: i % 2 === 0 ? [0, 180, 0] : [0, -180, 0],
                scale: [1, 1.05, 0.98, 1.03, 1],
                transition: {
                  rotate: { duration: 15 + i * 5, repeat: Infinity, ease: "easeInOut" },
                  scale: { duration: 0.4 + i * 0.1, repeat: Infinity, ease: "easeInOut" }
                }
              };
            } else if (state === "listening") {
              // Slow peaceful rotation
              rotationAnim = {
                rotate: i % 2 === 0 ? [0, 360] : [0, -360],
                scale: [1, 1.01, 1],
                transition: {
                  rotate: { duration: 25 + i * 10, repeat: Infinity, ease: "linear" },
                  scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                }
              };
            } else {
              // Idle very slow rotation
              rotationAnim = {
                rotate: i % 2 === 0 ? [0, 360] : [0, -360],
                transition: { duration: 40 + i * 15, repeat: Infinity, ease: "linear" }
              };
            }

            return (
              <motion.div
                key={i}
                animate={rotationAnim}
                className={`absolute rounded-full border-[1.5px] ${theme.border} opacity-${15 + i * 12}`}
                style={{
                  width: `${38 + i * 11}%`,
                  height: `${38 + i * 11}%`,
                  borderStyle: i % 2 === 0 ? 'solid' : 'dashed',
                  borderWidth: i === 5 ? '3px' : '1px',
                  boxShadow: state !== "idle" ? `0 0 15px rgba(${theme.rawColor === "#ffffff" ? "255,255,255" : "0,255,255"}, 0.05)` : "none"
                }}
              />
            );
          })}

          {/* Active Concentric Ripple Waves in Listening & Speaking */}
          {(state === "listening" || state === "speaking") && (
            <>
              <motion.div
                initial={{ scale: 0.5, opacity: 0.8 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: state === "speaking" ? 1.2 : 2.0, repeat: Infinity, ease: "easeOut" }}
                className={`absolute w-72 h-72 rounded-full border border-dashed ${theme.border}`}
              />
              <motion.div
                initial={{ scale: 0.6, opacity: 0.6 }}
                animate={{ scale: 1.9, opacity: 0 }}
                transition={{ duration: state === "speaking" ? 1.5 : 2.5, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
                className={`absolute w-72 h-72 rounded-full border border-dotted ${theme.border}`}
              />
            </>
          )}

          {/* Dynamic Floating Audio Particles around orb for speaking state */}
          {state === "speaking" && (
            <>
              {[...Array(10)].map((_, i) => {
                const angle = (Math.PI * 2 / 10) * i;
                const xDist = Math.cos(angle) * 165;
                const yDist = Math.sin(angle) * 165;
                return (
                  <motion.div
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                    animate={{
                      x: [0, xDist * 1.1],
                      y: [0, yDist * 1.1],
                      scale: [0, 1.4, 0],
                      opacity: [0, 0.9, 0],
                    }}
                    transition={{
                      duration: 1.0,
                      repeat: Infinity,
                      delay: i * 0.1,
                      ease: "easeOut",
                    }}
                    className="absolute w-2 h-2 rounded-full"
                    style={{ backgroundColor: theme.rawColor, filter: `blur(1px)`, boxShadow: `0 0 8px ${theme.color}` }}
                  />
                );
              })}
            </>
          )}

          {/* Radial visualizer bars radiating outwards */}
          {renderRadialBars()}

          {/* Central Glassmorphic Core Orb */}
          <motion.div
            animate={{
              scale: state === "speaking" ? [1, 1.08, 0.95, 1.06, 1] : state === "processing" ? [0.94, 1.06, 0.94] : [1, 1.02, 1],
              boxShadow: state === "speaking"
                ? `0 0 60px ${theme.color}, inset 0 0 25px rgba(0,0,0,0.8)`
                : state === "listening"
                ? `0 0 40px ${theme.color}, inset 0 0 25px rgba(0,0,0,0.8)`
                : `0 0 20px ${theme.color}, inset 0 0 25px rgba(0,0,0,0.8)`
            }}
            transition={smoothTransition}
            className={`absolute w-44 h-44 md:w-60 md:h-60 rounded-full border-[1.5px] ${theme.border} bg-black/45 backdrop-blur-2xl flex flex-col items-center justify-center overflow-hidden z-10`}
          >
            {/* Spinning gradient scanning sweep for Thinking/Processing */}
            {state === "processing" ? (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-tr from-transparent via-cyan-400/10 to-transparent blur-sm"
              />
            ) : (
              // Moving scanning line for other states
              <motion.div 
                animate={{ top: ["-100%", "200%"] }}
                transition={{ duration: state === "speaking" ? 1.2 : 2.5, repeat: Infinity, ease: "linear" }}
                className={`absolute w-full h-20 bg-gradient-to-b from-transparent via-${persona === 'Aira' ? 'rose-500' : persona === 'Sabih' ? 'amber-500' : 'cyan-500'}/20 to-transparent z-10`}
              />
            )}

            {/* Subtitle status tag */}
            <div className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/50 mb-1.5 z-20">
              {state === "idle" ? "STANDBY" : state === "processing" ? "THINKING" : state}
            </div>

            {/* Persona Name Heading */}
            <div 
              className="font-sans font-black tracking-[0.3em] text-xl md:text-3xl lg:text-4xl text-white uppercase text-center select-none z-20"
              style={{ textShadow: `0 0 20px ${theme.color}` }}
            >
              {persona}
            </div>

            {/* Audio Wave Visualizer representation inside orb for speaking */}
            {state === "speaking" && (
              <div className="absolute bottom-6 md:bottom-10 flex items-center justify-center gap-1 w-24 h-6 z-20">
                {Array.from({ length: 9 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-[3px] rounded-full"
                    style={{ backgroundColor: theme.color }}
                    animate={{
                      height: [4, 18, 4],
                    }}
                    transition={{
                      duration: 0.4 + (i % 3) * 0.1,
                      repeat: Infinity,
                      repeatType: "reverse",
                      delay: i * 0.05
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </>
      )}
    </div>
  );
}
