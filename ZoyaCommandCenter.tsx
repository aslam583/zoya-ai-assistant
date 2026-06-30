import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, Mic, MicOff, Loader2, Volume2, VolumeX, Send, Trash2, Camera, CameraOff, 
  SwitchCamera, Power, Battery, BatteryCharging, MonitorUp, MonitorX, Download, 
  Upload, Settings, Wifi, Sun, PhoneCall, MessageSquare, MapPin, Plus, Sparkles, 
  X, Search, Activity, ShieldCheck, Radio, Key, Eye, Lock, Unlock, Shield, 
  Cpu, TrendingUp, HelpCircle, Check, Copy, Layout, BookOpen, Brain, Terminal, FileText, Compass, ListTodo, Calendar, StickyNote,
  ArrowDown, ArrowUp
} from "lucide-react";

interface ZoyaCommandCenterProps {
  appState: "idle" | "listening" | "processing" | "speaking";
  persona: "Zoya" | "Aira" | "Sabih";
  theme: string;
  customTheme?: { primary: string; secondary: string; accent: string };
  fbUser: any;
  userProfile: any;
  isCameraOn: boolean;
  toggleCamera: () => void;
  isScreenSharing: boolean;
  toggleScreenShare: () => void;
  isMicMuted: boolean;
  setIsMicMuted: (val: boolean) => void;
  isMuted: boolean;
  setIsMuted: (val: boolean) => void;
  isDictating: boolean;
  toggleDictation: () => void;
  textInput: string;
  setTextInput: (val: string) => void;
  handleTextSubmit: (e: React.FormEvent) => void;
  handleTextCommand: (text: string) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handleImageSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  selectedImage: string | null;
  setSelectedImage: (val: string | null) => void;
  isSessionActive: boolean;
  toggleListening: () => void;
  isStartingSession: boolean;
  isCoolingDown: boolean;
  cooldownTimer: number;
  setShowSystemPanel: (val: boolean) => void;
  setSystemPanelTab: (tab: string) => void;
  setShowAdminPanel: (val: boolean) => void;
  setShowAdminPasswordModal: (val: boolean) => void;
  setShowAdminFaceScanModal: (val: boolean) => void;
  isAdmin: boolean;
  isAdminAuthenticated: boolean;
  isFaceIdForAdminActive: boolean;
  messages: any[];
  setMessages: (msgs: any[]) => void;
  resetAslamSession: () => void;
  videoResolution: string;
  setVideoResolution: (res: string) => void;
  videoFps: number;
  setVideoFps: (fps: number) => void;
  showChat: boolean;
  setShowChat: (val: boolean) => void;
  exportChatHistory: () => void;
  importChatHistory: (e: React.ChangeEvent<HTMLInputElement>) => void;
  
  // Camera specific
  videoRef: React.RefObject<HTMLVideoElement | null>;
  getVideoStyle: () => React.CSSProperties;
  facingMode: "user" | "environment";
  switchCamera: () => void;
  showVisionControls: boolean;
  setShowVisionControls: (val: boolean) => void;
  visionFilter: "standard" | "night" | "holographic" | "thermal";
  setVisionFilter: (filter: "standard" | "night" | "holographic" | "thermal") => void;
  visionZoom: number;
  setVisionZoom: (zoom: number) => void;
  visionBrightness: number;
  setVisionBrightness: (b: number) => void;
  visionContrast: number;
  setVisionContrast: (c: number) => void;
  captureAndAnalyzeFrame: () => void;
  isAnalyzingFrame: boolean;
  isFaceScanning: boolean;
  faceScanningProgress: number;
  
  // Privacy & locks
  isPrivacyMode: boolean;
  setIsPrivacyMode: (val: boolean) => void;
}

export default function ZoyaCommandCenter(props: ZoyaCommandCenterProps) {
  const {
    appState, persona, theme, fbUser, userProfile, isCameraOn, toggleCamera,
    isScreenSharing, toggleScreenShare, isMicMuted, setIsMicMuted, isMuted, setIsMuted,
    isDictating, toggleDictation, textInput, setTextInput, handleTextSubmit, handleTextCommand,
    fileInputRef, handleImageSelect, selectedImage, setSelectedImage, isSessionActive, toggleListening,
    isStartingSession, isCoolingDown, cooldownTimer, setShowSystemPanel, setSystemPanelTab,
    setShowAdminPanel, setShowAdminPasswordModal, setShowAdminFaceScanModal, isAdmin, isAdminAuthenticated,
    isFaceIdForAdminActive, messages, setMessages, resetAslamSession, videoResolution, setVideoResolution,
    videoFps, setVideoFps, showChat, setShowChat, exportChatHistory, importChatHistory,
    videoRef, getVideoStyle, facingMode, switchCamera, showVisionControls, setShowVisionControls,
    visionFilter, setVisionFilter, visionZoom, setVisionZoom, visionBrightness, setVisionBrightness,
    visionContrast, setVisionContrast, captureAndAnalyzeFrame, isAnalyzingFrame, isFaceScanning, faceScanningProgress,
    isPrivacyMode, setIsPrivacyMode
  } = props;

  // Real-time clock and date state
  const [currentTime, setCurrentTime] = useState(new Date());
  // Terminal log state
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "INITIALIZING ZOYA SECURE SYSTEM MODULES...",
    "ESTABLISHING SECURE CRYPTO TUNNEL TO GOOGLE GEMINI CORE...",
    "NEURAL NETWORKS CONFIGURING: ALL CORE LAYER BLOCKS nominal.",
    "FIREWALL: v24.9 ACTIVE [ENCRYPTION LEVEL AES-256]",
    "OPERATOR CONSOLE BOUND: MD ASLAM LASKAR (BOSS ASLAM)",
    "ZOYA OS v6.0 READY. INBOUND VOICE EMISSION NOMINAL."
  ]);
  const [terminalInput, setTerminalInput] = useState("");
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync log statements with state changes
  useEffect(() => {
    if (appState === "listening") {
      addLog("ZOYA VOICE CORE: LISTENING INBOUND TRANSMISSION...");
    } else if (appState === "processing") {
      addLog("NEURAL ENGINE: SUMMONING GEMINI LLM MODEL FOR QUERY ANALYTICS...");
    } else if (appState === "speaking") {
      addLog("ZOYA VOICE CORE: TRANSMITTING SYNTHESIZED RESPONSE...");
    }
  }, [appState]);

  useEffect(() => {
    if (isCameraOn) {
      addLog(`ZOYA VISION CORE: CAPTURE ENGINE ENGAGED [${videoResolution} @ ${videoFps}fps]`);
    } else {
      addLog("ZOYA VISION CORE: CAPTURE ENGINE DISENGAGED.");
    }
  }, [isCameraOn, videoResolution, videoFps]);

  useEffect(() => {
    if (isScreenSharing) {
      addLog("OS CORE: SECURE SCREEN FRAME CAPTURE PIP ACTIVE.");
    } else {
      addLog("OS CORE: SCREEN SHARING TERMINATED.");
    }
  }, [isScreenSharing]);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalLogs]);

  const addLog = (msg: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setTerminalLogs(prev => [...prev, `[${timeStr}] ${msg}`]);
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;
    const cmd = terminalInput.trim().toLowerCase();
    addLog(`USER_EXEC: ${terminalInput}`);
    setTerminalInput("");

    if (cmd === "help" || cmd === "?") {
      addLog("SUPPORTED ACTIONS: 'help', 'clear', 'chat', 'camera', 'screen', 'voice', 'sys', 'exit'");
    } else if (cmd === "clear" || cmd === "cls") {
      setTerminalLogs(["[SYSTEM LOGS CLEARED]"]);
    } else if (cmd === "chat") {
      setShowChat(true);
      addLog("LAUNCHING SMART CHAT OVERLAY INTERFACE...");
    } else if (cmd === "camera" || cmd === "cam") {
      toggleCamera();
    } else if (cmd === "screen") {
      toggleScreenShare();
    } else if (cmd === "voice" || cmd === "session") {
      toggleListening();
    } else if (cmd === "sys" || cmd === "settings") {
      setShowSystemPanel(true);
      addLog("OPENING CORE CONFIGURATION PANEL...");
    } else {
      // Execute as generic text command
      handleTextCommand(terminalInput);
      addLog(`TRANSMITTING COMMAND TEXT TO ZOYA CORE NODE...`);
    }
  };

  const formattedDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const formattedTime = currentTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });

  // Suggest responses helper
  const getSuggestions = () => {
    return [
      "Zoya, scan current camera frame",
      "Give me cryptocurrency trading analysis",
      "Draft a professional reply to Aslam",
      "Zoya, open terminal core preferences"
    ];
  };

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 selection:bg-cyan-500/30 overflow-hidden font-sans select-none text-white text-sm">
      {/* 1. TOP BAR HUD (HEADER) */}
      <header className="w-full flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 border-b border-cyan-500/20 pb-3 z-20 backdrop-blur-md bg-black/45 px-4 py-2 rounded-xl">
        {/* Left segment */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-500 to-emerald-500 animate-spin flex items-center justify-center border border-cyan-500/40 p-[2px] shadow-[0_0_15px_rgba(0,255,255,0.4)]">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-[10px] font-black font-mono tracking-tight text-cyan-400">
                ZO
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-green-500 border border-black animate-pulse" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-md font-black tracking-widest text-cyan-400 flex items-center gap-1">
              ZOYA AI <span className="text-[9px] px-1 bg-cyan-950 text-cyan-300 border border-cyan-500/30 rounded font-mono">V6.0</span>
            </h1>
            <span className="text-[9px] tracking-[0.2em] font-bold text-emerald-400/80 uppercase font-mono">GUARDIAN SYSTEM CORE</span>
          </div>
        </div>

        {/* Center segment */}
        <div className="hidden lg:flex flex-col items-center justify-center border-x border-cyan-500/10 px-6 font-mono">
          <span className="text-sm font-black text-white/90 tracking-widest uppercase">{formattedTime}</span>
          <span className="text-[8px] tracking-[0.2em] text-cyan-400/60 uppercase mt-0.5 font-bold">{formattedDate}</span>
        </div>

        {/* Right segment */}
        <div className="flex flex-wrap items-center justify-end gap-3.5">
          {/* Weather */}
          <div className="flex items-center gap-2 bg-cyan-950/25 border border-cyan-500/10 rounded-lg px-2.5 py-1 text-xs">
            <Sun size={13} className="text-yellow-400 animate-pulse" />
            <div className="flex flex-col font-mono leading-none">
              <span className="text-white/80 font-bold text-[9px]">DHAKA, BD</span>
              <span className="text-cyan-400 text-[10px] font-black mt-0.5">28°C CLOUDY</span>
            </div>
          </div>

          {/* Wi-Fi Status */}
          <div className="flex items-center gap-1.5 font-mono text-[9px] text-emerald-400 font-bold bg-emerald-950/20 border border-emerald-500/10 px-2 py-1 rounded-lg">
            <Wifi size={12} className="animate-pulse" />
            <span>SECURE WI-FI</span>
          </div>

          {/* Battery Status */}
          <div className="flex items-center gap-1.5 font-mono text-[9px] text-cyan-400 font-bold bg-cyan-950/20 border border-cyan-500/10 px-2 py-1 rounded-lg">
            <BatteryCharging size={12} className="text-emerald-400" />
            <span>89% POWER</span>
          </div>

          {/* User profile with active status */}
          <div 
            onClick={() => {
              window.location.hash = "#admin";
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-950/40 to-black/60 border border-cyan-500/20 hover:border-cyan-400/40 rounded-xl px-3 py-1.5 cursor-pointer shadow-lg transition-all group shrink-0"
          >
            <div className="relative">
              {fbUser?.photoURL ? (
                <img src={fbUser.photoURL} alt="Profile" className="w-6 h-6 rounded-lg border border-cyan-500/30" />
              ) : (
                <div className="w-6 h-6 rounded-lg bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-black text-xs font-mono">
                  A
                </div>
              )}
              <div className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 bg-cyan-400 rounded-full border border-black" />
            </div>
            <div className="flex flex-col items-start leading-none">
              <span className="text-[10px] font-black tracking-wide text-white uppercase group-hover:text-cyan-300 transition-colors">BOSS ASLAM</span>
              <span className="text-[7px] font-bold text-cyan-400/60 uppercase font-mono mt-0.5 tracking-wider">ADMINISTRATOR</span>
            </div>
            <ChevronDownIcon className="w-2.5 h-2.5 text-cyan-500 group-hover:text-cyan-300 transition-all ml-1" />
          </div>
        </div>
      </header>

      {/* 2. MAIN HUB CONTENT (3-COLUMN RESPONSIVE LAYOUT) */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 my-4 overflow-hidden min-h-0 relative z-10">
        
        {/* LEFT COLUMN: MAIN NAVIGATION CONTROLS (col-span-3) */}
        <section className="col-span-1 lg:col-span-3 flex flex-col justify-between bg-black/60 border border-cyan-500/10 rounded-2xl p-4 backdrop-blur-md overflow-hidden relative">
          {/* Hologram lines background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none" />
          
          <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-250px)] pr-1 custom-scrollbar">
            <div className="border-b border-cyan-500/20 pb-2">
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400 font-mono block">MAIN INTERACTION MENU</span>
              <span className="text-[8px] font-mono text-white/40 block">SELECT DIRECT SYSTEM LINK</span>
            </div>

            {/* Menu Items Grid */}
            <div className="space-y-1.5">
              {[
                { label: "AI Chat Box", desc: "Interact via instant text layout", icon: MessageSquare, active: showChat, action: () => setShowChat(!showChat) },
                { label: "Voice Assistant", desc: "Trigger handsfree session", icon: Mic, active: isSessionActive, action: () => toggleListening() },
                { label: "Camera Vision", desc: "Enable neural video parsing", icon: Camera, active: isCameraOn, action: () => toggleCamera() },
                { label: "Image Generator", desc: "Craft custom generative visuals", icon: Sparkles, active: false, action: () => handleTextCommand("Make an image of a cyber core") },
                { label: "Trading Analysis", desc: "Financial charts diagnostic", icon: TrendingUp, active: false, action: () => handleTextCommand("Zoya, analyze financial trading trends") },
                { label: "Documents AI", desc: "Extract analytical text sheets", icon: FileText, active: false, action: () => handleTextCommand("Zoya, parse document information") },
                { label: "Browser Assistant", desc: "Automated internet search", icon: Compass, active: false, action: () => handleTextCommand("Search internet for quantum compute") },
                { label: "Zoya Memory State", desc: "Modify deep core parameters", icon: Brain, active: false, action: () => { setShowSystemPanel(true); setSystemPanelTab("history"); } },
                { label: "Calendar Schedules", desc: "Inbound agenda timelines", icon: Calendar, active: false, action: () => handleTextCommand("Show my agenda for this week") },
                { label: "Automated Tasks", desc: "Intelligent background tasks", icon: ListTodo, active: false, action: () => handleTextCommand("What background tasks are pending") },
                { label: "Secure Memo Notes", desc: "Boss secure crypto scratchpad", icon: StickyNote, active: false, action: () => handleTextCommand("Create secure memo note") },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={item.action}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all duration-300 relative overflow-hidden group ${
                      item.active 
                        ? "bg-cyan-500/15 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(0,255,255,0.15)]" 
                        : "bg-cyan-950/[0.04] border-cyan-500/5 hover:bg-cyan-500/10 hover:border-cyan-500/30 hover:shadow-[0_0_10px_rgba(0,255,255,0.05)]"
                    }`}
                  >
                    {/* Active Laser Line Accent */}
                    {item.active && (
                      <div className="absolute top-0 bottom-0 left-0 w-1 bg-cyan-400" />
                    )}
                    <div className={`p-1.5 rounded-lg border transition-all ${item.active ? "bg-cyan-950/60 border-cyan-400 text-cyan-300" : "bg-black/35 border-cyan-500/10 text-cyan-500/60 group-hover:text-cyan-400"}`}>
                      <Icon size={14} className={item.active ? "animate-pulse" : ""} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[11px] font-black uppercase text-white tracking-wider group-hover:text-cyan-300 transition-colors">{item.label}</span>
                      <span className="text-[8px] font-mono text-white/40 group-hover:text-white/60 truncate mt-0.5">{item.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* System Protected Indicator */}
          <div className="mt-4 pt-3 border-t border-cyan-500/10 flex items-center gap-3 bg-gradient-to-r from-emerald-950/20 to-black/40 border border-emerald-500/10 rounded-xl p-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
              <ShieldCheck size={16} className="animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider font-mono">ZOYA PROTECT</span>
              <span className="text-[8px] font-bold text-white/50 uppercase tracking-widest font-mono">SYSTEM SECURED • ALL ACTIVE SHIELDS NOMINAL</span>
            </div>
          </div>
        </section>

        {/* CENTER COLUMN: THE MAIN AI CORE & LIVE FEEDS (col-span-6) */}
        <section className="col-span-1 lg:col-span-6 flex flex-col justify-between gap-4 overflow-hidden">
          
          {/* CENTER BOX: CORE HUD SPHERE */}
          <div className="flex-1 flex flex-col justify-between bg-black/60 border border-cyan-500/15 rounded-2xl p-4 backdrop-blur-md relative overflow-hidden min-h-[350px]">
            {/* Ambient cyan backdrop light */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />
            
            {/* Top border tech indicators */}
            <div className="w-full flex justify-between items-center border-b border-cyan-500/20 pb-2 z-10">
              <div className="flex items-center gap-1.5 text-cyan-400 font-mono text-[9px]">
                <Activity size={10} className="animate-pulse" />
                <span>ZOYA AI CORE SYSTEM v6.0</span>
              </div>
              <div className="text-[8px] text-white/40 uppercase font-mono font-bold tracking-widest">
                THERMALS: NOMINAL 44°C
              </div>
            </div>

            {/* SPHERE HUD CENTERED CONTAINER */}
            <div className="flex-1 flex items-center justify-center relative my-4">
              
              {/* SURROUNDING METRICS (LEFT SIDE) */}
              <div className="absolute left-2 md:left-6 flex flex-col gap-3 font-mono text-[8px] text-cyan-500/80 uppercase border-r border-cyan-500/10 pr-4 md:pr-6 py-2">
                <div className="space-y-0.5">
                  <div className="text-white/40 font-bold">AI STATUS</div>
                  <div className="text-emerald-400 font-black flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> ACTIVE
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-white/40 font-bold">VOICE STATUS</div>
                  <div className="text-cyan-300 font-black">ONLINE (TX/RX)</div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-white/40 font-bold">VISION STATUS</div>
                  <div className={`font-black ${isCameraOn ? "text-cyan-300 animate-pulse" : "text-white/30"}`}>
                    {isCameraOn ? "FEED ENGAGED" : "OFFLINE"}
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-white/40 font-bold">LEARNING MODE</div>
                  <div className="text-cyan-300 font-black">ADAPTIVE CORE</div>
                </div>
              </div>

              {/* CONDITIONAL RENDERER: ROTATING CORE SPHERE OR ACTIVE CAMERA SCANNER */}
              {isCameraOn ? (
                <div className="relative w-44 h-44 md:w-56 md:h-56 rounded-full border border-cyan-500/30 overflow-hidden bg-black flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={getVideoStyle()}
                    className={`w-full h-full object-cover transition-all ${
                      visionFilter === "thermal" ? "hue-rotate-[180deg] saturate-[3] contrast-[1.5]" :
                      visionFilter === "night" ? "brightness-[1.2] sepia-[100%] hue-rotate-[60deg] saturate-[2]" :
                      visionFilter === "holographic" ? "brightness-[1.1] contrast-[1.3] saturate-[0.2] border border-cyan-500 text-cyan-300" : ""
                    }`}
                  />
                  {/* Holographic scanner target HUD */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.06)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 border border-dashed border-cyan-500/30 rounded-full animate-spin pointer-events-none" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full animate-pulse pointer-events-none" />
                  
                  {/* Filter / Mode Badge */}
                  <div className="absolute top-2 left-2 bg-black/85 px-1 py-0.5 rounded text-[6px] font-mono border border-cyan-500/20 text-cyan-400">
                    SENS_MODE: {visionFilter.toUpperCase()}
                  </div>

                  {/* Face scan progress */}
                  {isFaceScanning && (
                    <div className="absolute inset-2 border border-dashed border-emerald-400/40 rounded-full animate-pulse flex items-center justify-center bg-black/45">
                      <span className="text-[7px] font-mono text-emerald-400 font-bold tracking-widest">
                        SCANNING: {Math.round(faceScanningProgress)}%
                      </span>
                    </div>
                  )}

                  {/* Filter selector strip inside video */}
                  <div className="absolute bottom-2 inset-x-2 flex items-center justify-center gap-1">
                    {["standard", "thermal", "night", "holographic"].map((f) => (
                      <button
                        key={f}
                        onClick={() => setVisionFilter(f as any)}
                        className={`px-1 py-0.5 rounded text-[5px] font-mono uppercase border transition-colors ${
                          visionFilter === f 
                            ? "bg-cyan-500/30 border-cyan-400 text-cyan-300" 
                            : "bg-black/80 border-cyan-500/15 text-cyan-500/60 hover:bg-cyan-500/20"
                        }`}
                      >
                        {f.substring(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="relative w-44 h-44 md:w-56 md:h-56 flex items-center justify-center">
                  {/* Outer Hologram Circle 1 */}
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 rounded-full border border-dashed border-cyan-500/30 p-2"
                  />

                  {/* Outer Hologram Circle 2 */}
                  <motion.div 
                    animate={{ rotate: -360 }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-2 rounded-full border border-cyan-400/20"
                  />

                  {/* Cyber Radar Target Indicator */}
                  <div className="absolute inset-6 rounded-full border border-cyan-500/10 flex items-center justify-center">
                    <div className="w-1.5 h-full bg-cyan-500/5 animate-[spin_6s_infinite_linear]" />
                  </div>

                  {/* Main animated orb */}
                  <motion.div
                    animate={{
                      scale: appState === "speaking" ? [1, 1.15, 0.95, 1.1, 1] : appState === "listening" ? [1, 1.04, 1] : [1, 1.01, 1],
                      boxShadow: appState === "speaking"
                        ? ["0 0 25px rgba(236,72,153,0.3)", "0 0 50px rgba(236,72,153,0.6)", "0 0 25px rgba(236,72,153,0.3)"]
                        : appState === "listening"
                          ? ["0 0 25px rgba(34,211,238,0.3)", "0 0 50px rgba(34,211,238,0.5)", "0 0 25px rgba(34,211,238,0.3)"]
                          : ["0 0 15px rgba(16,185,129,0.2)", "0 0 30px rgba(16,185,129,0.3)", "0 0 15px rgba(16,185,129,0.2)"]
                    }}
                    transition={{ duration: appState === "speaking" ? 0.6 : 2, repeat: Infinity, ease: "easeInOut" }}
                    className={`w-28 h-28 md:w-36 md:h-36 rounded-full border flex flex-col items-center justify-center text-center p-4 backdrop-blur-2xl transition-colors duration-700 select-none z-10 ${
                      appState === "speaking"
                        ? "bg-pink-950/20 border-pink-500/40 shadow-pink-500/40"
                        : appState === "listening"
                          ? "bg-cyan-950/20 border-cyan-500/40 shadow-cyan-500/40"
                          : "bg-emerald-950/10 border-emerald-500/20 shadow-emerald-500/20"
                    }`}
                  >
                    <span className="text-[10px] font-mono tracking-[0.25em] text-white/50 block font-bold">ZOYA CORE</span>
                    <div className="h-0.5 w-12 bg-cyan-500/30 my-1 md:my-1.5" />
                    <span className={`text-[12px] md:text-sm font-black uppercase tracking-wider font-mono block ${appState === "speaking" ? "text-pink-400" : appState === "listening" ? "text-cyan-400 animate-pulse" : "text-emerald-400"}`}>
                      {appState === "idle" ? "READY" : appState}
                    </span>
                    <span className="text-[8px] font-mono text-white/30 block mt-0.5 tracking-widest leading-none">SYS_OK</span>
                  </motion.div>
                </div>
              )}

              {/* SURROUNDING METRICS (RIGHT SIDE) */}
              <div className="absolute right-2 md:right-6 flex flex-col gap-3 font-mono text-[8px] text-cyan-500/80 uppercase border-l border-cyan-500/10 pl-4 md:pl-6 py-2 text-right">
                <div className="space-y-0.5">
                  <div className="text-white/40 font-bold">MEMORY</div>
                  <div className="text-cyan-300 font-black">63% COMMITTED</div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-white/40 font-bold">CPU USAGE</div>
                  <div className="text-cyan-300 font-black">34% (8-THREAD)</div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-white/40 font-bold">SYSTEM TEMP</div>
                  <div className="text-cyan-300 font-black">44°C STABLE</div>
                </div>
                <div className="space-y-0.5">
                  <div className="text-white/40 font-bold">UPTIME</div>
                  <div className="text-cyan-300 font-black">2h 45m STATUS</div>
                </div>
              </div>

            </div>

            {/* SOUNDWAVE GRAPH MODULE */}
            <div className="w-full flex items-center justify-between gap-4 mt-2 border-t border-cyan-500/10 pt-3">
              <span className="text-[8px] font-mono text-white/40 uppercase font-black tracking-widest shrink-0">WAVE PATTERN DICTION</span>
              <div className="flex-1 flex justify-center items-center gap-1.5 h-6">
                {[...Array(24)].map((_, i) => {
                  let factor = 1;
                  if (appState === "speaking") {
                    factor = i % 2 === 0 ? 30 : 15;
                  } else if (appState === "listening") {
                    factor = i % 3 === 0 ? 20 : 8;
                  } else if (appState === "processing") {
                    factor = i % 4 === 0 ? 12 : 4;
                  } else {
                    factor = 2; // Flatline-ish
                  }
                  return (
                    <motion.div
                      key={i}
                      animate={{
                        height: appState === "idle" ? [3, 4, 3] : [3, factor + Math.random() * 8, 3]
                      }}
                      transition={{
                        duration: 0.4 + (i % 3) * 0.1,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className={`w-0.5 rounded-full ${
                        appState === "speaking" 
                          ? "bg-pink-500" 
                          : appState === "listening" 
                            ? "bg-cyan-400" 
                            : appState === "processing" 
                              ? "bg-violet-400 animate-pulse" 
                              : "bg-cyan-950/40"
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-[8px] font-mono text-cyan-400 font-black shrink-0 tracking-wider">
                {appState === "speaking" ? "TX_SPEAKING" : appState === "listening" ? "RX_LISTENING" : "SYS_STANDBY"}
              </span>
            </div>
          </div>

          {/* QUICK ACTIONS ROW */}
          <div className="flex justify-between items-center bg-black/60 border border-cyan-500/10 rounded-xl p-2 px-3 backdrop-blur-md">
            <span className="text-[9px] font-black uppercase text-white/35 font-mono tracking-widest mr-2 shrink-0">QUICK LINKS</span>
            <div className="flex flex-wrap items-center gap-2">
              <button 
                onClick={() => setShowChat(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/45 hover:bg-cyan-500/20 border border-cyan-500/15 hover:border-cyan-400 text-xs font-bold transition-all uppercase font-mono tracking-wider text-cyan-300"
              >
                <MessageSquare size={11} /> New Chat
              </button>
              <button 
                onClick={() => toggleListening()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/45 hover:bg-cyan-500/20 border border-cyan-500/15 hover:border-cyan-400 text-xs font-bold transition-all uppercase font-mono tracking-wider text-cyan-300"
              >
                <PhoneCall size={11} /> Voice Call
              </button>
              <button 
                onClick={() => toggleCamera()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/45 hover:bg-cyan-500/20 border border-cyan-500/15 hover:border-cyan-400 text-xs font-bold transition-all uppercase font-mono tracking-wider text-cyan-300"
              >
                <Camera size={11} /> Camera Vision
              </button>
              <button 
                onClick={() => toggleScreenShare()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/45 hover:bg-cyan-500/20 border border-cyan-500/15 hover:border-cyan-400 text-xs font-bold transition-all uppercase font-mono tracking-wider text-cyan-300"
              >
                <MonitorUp size={11} /> Share Screen
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/45 hover:bg-cyan-500/20 border border-cyan-500/15 hover:border-cyan-400 text-xs font-bold transition-all uppercase font-mono tracking-wider text-cyan-300"
              >
                <Upload size={11} /> Upload
              </button>
            </div>
          </div>

          {/* LOWER SECTION: TERMINAL CONSOLE & AI NEURAL ACTIVITY GRAPH */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[180px]">
            {/* TERMINAL CONSOLE BOX */}
            <div className="flex flex-col bg-[#010408]/90 border border-cyan-500/20 rounded-xl p-3 backdrop-blur-md overflow-hidden font-mono text-[9px] relative group text-cyan-400">
              <div className="flex justify-between items-center border-b border-cyan-500/20 pb-1.5 mb-1.5 shrink-0 select-none">
                <div className="flex items-center gap-1.5 text-cyan-300 font-bold">
                  <Terminal size={11} />
                  <span>ZOYA SECURE SHELL TERMINAL</span>
                </div>
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar leading-tight text-cyan-400/90 font-medium">
                {terminalLogs.map((log, index) => (
                  <div key={index} className="break-all">{log}</div>
                ))}
                <div ref={terminalEndRef} />
              </div>
              <form onSubmit={handleTerminalSubmit} className="mt-1.5 border-t border-cyan-500/10 pt-1 flex items-center gap-1.5 shrink-0 select-none">
                <span className="text-cyan-300 font-bold select-none">zoya@core:~$</span>
                <input
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder="enter code command sequences..."
                  className="flex-1 bg-transparent border-none outline-none text-cyan-300 placeholder:text-cyan-500/30 text-[9px] font-mono leading-none"
                />
                <button type="submit" className="hidden" />
              </form>
            </div>

            {/* AI ACTIVITY NEURAL GRAPH BOX */}
            <div className="flex flex-col bg-black/60 border border-cyan-500/10 rounded-xl p-3 backdrop-blur-md overflow-hidden relative">
              <div className="flex justify-between items-center border-b border-cyan-500/20 pb-1.5 mb-1.5 select-none font-mono text-[9px]">
                <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
                  <Activity size={11} className="animate-pulse" />
                  <span>AI ACTIVITY INTEGRATION WAVE</span>
                </div>
                <span className="text-cyan-500/60 font-black">RATE: 4.8 GFLOPS</span>
              </div>
              <div className="flex-1 flex items-center justify-center relative overflow-hidden">
                {/* Simulated Neural Network Lines SVG background */}
                <svg className="w-full h-full text-cyan-500/15" viewBox="0 0 200 100">
                  <motion.path
                    d="M10,50 Q40,10 80,60 T140,40 T190,50"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="4 2"
                    animate={{ strokeDashoffset: [0, -100] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.path
                    d="M10,50 Q40,80 80,30 T140,80 T190,50"
                    fill="none"
                    stroke="rgba(0, 255, 255, 0.4)"
                    strokeWidth="1.5"
                    animate={{ strokeDashoffset: [0, 100] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  />
                  {/* Nodes */}
                  <circle cx="10" cy="50" r="2.5" fill="#06b6d4" className="animate-pulse" />
                  <circle cx="50" cy="35" r="3" fill="#10b981" />
                  <circle cx="100" cy="45" r="2.5" fill="#06b6d4" />
                  <circle cx="150" cy="65" r="3" fill="#ec4899" className="animate-pulse" />
                  <circle cx="190" cy="50" r="2.5" fill="#10b981" />
                </svg>
                <div className="absolute inset-0 flex flex-col justify-end p-2 select-none">
                  <div className="flex justify-between items-center font-mono text-[7px] text-white/40">
                    <span>TRANSLATION FIDELITY: 99.8%</span>
                    <span>LATENCY: 12ms</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </section>

        {/* RIGHT COLUMN: LIVE AI SYSTEM STATUS & GRAPHIC GAUGES (col-span-3) */}
        <section className="col-span-1 lg:col-span-3 flex flex-col justify-between bg-black/60 border border-cyan-500/10 rounded-2xl p-4 backdrop-blur-md overflow-hidden relative">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none" />
          
          <div className="space-y-4 overflow-y-auto max-h-[calc(100vh-250px)] pr-1 custom-scrollbar">
            
            {/* LIVE AI PROCESS ENGINE STATS */}
            <div className="space-y-2">
              <div className="border-b border-cyan-500/20 pb-1.5 select-none font-mono">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400 block">LIVE AI SYSTEM ENGINE</span>
                <span className="text-[8px] text-white/40 block">REAL-TIME DAEMON INTEGRATION</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5 font-mono text-[9px]">
                {[
                  { name: "Core System Module", status: "ONLINE", ok: true },
                  { name: "Neural Analytics Core", status: "ONLINE", ok: true },
                  { name: "Deep Cognitive Engine", status: "ONLINE", ok: true },
                  { name: "Natural Language Parser", status: "ONLINE", ok: true },
                  { name: "Neural Vision Module", status: "ONLINE", ok: true },
                  { name: "Synthesizer Voice Block", status: "ONLINE", ok: true }
                ].map((item, index) => (
                  <div key={index} className="flex justify-between items-center border-b border-cyan-500/5 pb-1">
                    <span className="text-white/60 font-bold uppercase">{item.name}</span>
                    <span className="text-emerald-400 font-black flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* SYSTEM MONITOR (CIRCULAR OR BAR DIALS) */}
            <div className="space-y-2 select-none">
              <div className="border-b border-cyan-500/20 pb-1.5 font-mono">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400 block">SYSTEM DIAGNOSTIC GAUGES</span>
                <span className="text-[8px] text-white/40 block">HARDWARE LOADMETRICS</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { label: "CPU CORE", value: "34%", color: "text-cyan-400" },
                  { label: "RAM CHIP", value: "63%", color: "text-emerald-400" },
                  { label: "DISK IO", value: "71%", color: "text-violet-400" }
                ].map((stat, idx) => (
                  <div key={idx} className="bg-[#050c12]/50 border border-cyan-500/10 rounded-xl p-2 flex flex-col items-center justify-center font-mono">
                    <span className="text-[7px] text-white/40 font-bold block mb-1">{stat.label}</span>
                    <div className="relative w-12 h-12 flex items-center justify-center">
                      {/* Circle background */}
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path className="text-cyan-950" strokeWidth="2.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path className={stat.color} strokeDasharray={`${parseFloat(stat.value)}, 100`} strokeWidth="3" stroke="currentColor" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      </svg>
                      <span className={`absolute text-[9px] font-black ${stat.color}`}>{stat.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* API CONNECTIONS */}
            <div className="space-y-2">
              <div className="border-b border-cyan-500/20 pb-1.5 font-mono select-none">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400 block">LLM PROVIDER LINK NODES</span>
                <span className="text-[8px] text-white/40 block">INTEGRATED HYPERLINK BRIDGES</span>
              </div>
              <div className="space-y-1.5 font-mono text-[9px]">
                {[
                  { name: "GOOGLE GEMINI CORE v1.5", desc: "Active API Tunnel Bound", connected: true },
                  { name: "OPENAI GPT-4o ENGINE", desc: "Access Route Nominal", connected: true },
                  { name: "ANTHROPIC CLAUDE 3.5", desc: "Route Endpoint Active", connected: true },
                  { name: "X-AI GROK CORE v3", desc: "Secondary Tunnel Live", connected: true }
                ].map((api, idx) => (
                  <div key={idx} className="bg-black/35 border border-cyan-500/5 hover:border-cyan-500/20 rounded-xl p-2 flex justify-between items-center transition-colors">
                    <div className="flex flex-col">
                      <span className="text-white/80 font-bold uppercase text-[8px]">{api.name}</span>
                      <span className="text-[7px] text-white/40 mt-0.5">{api.desc}</span>
                    </div>
                    <span className="text-emerald-400 font-black flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" /> LINKED
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* NETWORK SPEED MONITOR */}
            <div className="space-y-2">
              <div className="border-b border-cyan-500/20 pb-1.5 font-mono select-none">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400 block">BANDWIDTH FLOW MONITOR</span>
                <span className="text-[8px] text-white/40 block">I/O REAL-TIME SPEEDS</span>
              </div>
              <div className="bg-[#050c12]/40 border border-cyan-500/10 rounded-xl p-2.5 font-mono text-[9px] space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <ArrowDown className="w-3 h-3 text-emerald-400 animate-bounce" />
                    <span className="text-white/60">DOWNLOAD FLOW</span>
                  </div>
                  <span className="text-emerald-400 font-black text-[10px]">86.4 MBPS</span>
                </div>
                <div className="flex justify-between items-center border-t border-cyan-500/5 pt-2">
                  <div className="flex items-center gap-1.5">
                    <ArrowUp className="w-3 h-3 text-cyan-400 animate-bounce" style={{ animationDelay: "0.2s" }} />
                    <span className="text-white/60">UPLOAD EMISSION</span>
                  </div>
                  <span className="text-cyan-400 font-black text-[10px]">42.7 MBPS</span>
                </div>
                <div className="flex justify-between items-center border-t border-cyan-500/5 pt-2 text-[8px] text-white/40">
                  <span>PING RATIO: 12 MS</span>
                  <span>SSL HANDSHAKE: Nominal</span>
                </div>
              </div>
            </div>

          </div>
        </section>

      </main>

      {/* 3. BOTTOM CONTROLS FOOTER PANEL (BOTTOM PANEL) */}
      <footer className="w-full flex flex-col gap-3.5 items-center justify-center z-20 shrink-0 bg-black/45 border-t border-cyan-500/20 p-4 rounded-xl backdrop-blur-md">
        
        {/* UPPER CONTROLS BAR: HEY ZOYA, MICROPHONE, BIG DIAL, PRIVACY ETC */}
        <div className="w-full flex flex-col md:flex-row justify-between items-center gap-4 px-4">
          
          {/* Left Block: Hey Zoya Quick Action Trigger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => toggleListening()}
              disabled={isStartingSession || isCoolingDown}
              className={`group flex items-center gap-3 px-5 py-2.5 rounded-full border text-xs font-black uppercase tracking-wider transition-all duration-300 font-mono shadow-[0_0_15px_rgba(0,0,0,0.5)] ${
                isSessionActive
                  ? "bg-red-500/15 border-red-500/40 text-red-400 hover:bg-red-500/35"
                  : isCoolingDown
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-400 animate-pulse"
                    : "bg-cyan-950/30 border-cyan-500/20 text-cyan-400 hover:border-cyan-400 hover:bg-cyan-950/60"
              }`}
            >
              {isSessionActive ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  <span>TRANSMITTING INBOUND</span>
                </>
              ) : isCoolingDown ? (
                <span>RESTING ({cooldownTimer}S)</span>
              ) : (
                <>
                  <Sparkles size={13} className="text-cyan-400 group-hover:animate-bounce" />
                  <span>HEY ZOYA, TAP TO SPEAK</span>
                </>
              )}
            </button>

            {/* Quick toggles */}
            <div className="flex items-center bg-black/40 border border-cyan-500/10 rounded-full p-1 shadow-lg">
              <button
                onClick={() => setIsMicMuted(!isMicMuted)}
                className={`p-2.5 rounded-full transition-all ${isMicMuted ? "bg-red-500/20 text-red-400" : "text-cyan-500/60 hover:text-cyan-300 hover:bg-white/5"}`}
                title={isMicMuted ? "Unmute Microphone" : "Mute Microphone"}
              >
                {isMicMuted ? <MicOff size={14} /> : <Mic size={14} />}
              </button>
              <button
                onClick={toggleCamera}
                className={`p-2.5 rounded-full transition-all ${isCameraOn ? "bg-cyan-500/20 text-cyan-300" : "text-cyan-500/60 hover:text-cyan-300 hover:bg-white/5"}`}
                title={isCameraOn ? "Disable Camera" : "Enable Camera"}
              >
                {isCameraOn ? <Camera size={14} /> : <CameraOff size={14} />}
              </button>
              <button
                onClick={toggleScreenShare}
                className={`p-2.5 rounded-full transition-all ${isScreenSharing ? "bg-red-500/20 text-red-400" : "text-cyan-500/60 hover:text-cyan-300 hover:bg-white/5"}`}
                title={isScreenSharing ? "Disable Screen Share" : "Enable Screen Share"}
              >
                {isScreenSharing ? <MonitorX size={14} /> : <MonitorUp size={14} />}
              </button>
            </div>
          </div>

          {/* Center Block: HUGE GLOWING HOLOGRAPHIC ROTATING DIAL BUTTON */}
          <div className="relative flex items-center justify-center select-none">
            {/* Spinning Holographic Halo */}
            <div className="absolute w-20 h-20 rounded-full border border-dashed border-cyan-400/40 animate-spin" />
            <div className="absolute w-16 h-16 rounded-full border border-cyan-500/10 animate-[spin_10s_infinite_reverse_linear]" />

            {/* Main Holographic "Z" Dial Button */}
            <button
              onClick={() => toggleListening()}
              disabled={isStartingSession}
              className={`w-14 h-14 rounded-full border-2 flex items-center justify-center shadow-2xl relative select-none transition-all duration-300 active:scale-90 ${
                isSessionActive
                  ? "bg-gradient-to-tr from-pink-600 to-rose-700 border-pink-400 shadow-[0_0_25px_rgba(236,72,153,0.6)] animate-pulse"
                  : isStartingSession
                    ? "bg-cyan-950 border-cyan-500/30 cursor-not-allowed text-cyan-500/30"
                    : "bg-gradient-to-tr from-cyan-600 to-emerald-700 border-cyan-400 hover:border-cyan-300 shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:shadow-[0_0_30px_rgba(0,255,255,0.7)] hover:scale-105"
              }`}
            >
              {isStartingSession ? (
                <Loader2 size={20} className="animate-spin text-cyan-500" />
              ) : (
                <span className="text-xl font-black tracking-tighter text-white select-none font-mono drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]">
                  Z
                </span>
              )}
            </button>
          </div>

          {/* Right Block: File upload, Terminal toggles, settings, privacy */}
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-black/40 border border-cyan-500/10 rounded-full p-1 shadow-lg">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-full text-cyan-500/60 hover:text-cyan-300 hover:bg-white/5 transition-all"
                title="Upload secure data document"
              >
                <Upload size={14} />
              </button>
              <button
                onClick={() => setShowChat(!showChat)}
                className={`p-2.5 rounded-full transition-all ${showChat ? "bg-cyan-500/20 text-cyan-300" : "text-cyan-500/60 hover:text-cyan-300 hover:bg-white/5"}`}
                title="Launch smart Chat window"
              >
                <MessageSquare size={14} />
              </button>
              <button
                onClick={() => setShowSystemPanel(true)}
                className="p-2.5 rounded-full text-cyan-500/60 hover:text-cyan-300 hover:bg-white/5 transition-all"
                title="System Settings Configuration"
              >
                <Settings size={14} />
              </button>
              <button
                onClick={() => setIsPrivacyMode(!isPrivacyMode)}
                className={`p-2.5 rounded-full transition-all ${isPrivacyMode ? "bg-rose-500/20 text-rose-400" : "text-cyan-500/60 hover:text-cyan-300 hover:bg-white/5"}`}
                title={isPrivacyMode ? "Disable Privacy Mode Applock" : "Enable Privacy Mode Applock"}
              >
                {isPrivacyMode ? <Lock size={14} /> : <Unlock size={14} />}
              </button>
            </div>
          </div>

        </div>

        {/* BOTTOM METADATA BAR INDICATORS */}
        <div className="w-full border-t border-cyan-500/10 pt-2.5 flex flex-col md:flex-row justify-between items-center gap-2 font-mono text-[8px] text-white/30 tracking-widest uppercase select-none">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Shield size={10} className="text-cyan-500" /> ENCRYPTION: AES-256</span>
            <span className="flex items-center gap-1"><ShieldCheck size={10} className="text-emerald-500" /> SECURITY LEVEL: MAXIMUM</span>
            <span className="flex items-center gap-1"><Activity size={10} className="text-cyan-500" /> FIREWALL: ACTIVE MODULE</span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>ALL SYSTEMS INTACT AND OPERATIONAL</span>
          </div>
        </div>

      </footer>
    </div>
  );
}

// Simple icon props replacement helper
function ChevronDownIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2.5}
      stroke="currentColor"
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  );
}
