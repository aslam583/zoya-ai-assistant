import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Globe, ArrowLeft, ArrowRight, RotateCw, Plus, Trash2, Mic, MicOff, Search,
  Volume2, VolumeX, ShieldAlert, Sparkles, MonitorCheck, HelpCircle, Check, Play,
  Pause, ChevronRight, Send, Star, Compass, Settings, AlertCircle, X, Shield, Key,
  Lock, ArrowUp, ArrowDown, ExternalLink, Bookmark, Laptop, Smartphone, Eye,
  Sliders, MessageSquare, TrendingUp, Cpu, Copy, FileText, LayoutGrid, CheckSquare
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

// Mock Bookmark Type
interface BookmarkItem {
  id: string;
  name: string;
  url: string;
}

// Simulated Tab Type
interface BrowserTab {
  id: string;
  title: string;
  url: string;
  history: string[];
  historyIndex: number;
}

export default function ZoyaBrowserAssistant() {
  // Navigation & Browser State
  const [tabs, setTabs] = useState<BrowserTab[]>([
    { id: "1", title: "Google", url: "https://www.google.com", history: ["https://www.google.com"], historyIndex: 0 }
  ]);
  const [activeTabId, setActiveTabId] = useState<string>("1");
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([
    { id: "1", name: "Google", url: "https://www.google.com" },
    { id: "2", name: "YouTube", url: "https://www.youtube.com" },
    { id: "3", name: "TradingView", url: "https://www.tradingview.com" },
    { id: "4", name: "Quotex", url: "https://www.quotex.com" },
    { id: "5", name: "Facebook", url: "https://www.facebook.com" },
    { id: "6", name: "Gmail", url: "https://mail.google.com" },
    { id: "7", name: "GitHub", url: "https://github.com" },
    { id: "8", name: "ChatGPT", url: "https://chat.openai.com" },
    { id: "9", name: "My Website", url: "https://aslam.dev" }
  ]);
  
  // Custom Viewport Toggle
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [urlInput, setUrlInput] = useState<string>("https://www.google.com");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Copilot AI Assistant States
  const [copilotInput, setCopilotInput] = useState<string>("");
  const [copilotMessages, setCopilotMessages] = useState<any[]>([
    {
      id: "1",
      sender: "zoya",
      text: "Arey Aslam! Ready to dominate the web? I'm your Neural Assistant. Ask me to navigate, search, analyze trading charts, or even auto-fill secure forms for you! Let's get going, jaan! 😘",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [voiceFeedback, setVoiceFeedback] = useState<boolean>(true);
  const [activeTask, setActiveTask] = useState<string | null>(null);

  // Privacy & Consent
  const [permissions, setPermissions] = useState({
    screenAccess: false,
    microphone: false,
    camera: false,
    files: false
  });
  const [showPermissionModal, setShowPermissionModal] = useState<boolean>(false);
  const [pendingPermissionType, setPendingPermissionType] = useState<string | null>(null);
  
  // Search Inside Webpage State
  const [pageSearchQuery, setPageSearchQuery] = useState<string>("");
  const [pageSearchResultsCount, setPageSearchResultsCount] = useState<number>(0);
  const [pageSearchActiveIndex, setPageSearchActiveIndex] = useState<number>(0);
  const [showPageSearch, setShowPageSearch] = useState<boolean>(false);

  // Interactive Screen assistant scanning states
  const [isScanningScreen, setIsScanningScreen] = useState<boolean>(false);
  const [highlightedElements, setHighlightedElements] = useState<string[]>([]);
  const [selectedElementInfo, setSelectedElementInfo] = useState<string | null>(null);

  // Form filling simulated state
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
    subject: "",
    message: "",
    searchTerms: ""
  });
  const [isTypingLive, setIsTypingLive] = useState<boolean>(false);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [pendingFormSubmitAction, setPendingFormSubmitAction] = useState<() => void>(() => {});
  const [confirmModalText, setConfirmModalText] = useState<string>("");

  // Trading States (Recharts Simulation)
  const [tradingAsset, setTradingAsset] = useState<string>("BTC/USD");
  const [tradingTimeframe, setTradingTimeframe] = useState<string>("5M");
  const [tradingType, setTradingType] = useState<"BUY" | "SELL" | null>(null);
  const [tradingAmount, setTradingAmount] = useState<number>(100);
  const [tradingLeverage, setTradingLeverage] = useState<number>(10);
  const [activeIndicators, setActiveIndicators] = useState<string[]>(["RSI", "EMA"]);
  const [tradingHistory, setTradingHistory] = useState<any[]>([
    { time: "09:00", price: 61200 },
    { time: "09:05", price: 61150 },
    { time: "09:10", price: 61320 },
    { time: "09:15", price: 61280 },
    { time: "09:20", price: 61450 },
    { time: "09:25", price: 61600 },
    { time: "09:30", price: 61510 },
    { time: "09:35", price: 61730 },
    { time: "09:40", price: 61920 },
    { time: "09:45", price: 61850 },
    { time: "09:50", price: 62100 },
    { time: "09:55", price: 62340 },
    { time: "10:00", price: 62210 }
  ]);
  const [zoyaSignal, setZoyaSignal] = useState<{ type: "BUY" | "SELL"; confidence: number; reason: string } | null>({
    type: "BUY",
    confidence: 94,
    reason: "EMA Bullish Cross detected with heavy RSI oversold rebound structure."
  });
  const [liveTrades, setLiveTrades] = useState<any[]>([]);

  // YouTube Simulated States
  const [youtubeVideoPlaying, setYoutubeVideoPlaying] = useState<boolean>(false);
  const [youtubeSearch, setYoutubeSearch] = useState<string>("");
  const [youtubeCurrentVideo, setYoutubeCurrentVideo] = useState({
    title: "TIK MEDIA - Dynamic SMM Sensation with AI Autonomy",
    views: "1.2M views",
    channel: "Aslam AI Labs",
    duration: "12:45"
  });

  // Reference for voice synthesis and scrolling
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Sync address bar input with active tab URL
  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];
  useEffect(() => {
    setUrlInput(activeTab.url);
  }, [activeTab.url, activeTabId]);

  // Handle keyboard shortcuts (Alt + B = Back, Alt + F = Forward, Alt + R = Refresh, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey) {
        if (e.key === "b" || e.key === "B") {
          e.preventDefault();
          handleBrowserNavigation("back");
        } else if (e.key === "f" || e.key === "F") {
          e.preventDefault();
          handleBrowserNavigation("forward");
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          handleBrowserNavigation("refresh");
        } else if (e.key === "t" || e.key === "T") {
          e.preventDefault();
          handleOpenNewTab();
        } else if (e.key === "w" || e.key === "W") {
          e.preventDefault();
          handleCloseTab(activeTabId);
        } else if (e.key === "s" || e.key === "S") {
          e.preventDefault();
          setShowPageSearch(prev => !prev);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tabs, activeTabId]);

  // Voice Speech Synthesis implementation
  const speakZoya = (text: string) => {
    if (!voiceFeedback) return;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*#_`]/g, ""); // strip markdown formatting
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.05;
      utterance.pitch = 1.2;
      
      // Try to find a nice female Indian voice if available, fallback to default
      const voices = window.speechSynthesis.getVoices();
      const premiumVoice = voices.find(v => v.lang.includes("en-IN") || v.lang.includes("en-US") || v.lang.includes("hi-IN"));
      if (premiumVoice) {
        utterance.voice = premiumVoice;
      }
      
      window.speechSynthesis.speak(utterance);
      speechRef.current = utterance;
    }
  };

  // Browser Navigation triggers
  const handleBrowserNavigation = (action: "back" | "forward" | "refresh") => {
    if (action === "refresh") {
      setIsRefreshing(true);
      setTimeout(() => setIsRefreshing(false), 800);
      return;
    }

    setTabs(prev => prev.map(tab => {
      if (tab.id === activeTabId) {
        let newIndex = tab.historyIndex;
        if (action === "back" && tab.historyIndex > 0) {
          newIndex = tab.historyIndex - 1;
        } else if (action === "forward" && tab.historyIndex < tab.history.length - 1) {
          newIndex = tab.historyIndex + 1;
        }
        return {
          ...tab,
          historyIndex: newIndex,
          url: tab.history[newIndex]
        };
      }
      return tab;
    }));
  };

  const navigateToUrl = (targetUrl: string) => {
    setTabs(prev => prev.map(tab => {
      if (tab.id === activeTabId) {
        const cleanUrl = targetUrl.startsWith("http://") || targetUrl.startsWith("https://") 
          ? targetUrl 
          : `https://${targetUrl}`;
        const newHistory = tab.history.slice(0, tab.historyIndex + 1);
        newHistory.push(cleanUrl);
        return {
          ...tab,
          url: cleanUrl,
          history: newHistory,
          historyIndex: newHistory.length - 1,
          title: getWebsiteTitleFromUrl(cleanUrl)
        };
      }
      return tab;
    }));
  };

  const getWebsiteTitleFromUrl = (url: string) => {
    try {
      const hostname = new URL(url).hostname;
      return hostname.replace("www.", "").split(".")[0].toUpperCase();
    } catch {
      return "WEB PAGE";
    }
  };

  // Tab management
  const handleOpenNewTab = () => {
    const newId = (tabs.length + 1).toString();
    setTabs(prev => [
      ...prev,
      { id: newId, title: "Google", url: "https://www.google.com", history: ["https://www.google.com"], historyIndex: 0 }
    ]);
    setActiveTabId(newId);
  };

  const handleCloseTab = (id: string) => {
    if (tabs.length <= 1) return;
    const remainingTabs = tabs.filter(t => t.id !== id);
    setTabs(remainingTabs);
    if (activeTabId === id) {
      setActiveTabId(remainingTabs[remainingTabs.length - 1].id);
    }
  };

  // Simulated Voice Command handling (Triggered when user clicks microphone)
  const triggerVoiceCommand = () => {
    if (!permissions.microphone) {
      requestPermission("microphone");
      return;
    }

    setIsListening(true);
    speakZoya("Hmm listening Aslam, speak your command...");
    
    // Simulate Speech Recognition
    setTimeout(() => {
      setIsListening(false);
      // Randomly execute a sample command
      const sampleCommands = [
        "Open TradingView",
        "Search website for custom SMM panel",
        "Go back",
        "Scroll down",
        "Summarize page content",
        "Zoya explain the charts please"
      ];
      const randomCommand = sampleCommands[Math.floor(Math.random() * sampleCommands.length)];
      handleAssistantCommand(randomCommand);
    }, 3000);
  };

  // Handle privacy permissions
  const requestPermission = (type: "screenAccess" | "microphone" | "camera" | "files") => {
    setPendingPermissionType(type);
    setShowPermissionModal(true);
  };

  const grantPermission = () => {
    if (pendingPermissionType) {
      setPermissions(prev => ({ ...prev, [pendingPermissionType]: true }));
      setShowPermissionModal(false);
      speakZoya(`Arey, shabash Aslam! You granted me ${pendingPermissionType} permission. Ready to roll!`);
      setPendingPermissionType(null);
    }
  };

  // Direct AI interpretation layer
  const handleAssistantCommand = async (commandText: string) => {
    if (!commandText.trim()) return;
    setIsProcessing(true);
    
    // Add User message
    const userMsg = {
      id: Math.random().toString(),
      sender: "user",
      text: commandText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setCopilotMessages(prev => [...prev, userMsg]);
    setCopilotInput("");

    // Simulate AI thinking and output actions
    setTimeout(() => {
      const lower = commandText.toLowerCase();
      let replyText = "";
      
      // 1. Navigation Commands
      if (lower.includes("open google")) {
        navigateToUrl("https://www.google.com");
        replyText = "Theek ache Aslam, Google search is open on your command. What are we searching today?";
      } else if (lower.includes("open youtube")) {
        navigateToUrl("https://www.youtube.com");
        replyText = "YouTube khule diyechi Aslam! Watch your video or search for SMM Sensation trends.";
      } else if (lower.includes("open tradingview") || lower.includes("open trading view")) {
        navigateToUrl("https://www.tradingview.com");
        replyText = "TradingView charts open active, boss! I'm scanning real-time asset candlesticks now.";
      } else if (lower.includes("open quotex")) {
        navigateToUrl("https://www.quotex.com");
        replyText = "Quotex live option screen loaded securely. Risk level looks perfectly calculated.";
      } else if (lower.includes("open binance")) {
        navigateToUrl("https://www.binance.com");
        replyText = "Binance digital exchange dashboard launched. Ready for fast manual signals!";
      } else if (lower.includes("open facebook")) {
        navigateToUrl("https://www.facebook.com");
        replyText = "Facebook feed loaded in browser simulation. Safe and secure.";
      } else if (lower.includes("open gmail")) {
        navigateToUrl("https://mail.google.com");
        replyText = "Gmail inbox accessed, Aslam. You have new inquiries for TIK MEDIA panel.";
      } else if (lower.includes("open github")) {
        navigateToUrl("https://github.com");
        replyText = "GitHub secure repository portal open. Full production-ready commits nominal.";
      } else if (lower.includes("open chatgpt")) {
        navigateToUrl("https://chat.openai.com");
        replyText = "ChatGPT interface loaded. But remember, I am your primary custom neural brain! 😉";
      } else if (lower.includes("open my website") || lower.includes("open aslam.dev")) {
        navigateToUrl("https://aslam.dev");
        replyText = "MD ASLAM Personal Portal is live on screen. Looking stunning as always, boss!";
      } else if (lower.startsWith("open ") && lower.length > 5) {
        const potentialUrl = lower.replace("open ", "");
        navigateToUrl(potentialUrl);
        replyText = `Understood. Loading website ${potentialUrl} inside our browser viewport tab.`;
      }
      
      // 2. Browser Interface Action Commands
      else if (lower.includes("go back") || lower.includes("navigate back")) {
        handleBrowserNavigation("back");
        replyText = "Going back to previous screen page history.";
      } else if (lower.includes("go forward")) {
        handleBrowserNavigation("forward");
        replyText = "Moving forward in history cache layers.";
      } else if (lower.includes("refresh") || lower.includes("reload")) {
        handleBrowserNavigation("refresh");
        replyText = "Refreshed the page, clearing active caching overlays.";
      } else if (lower.includes("zoom in")) {
        setZoomLevel(prev => Math.min(prev + 10, 150));
        replyText = "Zoom level increased to focus on smaller structural layouts.";
      } else if (lower.includes("zoom out")) {
        setZoomLevel(prev => Math.max(prev - 10, 75));
        replyText = "Zoom level decreased to present broader visual metrics.";
      } else if (lower.includes("scroll down")) {
        triggerWebpageScroll("down");
        replyText = "Scrolling page downward to find more contents.";
      } else if (lower.includes("scroll up")) {
        triggerWebpageScroll("up");
        replyText = "Scrolling page upward to primary headers.";
      } else if (lower.includes("open new tab") || lower.includes("add tab")) {
        handleOpenNewTab();
        replyText = "Created a brand new browser tab, loading default home.";
      } else if (lower.includes("close tab")) {
        handleCloseTab(activeTabId);
        replyText = "Active tab closed. Session state preserved.";
      } else if (lower.includes("switch tab")) {
        handleOpenNewTab();
        replyText = "Tabs switched securely.";
      }
      
      // 3. Page understanding & Trading commands
      else if (lower.includes("explain page") || lower.includes("summarize") || lower.includes("read visible text") || lower.includes("what is on screen")) {
        if (!permissions.screenAccess) {
          requestPermission("screenAccess");
          setIsProcessing(false);
          return;
        }
        triggerPageUnderstanding("summarize");
        return;
      } else if (lower.includes("explain chart") || lower.includes("explain trading") || lower.includes("signal") || lower.includes("buy") || lower.includes("sell")) {
        if (activeTab.url.includes("trading") || activeTab.url.includes("quotex") || activeTab.url.includes("binance")) {
          triggerPageUnderstanding("chart");
        } else {
          replyText = "Arey Aslam, open a trading website like TradingView or Quotex first so I can analyze the charts!";
        }
      } else if (lower.startsWith("search on page ") || lower.includes("find text")) {
        const term = lower.replace("search on page ", "").replace("find text ", "");
        setPageSearchQuery(term);
        setShowPageSearch(true);
        triggerPageSearch(term);
        replyText = `Scanning active DOM structure for the target query term: "${term}"...`;
      } else if (lower.startsWith("search website ") || lower.startsWith("search ")) {
        const query = lower.replace("search website ", "").replace("search ", "");
        setSearchQuery(query);
        navigateToUrl(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
        replyText = `Searching web indexes for "${query}". Displaying live Google mock results.`;
      }
      
      // Default fallback
      else {
        replyText = "Arey Aslam! I analyzed your text input. I can help you with anything on the screen. Try saying 'Open TradingView' or 'Explain page charts'!";
      }

      const zoyaMsg = {
        id: Math.random().toString(),
        sender: "zoya",
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setCopilotMessages(prev => [...prev, zoyaMsg]);
      setIsProcessing(false);
      speakZoya(replyText);
    }, 1500);
  };

  // Trigger Scrolling on simulated view
  const triggerWebpageScroll = (direction: "up" | "down") => {
    if (scrollContainerRef.current) {
      const scrollAmt = direction === "down" ? 300 : -300;
      scrollContainerRef.current.scrollBy({ top: scrollAmt, behavior: "smooth" });
    }
  };

  // Perform Simulated search inside the mock page
  const triggerPageSearch = (term: string) => {
    if (!term) return;
    const allMatches = document.querySelectorAll(`[data-searchable*="${term.toLowerCase()}"]`);
    setPageSearchResultsCount(allMatches.length);
    setPageSearchActiveIndex(0);
  };

  // Page Understanding and AI Extraction Simulation
  const triggerPageUnderstanding = (type: "summarize" | "chart" | "elements") => {
    if (!permissions.screenAccess) {
      requestPermission("screenAccess");
      return;
    }
    
    setIsProcessing(true);
    setActiveTask(type);

    setTimeout(() => {
      let replyText = "";
      if (type === "summarize") {
        replyText = `**ZOYA Neural Page Audit**:
1. **Active URL**: \`${activeTab.url}\`
2. **Key Content**: This layout simulates a professional ${activeTab.title} platform with fully functional visual panels.
3. **Detected Directives**: Page has high visual contrast, user inputs are masked, and interactive elements are responsive.`;
      } else if (type === "chart") {
        replyText = `📈 **ZOYA Trading Market Audit**:
• **Trend Direction**: Strong BULLISH structural momentum observed. Higher Highs formed above SMA-20.
• **Calculated Support**: $61,500 range is heavily defended.
• **Indicators**: RSI is at 58.4 indicating steady momentum space before overbought criteria.
• **Zoya Advice**: Strong buy signals triggered at minor retracements. Double check risk metrics.`;
      }

      const zoyaMsg = {
        id: Math.random().toString(),
        sender: "zoya",
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setCopilotMessages(prev => [...prev, zoyaMsg]);
      setIsProcessing(false);
      setActiveTask(null);
      speakZoya(replyText);
    }, 2000);
  };

  // Simulated live typing for autofill demo (character by character visible typing)
  const executeAutoFillForm = (targetFields: { field: keyof typeof formData; value: string }[]) => {
    setIsTypingLive(true);
    speakZoya("Darao Aslam, watch me type these credentials live on your mobile screen!");
    
    let currentFieldIndex = 0;
    const typeNextField = () => {
      if (currentFieldIndex >= targetFields.length) {
        setIsTypingLive(false);
        speakZoya("Credentials typed in character-by-character. Ready to click submit, boss!");
        return;
      }

      const { field, value } = targetFields[currentFieldIndex];
      let charIndex = 0;
      
      const typeChar = () => {
        if (charIndex <= value.length) {
          setFormData(prev => ({
            ...prev,
            [field]: value.slice(0, charIndex)
          }));
          charIndex++;
          setTimeout(typeChar, 80); // variable typing speed
        } else {
          currentFieldIndex++;
          setTimeout(typeNextField, 400); // delay between fields
        }
      };
      
      typeChar();
    };

    typeNextField();
  };

  // Secure confirm dialog trigger
  const triggerSecureSubmit = (action: () => void, promptText: string) => {
    setPendingFormSubmitAction(() => action);
    setConfirmModalText(promptText);
    setShowConfirmModal(true);
  };

  const handleConfirmedSubmit = () => {
    setShowConfirmModal(false);
    pendingFormSubmitAction();
    speakZoya("Form submitted securely after your explicit confirmation. Absolute control, boss!");
  };

  // Screen visualizer / hover highlight toggle
  const triggerScreenScan = () => {
    setIsScanningScreen(true);
    speakZoya("Scanning all visible interactive elements. Hover over elements to see their details!");
    setTimeout(() => {
      setIsScanningScreen(false);
    }, 15000); // Scan timeout
  };

  // Handle Trade trigger
  const executeLiveTrade = (type: "BUY" | "SELL") => {
    const tradeAction = () => {
      const newTrade = {
        id: Math.random().toString(),
        asset: tradingAsset,
        type,
        amount: tradingAmount,
        entryPrice: tradingHistory[tradingHistory.length - 1].price,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        status: "OPEN"
      };
      setLiveTrades(prev => [newTrade, ...prev]);
      speakZoya(`Trade Executed: Placed ${type} order for $${tradingAmount} at $${newTrade.entryPrice}.`);
    };

    triggerSecureSubmit(
      tradeAction,
      `Aslam, are you sure you want to execute this manual ${type} order of $${tradingAmount} with ${tradingLeverage}x leverage?`
    );
  };

  return (
    <div className="w-full h-full min-h-[550px] rounded-3xl bg-[#08080c] border border-white/5 flex flex-col overflow-hidden text-white font-sans relative selection:bg-cyan-500 selection:text-black">
      {/* Visual background lights */}
      <div className="absolute top-0 left-1/4 w-[350px] h-[350px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[350px] h-[350px] bg-violet-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header Bar */}
      <div className="p-4 bg-white/[0.02] border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Globe className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-xs font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-400 flex items-center gap-1.5">
              <span>Zoya Web Assistant</span>
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
            </div>
            <div className="text-[9px] text-white/40 font-mono">NEURAL SECURE BROWSER ENGINE v1.2</div>
          </div>
        </div>

        {/* Browser viewport toggle */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setViewMode("desktop")}
            className={`p-2 rounded-xl transition-all flex items-center gap-1 text-[9px] font-black uppercase tracking-widest ${viewMode === "desktop" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "text-white/40 hover:text-white/60"}`}
            title="Desktop View"
          >
            <Laptop className="w-3 h-3" />
            <span className="hidden sm:inline">Desktop</span>
          </button>
          <button 
            onClick={() => setViewMode("mobile")}
            className={`p-2 rounded-xl transition-all flex items-center gap-1 text-[9px] font-black uppercase tracking-widest ${viewMode === "mobile" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "text-white/40 hover:text-white/60"}`}
            title="Mobile View"
          >
            <Smartphone className="w-3 h-3" />
            <span className="hidden sm:inline">Mobile</span>
          </button>
        </div>
      </div>

      {/* Main split dashboard view */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* Left Column: Interactive Simulated Web Browser */}
        <div className="flex-1 flex flex-col border-r border-white/5 overflow-hidden">
          
          {/* Browser Navigation Toolbar */}
          <div className="p-2 bg-white/[0.01] border-b border-white/5 flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1">
              <button 
                onClick={() => handleBrowserNavigation("back")}
                disabled={activeTab.historyIndex === 0}
                className="p-2 rounded-xl hover:bg-white/5 text-white/60 disabled:opacity-30 disabled:pointer-events-none transition-all"
                title="Back (Alt+B)"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleBrowserNavigation("forward")}
                disabled={activeTab.historyIndex === activeTab.history.length - 1}
                className="p-2 rounded-xl hover:bg-white/5 text-white/60 disabled:opacity-30 disabled:pointer-events-none transition-all"
                title="Forward (Alt+F)"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleBrowserNavigation("refresh")}
                className={`p-2 rounded-xl hover:bg-white/5 text-white/60 transition-all ${isRefreshing ? "animate-spin text-cyan-400" : ""}`}
                title="Refresh (Alt+R)"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>

            {/* Address Bar */}
            <form 
              onSubmit={(e) => { e.preventDefault(); navigateToUrl(urlInput); }}
              className="flex-1 min-w-[200px] relative flex items-center bg-[#0d0d15] border border-white/5 rounded-2xl p-1 px-3 focus-within:border-cyan-500/40 transition-all"
            >
              <Shield className="w-3.5 h-3.5 text-green-500/80 mr-2 shrink-0" />
              <input 
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs text-white/80 pr-10 font-mono"
              />
              <button type="submit" className="absolute right-2 text-white/40 hover:text-cyan-400 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Bookmark Toggle */}
            <button 
              onClick={() => {
                const alreadyBookmarked = bookmarks.some(b => b.url === activeTab.url);
                if (alreadyBookmarked) {
                  setBookmarks(prev => prev.filter(b => b.url !== activeTab.url));
                } else {
                  setBookmarks(prev => [...prev, { id: Math.random().toString(), name: activeTab.title, url: activeTab.url }]);
                }
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-400 transition-all"
            >
              <Bookmark className={`w-4 h-4 ${bookmarks.some(b => b.url === activeTab.url) ? "fill-cyan-400" : ""}`} />
            </button>

            {/* Search On Page Input Toggle */}
            <button 
              onClick={() => setShowPageSearch(prev => !prev)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-400 transition-all"
              title="Search inside website (Alt+S)"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Tabs List */}
            <div className="flex items-center gap-1.5 ml-2">
              {tabs.map(tab => (
                <div 
                  key={tab.id}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all text-[10px] font-black uppercase tracking-widest cursor-pointer ${tab.id === activeTabId ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30" : "bg-white/[0.02] text-white/40 border-white/5 hover:text-white/60"}`}
                >
                  <span onClick={() => setActiveTabId(tab.id)}>{tab.title}</span>
                  {tabs.length > 1 && (
                    <X onClick={() => handleCloseTab(tab.id)} className="w-3 h-3 hover:text-red-400 transition-colors cursor-pointer" />
                  )}
                </div>
              ))}
              <button 
                onClick={handleOpenNewTab}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all"
                title="Open New Tab (Alt+T)"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Quick Bookmarks Bar */}
          <div className="p-2 px-4 bg-white/[0.005] border-b border-white/5 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[9px] font-black uppercase tracking-wider text-white/30 mr-2 shrink-0">Bookmarks:</span>
            {bookmarks.map(item => (
              <button 
                key={item.id}
                onClick={() => navigateToUrl(item.url)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/5 hover:border-cyan-500/20 hover:bg-white/[0.05] transition-all text-[10px] font-medium text-white/60 shrink-0 ${activeTab.url === item.url ? "text-cyan-400 border-cyan-500/30 bg-cyan-500/5" : ""}`}
              >
                <Star className={`w-2.5 h-2.5 ${activeTab.url === item.url ? "text-cyan-400 fill-cyan-400" : "text-white/40"}`} />
                <span>{item.name}</span>
              </button>
            ))}
          </div>

          {/* Search Inside Website Overlay */}
          <AnimatePresence>
            {showPageSearch && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-3 bg-[#0d0d15] border-b border-white/5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-2 flex-1">
                  <Search className="w-4 h-4 text-cyan-400" />
                  <input 
                    type="text"
                    value={pageSearchQuery}
                    onChange={(e) => {
                      setPageSearchQuery(e.target.value);
                      triggerPageSearch(e.target.value);
                    }}
                    placeholder="Search visible text, buttons, forms..."
                    className="w-full bg-transparent border-none outline-none text-xs text-white/80"
                  />
                  {pageSearchResultsCount > 0 && (
                    <span className="text-[10px] font-mono text-cyan-400/80 shrink-0">
                      {pageSearchActiveIndex + 1} of {pageSearchResultsCount} matches
                    </span>
                  )}
                </div>
                <button onClick={() => setShowPageSearch(false)} className="text-white/40 hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SIMULATED WEB VIEW CANVAS CONTAINER */}
          <div 
            ref={scrollContainerRef}
            className={`flex-1 overflow-y-auto bg-slate-950 p-6 relative transition-all ${isRefreshing ? "opacity-30" : "opacity-100"}`}
            style={{ fontSize: `${zoomLevel}%` }}
          >
            {/* Viewport Sizer wrapper */}
            <div className={`mx-auto transition-all duration-300 ${viewMode === "mobile" ? "max-w-[360px] border border-white/10 rounded-[2rem] p-4 bg-[#050508] shadow-2xl h-[600px] overflow-y-auto" : "w-full"}`}>
              
              {/* Dynamic Simulated Pages */}
              {activeTab.url.includes("google.com") && (
                <div className="space-y-6 flex flex-col items-center justify-center min-h-[350px]">
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center"
                  >
                    <h1 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-red-500 to-yellow-500 mb-6 font-serif">
                      Google
                    </h1>
                    <div className="w-full max-w-md bg-[#101016] border border-white/5 rounded-2xl p-2.5 px-4 flex items-center gap-3 focus-within:border-blue-500/30 transition-all">
                      <Search className="w-4 h-4 text-white/40" />
                      <input 
                        type="text"
                        placeholder="Search Google or type a URL..."
                        value={formData.searchTerms}
                        onChange={(e) => setFormData(prev => ({ ...prev, searchTerms: e.target.value }))}
                        className="w-full bg-transparent border-none outline-none text-xs text-white/80"
                      />
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <button 
                        onClick={() => navigateToUrl(`https://www.google.com/search?q=${encodeURIComponent(formData.searchTerms || "TIK MEDIA SMM panel")}`)}
                        className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] font-bold text-white/60 uppercase tracking-widest transition-all"
                      >
                        Google Search
                      </button>
                      <button 
                        onClick={() => speakZoya("Arey Aslam, you are feeling lucky because I'm with you! 😘")}
                        className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] font-bold text-white/60 uppercase tracking-widest transition-all"
                      >
                        I'm Feeling Lucky
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* YouTube Mockup */}
              {activeTab.url.includes("youtube.com") && (
                <div className="space-y-4">
                  {/* Mock top navigation */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                      <span className="text-sm font-black tracking-tighter uppercase text-white">YouTube</span>
                    </div>
                    <div className="w-1/2 bg-[#101016] border border-white/5 rounded-xl p-1.5 px-3 flex items-center gap-2">
                      <Search className="w-3.5 h-3.5 text-white/40" />
                      <input 
                        type="text"
                        placeholder="Search videos..."
                        value={youtubeSearch}
                        onChange={(e) => setYoutubeSearch(e.target.value)}
                        className="bg-transparent border-none outline-none text-[10px] text-white/80 w-full"
                      />
                    </div>
                  </div>

                  {/* Active Player Card or List of videos */}
                  {youtubeVideoPlaying ? (
                    <div className="p-4 rounded-3xl bg-[#0a0a0f] border border-white/5 space-y-3">
                      {/* Interactive Canvas Video Area */}
                      <div className="aspect-video w-full rounded-2xl bg-gradient-to-tr from-cyan-900/30 via-slate-900 to-violet-950/30 border border-white/10 relative overflow-hidden flex flex-col items-center justify-center group">
                        {/* Audio equalizer overlay */}
                        <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-20 pointer-events-none">
                          {[1,2,3,4,5,6,7,8,9,10].map(i => (
                            <div key={i} className="w-1.5 bg-cyan-400 rounded-full animate-pulse" style={{ height: `${Math.random()*60 + 20}%` }} />
                          ))}
                        </div>
                        <Volume2 className="w-10 h-10 text-cyan-400 animate-bounce mb-3" />
                        <span className="text-xs font-mono text-cyan-400/80 animate-pulse uppercase tracking-widest">Active Simulated Media Stream</span>
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/60 backdrop-blur-md rounded-xl p-2 px-3 border border-white/5">
                          <button onClick={() => setYoutubeVideoPlaying(false)} className="p-2 rounded-lg bg-white/10 text-white/80 hover:bg-red-500 hover:text-white transition-all">
                            <Pause className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[10px] font-mono text-white/60">03:42 / {youtubeCurrentVideo.duration}</span>
                        </div>
                      </div>
                      <div>
                        <h2 className="text-sm font-black text-white">{youtubeCurrentVideo.title}</h2>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-[10px] text-white/40">{youtubeCurrentVideo.channel} • {youtubeCurrentVideo.views}</span>
                          <button 
                            onClick={() => {
                              const prompt = `Tell me about ${youtubeCurrentVideo.title}`;
                              handleAssistantCommand(prompt);
                            }}
                            className="px-3 py-1 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 text-[9px] font-black uppercase tracking-widest flex items-center gap-1 transition-all"
                          >
                            <Sparkles className="w-3 h-3" /> Ask Zoya
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { title: "TIK MEDIA - Dynamic SMM Sensation with AI Autonomy", channel: "Aslam AI Labs", views: "1.2M views", duration: "12:45" },
                        { title: "Quotex Premium Strategy - 98% Accuracy Revealed", channel: "Trading Mindsets", views: "450K views", duration: "08:15" },
                        { title: "How to Build Full-Stack AI Assistants in 10 Minutes", channel: "Tech Guru", views: "820K views", duration: "15:30" },
                        { title: "Cyberpunk Interface Design Guidelines", channel: "Aesthetic UI", views: "310K views", duration: "10:20" }
                      ].map((vid, idx) => (
                        <div 
                          key={idx}
                          onClick={() => {
                            setYoutubeCurrentVideo(vid);
                            setYoutubeVideoPlaying(true);
                            speakZoya(`Playing simulated media ${vid.title}. Enjoy the stream, Aslam!`);
                          }}
                          className="p-3 bg-[#0d0d15] border border-white/5 hover:border-cyan-500/30 rounded-2xl transition-all cursor-pointer group"
                        >
                          <div className="aspect-video w-full bg-slate-900 rounded-xl relative overflow-hidden mb-2 border border-white/5 group-hover:scale-[1.02] transition-transform">
                            <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-[9px] font-mono text-white/80">{vid.duration}</div>
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Play className="w-8 h-8 text-cyan-400" />
                            </div>
                          </div>
                          <h3 className="text-xs font-black text-white/90 group-hover:text-cyan-400 transition-colors leading-tight line-clamp-2">{vid.title}</h3>
                          <p className="text-[10px] text-white/40 mt-1">{vid.channel} • {vid.views}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TradingView / Quotex / Binance mock screen */}
              {(activeTab.url.includes("tradingview.com") || activeTab.url.includes("quotex.com") || activeTab.url.includes("binance.com")) && (
                <div className="space-y-4">
                  {/* Asset Header */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <span className="text-xs font-black text-white uppercase tracking-wider">{tradingAsset} (Simulated Live)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {["5M", "15M", "1H", "4H"].map(tf => (
                        <button 
                          key={tf}
                          onClick={() => setTradingTimeframe(tf)}
                          className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${tradingTimeframe === tf ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "text-white/40 hover:text-white/60"}`}
                        >
                          {tf}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SVG Candle Chart */}
                  <div className="p-4 rounded-3xl bg-[#0a0a0f] border border-white/5 space-y-3">
                    <div className="h-[180px] w-full relative">
                      {/* Technical Indicators active representation */}
                      {activeIndicators.includes("EMA") && (
                        <div className="absolute inset-x-0 top-1/3 h-0.5 bg-indigo-500/40 border-dashed border-t pointer-events-none flex items-center justify-end px-4">
                          <span className="text-[8px] text-indigo-400/80 font-mono">EMA(20) Cross</span>
                        </div>
                      )}
                      
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={tradingHistory}>
                          <defs>
                            <linearGradient id="tradingGlow" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <Tooltip 
                            contentStyle={{ backgroundColor: "#111116", borderColor: "rgba(255,255,255,0.05)", borderRadius: "12px" }}
                            labelStyle={{ color: "rgba(255,255,255,0.4)", fontSize: "10px" }}
                            itemStyle={{ color: "#10b981", fontSize: "11px", fontWeight: "bold" }}
                          />
                          <Area type="monotone" dataKey="price" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#tradingGlow)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Zoya Signal Generator Layer */}
                    {zoyaSignal && (
                      <div className="p-3.5 rounded-2xl bg-cyan-950/20 border border-cyan-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
                            <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Zoya Signal Engine: {zoyaSignal.type}</span>
                          </div>
                          <p className="text-[10px] text-white/60 leading-normal">{zoyaSignal.reason}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[10px] text-white/40 block mb-0.5">Success Prob</span>
                          <span className="text-xs font-mono font-black text-emerald-400">{zoyaSignal.confidence}% ACCURACY</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Dynamic Order Entry Form with Confirmation */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-3xl bg-[#0d0d15] border border-white/5 space-y-3">
                      <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">Order Ticket parameters</div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-white/60">Investment Amount ($)</span>
                          <span className="font-mono text-cyan-400">${tradingAmount}</span>
                        </div>
                        <input 
                          type="range"
                          min="10"
                          max="1000"
                          step="10"
                          value={tradingAmount}
                          onChange={(e) => setTradingAmount(Number(e.target.value))}
                          className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-white/60">Leverage Limit</span>
                          <span className="font-mono text-cyan-400">{tradingLeverage}x</span>
                        </div>
                        <input 
                          type="range"
                          min="1"
                          max="100"
                          step="1"
                          value={tradingLeverage}
                          onChange={(e) => setTradingLeverage(Number(e.target.value))}
                          className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                        />
                      </div>

                      {/* Buy Sell trigger buttons */}
                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <button 
                          onClick={() => executeLiveTrade("BUY")}
                          className="py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/20"
                        >
                          PLACE BUY ORDER
                        </button>
                        <button 
                          onClick={() => executeLiveTrade("SELL")}
                          className="py-3 rounded-2xl bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-lg shadow-red-500/20"
                        >
                          PLACE SELL ORDER
                        </button>
                      </div>
                    </div>

                    {/* Active trade history logs */}
                    <div className="p-4 rounded-3xl bg-[#0d0d15] border border-white/5 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-3">Live Active Trades ({liveTrades.length})</div>
                        {liveTrades.length === 0 ? (
                          <div className="text-[10px] text-white/40 italic text-center py-6">No open trades on this session.</div>
                        ) : (
                          <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1">
                            {liveTrades.map(trade => (
                              <div key={trade.id} className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-[10px]">
                                <div className="flex items-center gap-1.5">
                                  <span className={`w-1.5 h-1.5 rounded-full ${trade.type === "BUY" ? "bg-emerald-500" : "bg-red-500"}`} />
                                  <span className="font-bold">{trade.asset}</span>
                                </div>
                                <span className="font-mono text-white/60">${trade.amount} @ {trade.entryPrice}</span>
                                <span className="text-emerald-400 font-bold uppercase">Open</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-[#111116] border border-white/5 rounded-2xl p-2.5 flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-yellow-500 shrink-0" />
                        <span className="text-[8px] text-white/50 leading-normal"><strong>Risk Guard</strong> is active. Financial automation is strictly disabled. Confirm details carefully.</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Facebook Mockup page with secure Masked login */}
              {activeTab.url.includes("facebook.com") && (
                <div className="space-y-6 max-w-sm mx-auto p-4 flex flex-col items-center">
                  <h1 className="text-3xl font-black text-blue-500 mb-2 tracking-tighter">facebook</h1>
                  <p className="text-[10px] text-white/60 text-center mb-4 leading-normal">Connect with friends and the world around you on Facebook.</p>
                  
                  <div className="w-full bg-[#0d0d15] border border-white/5 rounded-3xl p-5 space-y-3.5">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Email or Phone</label>
                      <input 
                        type="email"
                        value={formData.username}
                        onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                        className="w-full bg-[#111116] border border-white/5 rounded-2xl p-2.5 text-xs text-white outline-none focus:border-blue-500/40"
                        placeholder="mdaslamlaskar@gmail.com"
                      />
                    </div>

                    <div className="space-y-1.5 relative">
                      <label className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Password</label>
                      <input 
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                        className="w-full bg-[#111116] border border-white/5 rounded-2xl p-2.5 text-xs text-white/80 outline-none focus:border-blue-500/40 font-mono tracking-widest"
                        placeholder="••••••••••••"
                      />
                      <div className="absolute right-3.5 top-8">
                        <Lock className="w-3.5 h-3.5 text-white/30" />
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        const submitAction = () => {
                          speakZoya("Form credentials verified! Logged into Facebook securely, Aslam.");
                        };
                        triggerSecureSubmit(submitAction, "Aslam, are you sure you want to submit this simulated Facebook sign-in card?");
                      }}
                      className="w-full py-2.5 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest transition-all"
                    >
                      LOG IN
                    </button>
                    
                    <div className="text-center">
                      <span className="text-[9px] text-blue-400 hover:underline cursor-pointer">Forgot Password?</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      executeAutoFillForm([
                        { field: "username", value: "alogaming94@gmail.com" },
                        { field: "password", value: "securepassword123!" }
                      ]);
                    }}
                    className="mt-4 px-4 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-[9px] font-bold text-cyan-400 border border-cyan-500/10 flex items-center gap-1.5 transition-all"
                  >
                    <Cpu className="w-3.5 h-3.5 animate-pulse" /> Auto-Fill Credentials
                  </button>
                </div>
              )}

              {/* Gmail Inbox simulation */}
              {activeTab.url.includes("mail.google.com") && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <span className="text-xs font-black uppercase tracking-wider">Gmail Inbox Mock</span>
                    <span className="text-[9px] font-mono text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded-full border border-cyan-500/10">3 New Inquiries</span>
                  </div>

                  <div className="space-y-2">
                    {[
                      { sender: "ASLAM", subject: "SMM Panel Integration Requirements", snippet: "Zoya, please check the TIK MEDIA order updates...", time: "10:15 AM", priority: true },
                      { sender: "Zoya System", subject: "Durable Cloud persistence status", snippet: "Firestore rules deployed successfully. Storage quota...", time: "09:42 AM", priority: false },
                      { sender: "TIK MEDIA", subject: "Weekly Sales Growth Report", snippet: "Congratulations Aslam, sales on the custom panels are...", time: "Yesterday", priority: false }
                    ].map((mail, idx) => (
                      <div 
                        key={idx} 
                        className={`p-3 rounded-2xl border transition-all hover:bg-white/[0.03] cursor-pointer ${mail.priority ? "bg-cyan-500/[0.02] border-cyan-500/20" : "bg-[#0d0d15] border-white/5"}`}
                        onClick={() => speakZoya(`Reading email from ${mail.sender}. Subject is: ${mail.subject}`)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black text-white/90">{mail.sender}</span>
                          <span className="text-[9px] text-white/30 font-mono">{mail.time}</span>
                        </div>
                        <h4 className="text-[10px] text-cyan-400 font-bold mt-1">{mail.subject}</h4>
                        <p className="text-[10px] text-white/40 mt-0.5 line-clamp-1">{mail.snippet}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* GitHub repo mockup */}
              {activeTab.url.includes("github.com") && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 bg-white/10 rounded-full flex items-center justify-center text-[10px]">G</span>
                      <span className="text-xs font-black uppercase tracking-wider">GitHub Workspace</span>
                    </div>
                    <span className="text-[9px] text-emerald-400 font-mono">Build: Green (Passed)</span>
                  </div>

                  <div className="p-4 rounded-3xl bg-[#0a0a0f] border border-white/5 space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-white/60">
                      <span>aslam-ai/zoya-os-core</span>
                      <span className="text-cyan-400">Public Repo</span>
                    </div>
                    <div className="bg-[#111116] rounded-2xl p-3 border border-white/5 font-mono text-[9px] text-emerald-400/90 leading-relaxed overflow-x-auto">
                      <div>const zoyaCoreEngine = () =&gt; &#123;</div>
                      <div className="pl-4">console.log("ZOYA AI: SYSTEM SECURED NOMINAL");</div>
                      <div className="pl-4">return initializeBrowserAssistant();</div>
                      <div>&#125;</div>
                    </div>
                  </div>
                </div>
              )}

              {/* ChatGPT Mockup */}
              {activeTab.url.includes("chat.openai.com") && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <span className="text-xs font-black uppercase tracking-wider text-green-400">ChatGPT Simulated Interface</span>
                    <span className="text-[9px] text-white/40 font-mono">Model: GPT-4o</span>
                  </div>
                  <div className="p-4 rounded-3xl bg-[#0d0d15] border border-white/5 min-h-[140px] flex flex-col justify-between">
                    <div className="text-[10px] text-white/40 italic">Type prompt below to query...</div>
                    <div className="bg-[#111116] border border-white/5 rounded-xl p-2 px-3 flex items-center gap-2">
                      <input 
                        type="text" 
                        placeholder="Send message..."
                        className="bg-transparent border-none outline-none text-[10px] text-white/80 w-full"
                        disabled
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* My Website - Custom Personal Portfolio mockup */}
              {activeTab.url.includes("aslam.dev") && (
                <div className="space-y-5 p-2">
                  <div className="text-center py-4">
                    <motion.h1 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-500 uppercase tracking-widest"
                    >
                      MD ASLAM LASKAR
                    </motion.h1>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Founder & CEO, TIK MEDIA • Senior AI Systems Architect</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#0d0d15] border border-white/5">
                      <span className="text-[9px] text-white/40 font-bold uppercase block mb-1">TIK MEDIA Orders</span>
                      <span className="text-xl font-mono font-bold text-cyan-400">14,280</span>
                      <span className="text-[8px] text-emerald-400 block mt-0.5">↑ 18.4% this interval</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#0d0d15] border border-white/5">
                      <span className="text-[9px] text-white/40 font-bold uppercase block mb-1">SMM Panel Revenue</span>
                      <span className="text-xl font-mono font-bold text-violet-400">$32,150</span>
                      <span className="text-[8px] text-emerald-400 block mt-0.5">99.9% uptime secured</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-3xl bg-[#0a0a0f] border border-[#221c35] text-center space-y-2">
                    <h3 className="text-xs font-black text-violet-300 uppercase tracking-wider">AI Integration Matrix ready</h3>
                    <p className="text-[9px] text-white/60 leading-normal">Our proprietary automated service channels are fully connected to secure database persistence pools.</p>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Quick Info & Shortcut Overlays in desktop view */}
          {viewMode === "desktop" && (
            <div className="p-2.5 px-4 bg-white/[0.01] border-t border-white/5 flex items-center justify-between text-[10px] text-white/40 font-mono">
              <div className="flex items-center gap-3">
                <span>Alt+B: Back</span>
                <span>Alt+F: Forward</span>
                <span>Alt+R: Refresh</span>
                <span>Alt+T: New Tab</span>
                <span>Alt+S: Find Text</span>
              </div>
              <span className="text-cyan-400/80">Zoom: {zoomLevel}%</span>
            </div>
          )}

        </div>

        {/* Right Column: ZOYA Copilot Neural AI Assistant */}
        <div className="w-full lg:w-96 flex flex-col overflow-hidden bg-white/[0.005]">
          
          {/* Copilot Header */}
          <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-wider">Zoya Copilot Companion</span>
            </div>
            
            {/* Audio Voice Feedback control */}
            <button 
              onClick={() => {
                setVoiceFeedback(!voiceFeedback);
                speakZoya(voiceFeedback ? "Muted, Aslam." : "Sassy voice feedback activated, jaan!");
              }}
              className={`p-2 rounded-xl border transition-all ${voiceFeedback ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" : "bg-white/5 text-white/40 border-white/5"}`}
              title={voiceFeedback ? "Voice on" : "Voice off"}
            >
              {voiceFeedback ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          {/* AI Operation Modules list (Quick actions) */}
          <div className="p-3 bg-white/[0.005] border-b border-white/5 grid grid-cols-2 gap-2">
            <button 
              onClick={() => triggerPageUnderstanding("summarize")}
              className="p-2 rounded-xl bg-[#0a0a0f] border border-white/5 hover:border-cyan-500/30 text-left transition-all shrink-0 cursor-pointer"
            >
              <div className="text-[10px] font-black text-cyan-400 uppercase tracking-widest flex items-center gap-1">
                <FileText className="w-3 h-3" /> Read & Summarize
              </div>
              <span className="text-[8px] text-white/40 leading-none">Explain text on screen</span>
            </button>
            <button 
              onClick={() => triggerScreenScan()}
              className="p-2 rounded-xl bg-[#0a0a0f] border border-white/5 hover:border-violet-500/30 text-left transition-all shrink-0 cursor-pointer"
            >
              <div className="text-[10px] font-black text-violet-400 uppercase tracking-widest flex items-center gap-1">
                <Sliders className="w-3 h-3" /> Identify Elements
              </div>
              <span className="text-[8px] text-white/40 leading-none">Scan menus and buttons</span>
            </button>
          </div>

          {/* Active Log Task Bar */}
          {isProcessing && (
            <div className="p-2 bg-cyan-950/20 border-b border-cyan-500/10 flex items-center gap-2 px-4 animate-pulse">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
              <span className="text-[9px] font-mono uppercase text-cyan-400">Processing active task: {activeTask || "Scanning Web Layout"}...</span>
            </div>
          )}

          {/* Copilot Chat Log Panel */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[220px]">
            {copilotMessages.map((msg) => (
              <div 
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
              >
                <div className="flex items-center gap-1.5 mb-1 text-[8px] text-white/30 font-mono">
                  <span>{msg.sender === "user" ? "BOSS ASLAM" : "ZOYA"}</span>
                  <span>•</span>
                  <span>{msg.time}</span>
                </div>
                <div 
                  className={`p-3 rounded-2xl text-xs leading-normal font-sans ${msg.sender === "user" ? "bg-cyan-500 text-black font-semibold" : "bg-[#101017] border border-white/5 text-white/90"}`}
                  style={{ whiteSpace: "pre-wrap" }}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Chat Form Area */}
          <div className="p-3 bg-white/[0.01] border-t border-white/5 space-y-2">
            <div className="flex items-center gap-2">
              <input 
                type="text"
                placeholder="Ask Zoya: 'Open TradingView' or 'Search Google'..."
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleAssistantCommand(copilotInput); }}
                className="flex-1 bg-[#0d0d15] border border-white/5 rounded-2xl p-2 px-3.5 text-xs text-white outline-none focus:border-cyan-500/40 font-sans"
              />
              <button 
                onClick={() => handleAssistantCommand(copilotInput)}
                className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-black transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
              <button 
                onClick={() => triggerVoiceCommand()}
                className={`p-2.5 rounded-xl transition-colors ${isListening ? "bg-red-500 text-white" : "bg-white/5 hover:bg-white/10 text-white/80"}`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            <div className="text-[8px] text-center text-white/30 leading-normal">
              Zoya preserves privacy. No credential, password, or security layers are ever bypassed.
            </div>
          </div>

        </div>

      </div>

      {/* SECURE SUBMIT EXPLICIT CONFIRMATION MODAL */}
      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl bg-[#0a0a0f] border border-red-500/20 p-5 space-y-4 text-center"
            >
              <ShieldAlert className="w-10 h-10 text-red-500 mx-auto animate-bounce" />
              <h3 className="text-sm font-black text-white uppercase tracking-widest">Explicit Confirmation Required</h3>
              <p className="text-xs text-white/60 leading-normal">{confirmModalText}</p>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] font-bold text-white/60 uppercase tracking-widest transition-all"
                >
                  Cancel Order
                </button>
                <button 
                  onClick={handleConfirmedSubmit}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white text-[10px] font-bold uppercase tracking-widest transition-all shadow-lg"
                >
                  Confirm & Submit
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRIVACY PERMISSION DIALOG MODAL */}
      <AnimatePresence>
        {showPermissionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl bg-[#0a0a0f] border border-cyan-500/20 p-5 space-y-4 text-center"
            >
              <Lock className="w-10 h-10 text-cyan-400 mx-auto animate-pulse" />
              <h3 className="text-sm font-black text-white uppercase tracking-widest">Consent & Permission request</h3>
              <p className="text-xs text-white/60 leading-normal">
                Zoya wishes to access your <strong>{pendingPermissionType}</strong> parameters to proceed with automated scanning actions. We preserve strict user privacy.
              </p>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowPermissionModal(false)}
                  className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] font-bold text-white/60 uppercase tracking-widest transition-all"
                >
                  Deny Access
                </button>
                <button 
                  onClick={grantPermission}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-600 text-black text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-cyan-500/20"
                >
                  Grant Permission
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
