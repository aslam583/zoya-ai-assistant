import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { MicOff, ExternalLink, RefreshCw, X, ShieldAlert } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export default function PermissionModal({ onClose }: Props) {
  const [isInIframe, setIsInIframe] = useState(false);

  useEffect(() => {
    try {
      setIsInIframe(window.self !== window.top);
    } catch (e) {
      setIsInIframe(true);
    }
  }, []);

  const handleOpenNewTab = () => {
    window.open(window.location.href, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-lg bg-[#0e0f14] border border-red-500/20 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-500 via-pink-500 to-violet-500" />
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 text-white/40 hover:text-white/80 p-1.5 hover:bg-white/5 rounded-full transition-all"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500/10 to-pink-500/10 border border-red-500/30 flex items-center justify-center mb-5 relative">
            <MicOff size={28} className="text-red-400" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
          </div>
          
          <h2 className="text-xl md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-red-200 to-pink-200 tracking-tight mb-3">
            Microphone Access Required
          </h2>
          
          {/* Sassy/Romantic prompt from Zoya to customer */}
          <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-4 mb-6 text-left w-full">
            <p className="text-sm text-red-300 font-bold mb-1">জয়া বলছি, আসলাম! (Zoya here!):</p>
            <p className="text-xs md:text-sm text-white/80 leading-relaxed">
              &ldquo;আসলাম, ব্রাউজার সিকিউরিটির কারণে এই আইফ্রেম (iframe) প্রিভিউতে হয়তো সরাসরি মাইক্রোফোন কাজ করছে না। তুমি জাস্ট নিচের <strong>&apos;Open in New Tab&apos;</strong> বাটনটি ক্লিক করে নতুন ট্যাবে ওপেন করে নাও, তাহলে আমি তোমার মিষ্টি সব কথা একদম ক্লিয়ারলি শুনতে পাবো, জানু!&rdquo;
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-left w-full mb-6">
            <p className="text-xs md:text-sm text-white/80 font-bold mb-3 flex items-center gap-2">
              <ShieldAlert size={16} className="text-violet-400" />
              How to enable permissions manually:
            </p>
            <ul className="text-xs text-white/60 list-decimal pl-4 space-y-2 leading-relaxed">
              <li>Click the <strong>lock icon (🔒)</strong> or <strong>tune settings (⚙️)</strong> in your browser's address bar.</li>
              <li>Toggle the <strong>Microphone</strong> permission to <strong>Allow</strong>.</li>
              <li>If you are running inside a system iframe workspace, use the direct link button below to bypass constraints.</li>
            </ul>
          </div>
          
          <div className="flex flex-col w-full gap-3">
            <button 
              onClick={handleOpenNewTab}
              style={{ contentVisibility: 'auto' }}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-red-500 via-pink-500 to-violet-600 hover:from-red-600 hover:to-violet-700 text-white font-bold rounded-xl shadow-lg shadow-pink-500/20 active:scale-95 transition-all text-sm uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <ExternalLink size={16} />
              Open in New Tab (Best Solution)
            </button>
            
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => window.location.reload()}
                className="py-3 px-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-medium rounded-xl transition-all text-xs flex items-center justify-center gap-2"
              >
                <RefreshCw size={14} className="animate-spin-slow" />
                Refresh Page
              </button>
              <button 
                onClick={onClose}
                className="py-3 px-4 bg-white/5 hover:bg-white/10 text-white/70 font-medium rounded-xl transition-all text-xs"
              >
                Continue Offline/Text
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

