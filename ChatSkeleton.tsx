import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Cpu } from 'lucide-react';

interface ChatSkeletonProps {
  persona: string;
}

export const ChatSkeleton: React.FC<ChatSkeletonProps> = ({ persona }) => {
  return (
    <div className="space-y-8 py-2 animate-pulse">
      {/* Dynamic connection header status overlay inside preview */}
      <div className="flex items-center justify-between border-b border-white/[0.04] pb-4 mb-2">
        <div className="flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </div>
          <span className="text-[10px] font-mono tracking-wider text-cyan-400/50 uppercase">Loading session keys...</span>
        </div>
        <span className="text-[9px] font-mono text-white/20">NODE DESYNC LOCK</span>
      </div>

      {/* AI Initial Greeting Skeleton */}
      <div className="flex gap-4 flex-row items-start max-w-[85%]">
        {/* Avatar Placeholder */}
        <div className="relative shrink-0 w-8 h-8 rounded-full bg-white/[0.03] border border-white/5 flex items-center justify-center text-cyan-400/20">
          <Cpu size={14} className="animate-spin text-cyan-400/30" style={{ animationDuration: '3s' }} />
        </div>
        <div className="flex flex-col gap-2 w-full">
          {/* Bubble */}
          <div className="bg-white/[0.03] border border-cyan-400/5 px-5 py-3.5 rounded-[24px] rounded-tl-none w-[70dvw] max-w-[380px] space-y-2.5">
            <div className="h-2.5 bg-white/10 rounded-full w-1/3" />
            <div className="h-2.5 bg-white/5 rounded-full w-5/6" />
            <div className="h-2.5 bg-white/5 rounded-full w-4/5" />
          </div>
          {/* Metadata timestamp */}
          <div className="h-1.5 bg-white/5 rounded-full w-12 ml-2" />
        </div>
      </div>

      {/* User response skeleton */}
      <div className="flex gap-4 flex-row-reverse items-start max-w-[85%] ml-auto">
        {/* User avatar */}
        <div className="relative shrink-0 w-8 h-8 rounded-full bg-white/[0.03] border border-white/5" />
        <div className="flex flex-col gap-2 items-end w-full">
          {/* Bubble */}
          <div className="bg-white/[0.01] border border-white/5 px-5 py-3.5 rounded-[24px] rounded-tr-none w-[60dvw] max-w-[280px] space-y-2">
            <div className="h-2.5 bg-white/10 rounded-full w-1/2 ml-auto" />
            <div className="h-2.5 bg-white/5 rounded-full w-11/12 ml-auto" />
          </div>
          {/* Metadata Timestamp */}
          <div className="h-1.5 bg-white/5 rounded-full w-12 mr-2" />
        </div>
      </div>

      {/* AI detail summary report skeleton */}
      <div className="flex gap-4 flex-row items-start max-w-[85%]">
        {/* Avatar Placeholder */}
        <div className="relative shrink-0 w-8 h-8 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center">
          <Sparkles size={14} className="text-pink-500/30" />
        </div>
        <div className="flex flex-col gap-2 w-full">
          {/* Bubble */}
          <div className="bg-white/[0.03] border border-cyan-400/5 px-5 py-3.5 rounded-[24px] rounded-tl-none w-[75dvw] max-w-[425px] space-y-3">
            <div className="h-3 bg-white/10 rounded-full w-2/5" />
            <div className="h-2.5 bg-white/5 rounded-full w-full" />
            <div className="h-2.5 bg-white/5 rounded-full w-11/12" />
            <div className="h-2.5 bg-white/5 rounded-full w-5/6" />
            {/* Embedded image outline or attachment mock */}
            <div className="h-28 bg-white/[0.02] border border-white/5 rounded-2xl w-full flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-white/5 animate-ping opacity-25" />
            </div>
            {/* Fake smart chip source row */}
            <div className="flex gap-2 pt-1">
              <div className="h-5 bg-white/5 border border-white/5 rounded-full w-16" />
              <div className="h-5 bg-white/5 border border-white/5 rounded-full w-20" />
            </div>
          </div>
          {/* Timestamp */}
          <div className="h-1.5 bg-white/5 rounded-full w-12 ml-2" />
        </div>
      </div>
    </div>
  );
};
