import React from 'react';
import { motion } from 'motion/react';

interface SiriBackgroundProps {
  state?: "idle" | "listening" | "processing" | "speaking";
  persona?: "Zoya" | "Aira" | "Sabih";
}

export const SiriBackground: React.FC<SiriBackgroundProps> = ({ state = "idle", persona = "Zoya" }) => {
  // Define colors based on persona
  const colors = {
    Zoya: { primary: "bg-blue-600", secondary: "bg-purple-600", tertiary: "bg-cyan-400" },
    Aira: { primary: "bg-rose-600", secondary: "bg-pink-600", tertiary: "bg-orange-400" },
    Sabih: { primary: "bg-amber-600", secondary: "bg-yellow-600", tertiary: "bg-emerald-400" }
  };

  const activeColors = colors[persona as keyof typeof colors] || colors.Zoya;

  // Animation values based on state
  const getScale = () => {
    switch (state) {
      case "listening": return [1, 1.4, 1.1, 1.3];
      case "processing": return [1.1, 1.2, 1.15];
      case "speaking": return [1, 1.5, 0.9, 1.6];
      default: return [1, 1.1, 0.95, 1.05];
    }
  };

  const getOpacity = () => {
    switch (state) {
      case "listening": return [0.5, 0.8, 0.5];
      case "processing": return [0.4, 0.6, 0.4];
      case "speaking": return [0.6, 0.9, 0.6];
      default: return [0.2, 0.4, 0.2];
    }
  };

  const getDuration = () => {
    switch (state) {
      case "listening": return 4;
      case "speaking": return 2;
      case "processing": return 6;
      default: return 12;
    }
  };

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10 bg-[#050505]">
      {/* Primary Glow */}
      <motion.div
        animate={{
          scale: getScale(),
          opacity: getOpacity(),
          x: state !== "idle" ? ['-5%', '5%', '-2%'] : ['-10%', '10%', '-5%'],
          y: state !== "idle" ? ['-5%', '5%', '2%'] : ['-10%', '5%', '10%'],
        }}
        transition={{
          duration: getDuration(),
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] ${activeColors.primary} rounded-full blur-[150px]`}
      />

      {/* Secondary Glow */}
      <motion.div
        animate={{
          scale: getScale().map(s => s * 0.8),
          opacity: getOpacity().map(o => o * 0.7),
          x: state !== "idle" ? ['5%', '-5%', '2%'] : ['10%', '-15%', '5%'],
          y: state !== "idle" ? ['5%', '-5%', '-2%'] : ['5%', '-10%', '-5%'],
        }}
        transition={{
          duration: getDuration() * 1.5,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] ${activeColors.secondary} rounded-full blur-[120px]`}
      />

      {/* Tertiary Accent */}
      <motion.div
        animate={{
          scale: getScale().map(s => s * 1.2),
          opacity: getOpacity().map(o => o * 0.5),
          x: state !== "idle" ? ['-10%', '10%', '0%'] : ['-20%', '20%', '0%'],
          y: state !== "idle" ? ['10%', '-10%', '5%'] : ['20%', '-20%', '10%'],
        }}
        transition={{
          duration: getDuration() * 0.8,
          repeat: Infinity,
          ease: "linear"
        }}
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] ${activeColors.tertiary} rounded-full blur-[100px]`}
      />

      {/* Deep Shadow Overlay */}
      <div className={`absolute inset-0 bg-black/${state === "idle" ? "70" : "40"} backdrop-blur-[4px] transition-all duration-1000`} />

      {/* Central Logo Orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center opacity-60">
        <motion.div
          animate={{
            scale: state === "speaking" ? [1, 1.2, 1] : state === "listening" ? [1, 1.1, 1] : [1, 1.05, 1],
            opacity: state !== "idle" ? [0.8, 1, 0.8] : [0.4, 0.6, 0.4],
            boxShadow: state === "speaking" ? "0 0 80px rgba(255,255,255,0.2)" : "0 0 40px rgba(255,255,255,0.1)"
          }}
          transition={{
            duration: state === "speaking" ? 0.5 : 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="w-40 h-40 rounded-full border-2 border-white/10 flex items-center justify-center relative backdrop-blur-3xl"
        >
           <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-white/10 via-transparent to-white/5 blur-xl`} />
           <div className="absolute inset-0 rounded-full border border-white/5" />
           
           {/* Internal core glow */}
           <motion.div 
             animate={state !== "idle" ? {
               scale: [0.8, 1.2, 0.8],
               opacity: [0.3, 0.6, 0.3]
             } : {}}
             transition={{ duration: 1, repeat: Infinity }}
             className={`absolute inset-4 rounded-full ${activeColors.primary} blur-3xl opacity-20`}
           />
        </motion.div>
      </div>
    </div>
  );
};
