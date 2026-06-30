import React from "react";
import { motion, AnimatePresence } from "motion/react";

interface ScreenEdgeGlowProps {
  state: "idle" | "listening" | "processing" | "speaking";
  persona: "Zoya" | "Aira";
  themeName?: "cyberpunk" | "minimal" | "glass" | "matrix" | "aurora" | "space" | "sunset" | "midnight" | "forest" | "neon-gold" | "crimson" | "royal" | "custom";
  customTheme?: { primary: string, secondary: string, accent: string };
}

export default function ScreenEdgeGlow({ state, persona, themeName = "cyberpunk", customTheme }: ScreenEdgeGlowProps) {
  const isAira = persona === "Aira";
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
  
  const getGlowColors = () => {
    if (state === "idle") return ["transparent", "transparent"];
    if (isMinimal) return ["rgba(255, 255, 255, 0.4)", "rgba(255, 255, 255, 0.1)"];
    if (isMatrix) return ["rgba(34, 197, 94, 0.8)", "rgba(0, 255, 0, 0.2)", "rgba(22, 163, 74, 0.8)"];
    if (isGlass) return ["rgba(255, 255, 255, 0.2)", "rgba(200, 230, 255, 0.4)", "rgba(255, 255, 255, 0.2)"];
    if (isAurora) return ["rgba(52, 211, 153, 0.6)", "rgba(45, 212, 191, 0.8)", "rgba(13, 148, 136, 0.6)"];
    if (isSpace) return ["rgba(139, 92, 246, 0.6)", "rgba(56, 189, 248, 0.8)", "rgba(124, 58, 237, 0.6)"];
    if (isSunset) return ["rgba(249, 115, 22, 0.6)", "rgba(225, 29, 72, 0.8)", "rgba(251, 146, 60, 0.6)"];
    if (isMidnight) return ["rgba(67, 56, 202, 0.6)", "rgba(30, 27, 75, 0.8)", "rgba(79, 70, 229, 0.6)"];
    if (isForest) return ["rgba(5, 150, 105, 0.6)", "rgba(6, 78, 59, 0.8)", "rgba(16, 185, 129, 0.6)"];
    if (isNeonGold) return ["rgba(234, 179, 8, 0.6)", "rgba(120, 53, 15, 0.8)", "rgba(253, 224, 71, 0.6)"];
    if (isCrimson) return ["rgba(220, 38, 38, 0.6)", "rgba(69, 10, 10, 0.8)", "rgba(239, 68, 68, 0.6)"];
    if (isRoyal) return ["rgba(37, 99, 235, 0.6)", "rgba(245, 158, 11, 0.8)", "rgba(59, 130, 246, 0.6)"];
    if (isCustom && customTheme) return [customTheme.primary, customTheme.secondary, customTheme.accent];
    
    if (isAira) {
      return [
        "rgba(251, 146, 60, 0.6)", // Orange
        "rgba(244, 63, 94, 0.8)",  // Rose
        "rgba(236, 72, 153, 0.6)", // Pink
        "rgba(168, 85, 247, 0.8)", // Purple
        "rgba(244, 63, 94, 0.8)",  // Rose
        "rgba(251, 146, 60, 0.6)"  // Orange
      ];
    }
    return [
      "rgba(34, 211, 238, 0.6)",  // Cyan
      "rgba(139, 92, 246, 0.8)",  // Violet
      "rgba(232, 121, 249, 0.6)", // Fuchsia
      "rgba(56, 189, 248, 0.8)",  // Sky
      "rgba(139, 92, 246, 0.8)",  // Violet
      "rgba(34, 211, 238, 0.6)"   // Cyan
    ];
  };

  const getGlowShadow = () => {
    if (isMinimal) return "0 0 20px 2px rgba(255, 255, 255, 0.3)";
    if (isMatrix) return "0 0 20px 2px rgba(34, 197, 94, 0.5)";
    if (isAurora) return "0 0 20px 2px rgba(52, 211, 153, 0.5)";
    if (isSpace) return "0 0 20px 2px rgba(139, 92, 246, 0.5)";
    if (isSunset) return "0 0 20px 2px rgba(249, 115, 22, 0.5)";
    if (isMidnight) return "0 0 20px 2px rgba(67, 56, 202, 0.5)";
    if (isForest) return "0 0 20px 2px rgba(5, 150, 105, 0.5)";
    if (isNeonGold) return "0 0 20px 2px rgba(234, 179, 8, 0.5)";
    if (isCrimson) return "0 0 20px 2px rgba(220, 38, 38, 0.5)";
    if (isRoyal) return "0 0 20px 2px rgba(37, 99, 235, 0.5)";
    if (isCustom && customTheme) return `0 0 20px 2px ${customTheme.primary}80`;
    
    return `0 0 25px 3px ${isAira ? "rgba(244, 63, 94, 0.5)" : "rgba(139, 92, 246, 0.5)"}`;
  };

  const getPulseColors = (index: number) => {
    if (isMinimal) return index === 0 ? "bg-white/30" : "bg-gray-300/20";
    if (isMatrix) return index === 0 ? "bg-green-500/40" : "bg-green-600/30";
    if (isAurora) return index === 0 ? "bg-emerald-500/40" : "bg-teal-600/30";
    if (isSpace) return index === 0 ? "bg-blue-600/40" : "bg-purple-600/30";
    if (isSunset) return index === 0 ? "bg-orange-500/40" : "bg-rose-600/30";
    if (isMidnight) return index === 0 ? "bg-indigo-600/40" : "bg-blue-900/30";
    if (isForest) return index === 0 ? "bg-green-600/40" : "bg-emerald-900/30";
    if (isNeonGold) return index === 0 ? "bg-yellow-500/40" : "bg-amber-900/30";
    if (isCrimson) return index === 0 ? "bg-red-600/40" : "bg-rose-900/30";
    if (isRoyal) return index === 0 ? "bg-blue-600/40" : "bg-amber-600/30";
    if (isCustom && customTheme) return index === 0 ? "bg-primary/40" : "bg-secondary/20";
    
    if (isAira) return index === 0 ? "bg-rose-500/50" : "bg-orange-500/50";
    return index === 0 ? "bg-cyan-500/50" : "bg-violet-500/50";
  };

  const glowDuration = state === "speaking" ? 1.5 : (state === "processing" ? 0.8 : 3);

  return (
    <AnimatePresence>
      {state !== "idle" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 pointer-events-none z-[100] overflow-hidden"
        >
          {/* Top Edge */}
          <motion.div 
            animate={{ 
              backgroundColor: getGlowColors(),
              height: ["3px", "6px", "3px"]
            }}
            transition={{ duration: glowDuration, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-0 left-0 right-0"
            style={{ boxShadow: getGlowShadow() }}
          />
          {/* Bottom Edge */}
          <motion.div 
            animate={{ 
              backgroundColor: getGlowColors(),
              height: ["3px", "6px", "3px"]
            }}
            transition={{ duration: glowDuration, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-0 left-0 right-0"
            style={{ boxShadow: getGlowShadow() }}
          />
          {/* Left Edge */}
          <motion.div 
            animate={{ 
              backgroundColor: getGlowColors(),
              width: ["3px", "6px", "3px"]
            }}
            transition={{ duration: glowDuration, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-0 bottom-0 left-0"
            style={{ boxShadow: getGlowShadow() }}
          />
          {/* Right Edge */}
          <motion.div 
            animate={{ 
              backgroundColor: getGlowColors(),
              width: ["3px", "6px", "3px"]
            }}
            transition={{ duration: glowDuration, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-0 bottom-0 right-0"
            style={{ boxShadow: getGlowShadow() }}
          />
          
          {/* Traveling Light Pulse */}
          <motion.div
            animate={{
              top: ["0%", "0%", "100%", "100%", "0%"],
              left: ["0%", "100%", "100%", "0%", "0%"],
            }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className={`absolute w-40 h-40 rounded-full blur-[60px] opacity-60 ${getPulseColors(0)}`}
          />

          <motion.div
            animate={{
              top: ["100%", "100%", "0%", "0%", "100%"],
              left: ["100%", "0%", "0%", "100%", "100%"],
            }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className={`absolute w-40 h-40 rounded-full blur-[60px] opacity-60 ${getPulseColors(1)}`}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
