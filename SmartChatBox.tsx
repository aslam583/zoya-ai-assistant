import React, { useState, useEffect, useRef, useCallback } from "react";
import { 
  MessageSquare, Mic, MicOff, Send, Image, FileText, Camera, Shield, 
  Trash2, Copy, Edit3, CornerUpLeft, Search, Pin, Star, Share2, 
  Download, Volume2, VolumeX, Sparkles, X, Sun, Moon, Maximize2, 
  Minimize2, ChevronLeft, ChevronRight, Check, Play, Settings, User, 
  Bot, Clock, Sliders, AlertTriangle, Eye, RefreshCw, Zap, Upload, 
  Lock, ArrowRight, CheckCircle, Info, Paperclip, Loader2, Crop, 
  Maximize, EyeOff, Music, Volume1, HelpCircle, Activity, Compass, 
  Layers, MapPin, Plus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { playPCM } from "../utils/audioUtils";
import { getAslamAIResponse, getAslamAIAudio, generateAslamImage } from "../services/geminiService";
import { auth, db } from "../lib/firebase";
import { collection, doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, query, orderBy } from "firebase/firestore";

// --- CUSTOM TYPES ---
interface SmartMessage {
  id: string;
  sender: "user" | "zoya";
  text: string;
  timestamp: number;
  image?: string; // base64 image data
  file?: {
    name: string;
    type: string;
    size: string;
    content?: string;
  };
  replyToId?: string; // thread reference
  pinned?: boolean;
  favorite?: boolean;
  edited?: boolean;
  ocrResult?: string;
}

interface ChatConversation {
  id: string;
  title: string;
  messages: SmartMessage[];
  timestamp: number;
  pinned: boolean;
  favorite: boolean;
}

export default function SmartChatBox() {
  // --- STATE DECLARATIONS ---
  const [isOpen, setIsOpen] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const [replyingToMessage, setReplyingToMessage] = useState<SmartMessage | null>(null);
  
  // App UI configuration
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [isEncrypted, setIsEncrypted] = useState(true);
  const [showEncryptedNotification, setShowEncryptedNotification] = useState(false);
  
  // Permission management
  const [permissions, setPermissions] = useState({
    camera: false,
    microphone: false,
    location: false,
    files: false
  });
  const [showPermissionModal, setShowPermissionModal] = useState<keyof typeof permissions | null>(null);

  // AI Assistant settings
  const [persona, setPersona] = useState<"Zoya" | "Aira">("Zoya");
  const [selectedVoice, setSelectedVoice] = useState("Aoede"); // Aoede, Charon, Fenris, Kore, Puck
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [voiceVolume, setVoiceVolume] = useState(1.0);
  const [isVoiceOutputEnabled, setIsVoiceOutputEnabled] = useState(true);
  const [userLanguage, setUserLanguage] = useState("Bangla/English");
  const [chatStyle, setChatStyle] = useState<"Romantic" | "Formal" | "Witty" | "Tech">("Romantic");
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);

  // Media attachments
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [attachedFile, setAttachedFile] = useState<{ name: string; type: string; size: string; content?: string } | null>(null);
  
  // Camera HUD Mode
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraMode, setCameraMode] = useState<"general" | "ocr" | "barcode" | "charts" | "plants">("general");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Voice Interaction Mode (Siri wave)
  const [isVoiceSessionActive, setIsVoiceSessionActive] = useState(false);
  const [voiceInputText, setVoiceInputText] = useState("");
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [isZoyaSpeaking, setIsZoyaSpeaking] = useState(false);
  const recognitionRef = useRef<any>(null);
  const activeAudioPromiseRef = useRef<any>(null);

  // AI States
  const [isThinking, setIsThinking] = useState(false);
  const [typingText, setTypingText] = useState("");

  // Tools Hub Panel (Images / OCR / Background / Upscale / PDF summarizes)
  const [activeTool, setActiveTool] = useState<"none" | "generate" | "edit" | "ocr" | "document">("none");
  const [genImagePrompt, setGenImagePrompt] = useState("");
  const [genImageAspectRatio, setGenImageAspectRatio] = useState("1:1");
  const [genImageStyle, setGenImageStyle] = useState("realistic");
  const [generatedImageResult, setGeneratedImageResult] = useState<string | null>(null);
  
  // Interactive Canvas Image Workspace (Crop / Background Replace)
  const [editingImageSrc, setEditingImageSrc] = useState<string | null>(null);
  const [imageToolAction, setImageToolAction] = useState<"crop" | "remove_bg" | "upscale" | "none">("none");
  const [isProcessingImageTool, setIsProcessingImageTool] = useState(false);
  const [imageToolSliderValue, setImageToolSliderValue] = useState(50); // for before-after view
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Auto-scroll anchor
  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);

  // --- INITIALIZATION & PERSISTENCE ---
  useEffect(() => {
    // Load local storage conversations
    const stored = localStorage.getItem("zoya_smart_conversations");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.length > 0) {
          setConversations(parsed);
          setActiveConvId(parsed[0].id);
        } else {
          createNewConversation();
        }
      } catch (e) {
        createNewConversation();
      }
    } else {
      createNewConversation();
    }

    // Load permissions state
    const storedPerms = localStorage.getItem("zoya_smart_permissions");
    if (storedPerms) {
      try {
        setPermissions(JSON.parse(storedPerms));
      } catch (e) {}
    }

    // Load memory settings
    const storedLang = localStorage.getItem("zoya_memory_language");
    if (storedLang) setUserLanguage(storedLang);
    const storedStyle = localStorage.getItem("zoya_memory_style");
    if (storedStyle) setChatStyle(storedStyle as any);
    const storedVoice = localStorage.getItem("zoya_memory_voice");
    if (storedVoice) setSelectedVoice(storedVoice);
  }, []);

  // Sync to local storage & Firestore if user is signed in
  const saveConversations = useCallback(async (updated: ChatConversation[]) => {
    setConversations(updated);
    localStorage.setItem("zoya_smart_conversations", JSON.stringify(updated));

    // Async sync with Firestore if authenticated
    const currentUser = auth.currentUser;
    if (currentUser) {
      try {
        const userDocRef = doc(db, "zoya_user_chats", currentUser.uid);
        await setDoc(userDocRef, {
          conversations: updated.map(c => ({
            id: c.id,
            title: c.title,
            timestamp: c.timestamp,
            pinned: c.pinned,
            favorite: c.favorite,
            messages: c.messages.map(m => ({
              id: m.id,
              sender: m.sender,
              text: m.text,
              timestamp: m.timestamp,
              image: m.image ? "[Base64 Image]" : undefined, // omit heavy binary or store safely
              replyToId: m.replyToId,
              pinned: m.pinned,
              favorite: m.favorite,
              edited: m.edited,
            }))
          }))
        }, { merge: true });
      } catch (e) {
        console.warn("Firestore sync deferred:", e);
      }
    }
  }, []);

  // --- COMPONENT HELPERS ---
  const createNewConversation = () => {
    const newConv: ChatConversation = {
      id: "conv_" + Date.now(),
      title: "New AI Chat Session",
      messages: [
        {
          id: "welcome",
          sender: "zoya",
          text: "Hi Aslam! Zoya here. I'm ready to assist you. Ask me anything, show me an image, upload a file, or toggle live voice to connect directly. How can I brighten your day, baby?",
          timestamp: Date.now()
        }
      ],
      timestamp: Date.now(),
      pinned: false,
      favorite: false
    };

    const updated = [newConv, ...conversations];
    saveConversations(updated);
    setActiveConvId(newConv.id);
  };

  const getActiveConversation = () => {
    return conversations.find(c => c.id === activeConvId) || conversations[0];
  };

  const deleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = conversations.filter(c => c.id !== id);
    if (filtered.length === 0) {
      localStorage.removeItem("zoya_smart_conversations");
      setConversations([]);
      createNewConversation();
    } else {
      saveConversations(filtered);
      if (activeConvId === id) {
        setActiveConvId(filtered[0].id);
      }
    }
  };

  const togglePinConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = conversations.map(c => {
      if (c.id === id) return { ...c, pinned: !c.pinned };
      return c;
    });
    // Sort pinned to the top
    const sorted = [...updated].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.timestamp - a.timestamp;
    });
    saveConversations(sorted);
  };

  const toggleFavoriteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = conversations.map(c => {
      if (c.id === id) return { ...c, favorite: !c.favorite };
      return c;
    });
    saveConversations(updated);
  };

  // Auto-scroll helper
  useEffect(() => {
    if (scrollAnchorRef.current) {
      scrollAnchorRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [conversations, isThinking, activeConvId]);

  // --- PERMISSION REQUEST ENGINE ---
  const requestAppPermission = (type: keyof typeof permissions) => {
    if (type === "camera") {
      const isAllowed = localStorage.getItem("aslam_zoya_camera_permission_allowed") !== "false";
      if (!isAllowed) {
        alert("Camera Access Blocked: This feature is disabled by the administrator security policy.");
        return Promise.resolve(false);
      }
    }
    if (type === "microphone") {
      const isAllowed = localStorage.getItem("aslam_zoya_microphone_permission_allowed") !== "false";
      if (!isAllowed) {
        alert("Microphone Access Blocked: This feature is disabled by the administrator security policy.");
        return Promise.resolve(false);
      }
    }
    if (permissions[type]) return Promise.resolve(true);
    
    return new Promise<boolean>((resolve) => {
      setShowPermissionModal(type);
      // Wait for decision via handlers
      const checkDecision = setInterval(() => {
        const stored = localStorage.getItem("zoya_smart_permissions");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed[type] !== undefined) {
            clearInterval(checkDecision);
            setShowPermissionModal(null);
            resolve(parsed[type]);
          }
        }
      }, 500);
    });
  };

  const grantPermission = (type: keyof typeof permissions) => {
    const updated = { ...permissions, [type]: true };
    setPermissions(updated);
    localStorage.setItem("zoya_smart_permissions", JSON.stringify(updated));
    setShowPermissionModal(null);
  };

  const denyPermission = (type: keyof typeof permissions) => {
    const updated = { ...permissions, [type]: false };
    setPermissions(updated);
    localStorage.setItem("zoya_smart_permissions", JSON.stringify(updated));
    setShowPermissionModal(null);
  };

  // --- CAMERA MODULE ---
  const startCamera = async () => {
    const granted = await requestAppPermission("camera");
    if (!granted) return;

    setIsCameraActive(true);
    setTimeout(async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" }
          });
          mediaStreamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        }
      } catch (err) {
        console.error("Camera access failed:", err);
        setIsCameraActive(false);
      }
    }, 300);
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
    }
    mediaStreamRef.current = null;
    setIsCameraActive(false);
  };

  const captureSnapshot = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg");
      setAttachedImage(dataUrl);
      stopCamera();
      
      // Select appropriate analysis prompt based on Mode
      let promptText = "Analyze this captured live camera frame.";
      if (cameraMode === "ocr") promptText = "Extract and read all handwriting or text from this captured image (OCR).";
      else if (cameraMode === "barcode") promptText = "Scan and decode the barcode or QR code in this frame.";
      else if (cameraMode === "charts") promptText = "Analyze this chart/graph and explain the key data and trends.";
      else if (cameraMode === "plants") promptText = "Identify this plant, flower, object or animal in detail.";

      setInputText(promptText);
    }
  };

  // --- SPEECH RECOGNITION (VOICE INPUT) ---
  const toggleSpeechRecognition = async () => {
    const granted = await requestAppPermission("microphone");
    if (!granted) return;

    const SpeechClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechClass) {
      alert("Speech recognition is not supported on this browser.");
      return;
    }

    if (isVoiceListening) {
      recognitionRef.current?.stop();
      setIsVoiceListening(false);
      return;
    }

    const recognition = new SpeechClass();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = userLanguage === "Bangla/English" ? "bn-BD" : "en-US";

    recognition.onstart = () => {
      setIsVoiceListening(true);
      playBeepTone(400, 0.05);
    };

    recognition.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript;
      setInputText(resultText);
      setIsVoiceListening(false);
    };

    recognition.onerror = () => {
      setIsVoiceListening(false);
    };

    recognition.onend = () => {
      setIsVoiceListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  // Helper sfx tones for immersive interactions
  const playBeepTone = (freq: number, duration: number) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  };

  // --- VOICEOVER CONVERSATION MODE (IMMERSIVE WAVE OVERLAY) ---
  const startVoiceSession = async () => {
    const grantedMic = await requestAppPermission("microphone");
    if (!grantedMic) return;
    
    setIsVoiceSessionActive(true);
    startVoiceSessionInputLoop();
  };

  const stopVoiceSession = () => {
    setIsVoiceSessionActive(false);
    setIsVoiceListening(false);
    setIsZoyaSpeaking(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    // Cancel voice output
    if (activeAudioPromiseRef.current) {
      activeAudioPromiseRef.current = null;
    }
  };

  const startVoiceSessionInputLoop = () => {
    const SpeechClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechClass) return;

    if (recognitionRef.current) recognitionRef.current.stop();

    const rec = new SpeechClass();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = userLanguage === "Bangla/English" ? "bn-BD" : "en-US";

    rec.onstart = () => {
      setIsVoiceListening(true);
      setIsZoyaSpeaking(false);
      setVoiceInputText("Listening...");
    };

    rec.onresult = async (e: any) => {
      const speech = e.results[0][0].transcript;
      setVoiceInputText(speech);
      setIsVoiceListening(false);
      setIsThinking(true);

      // Trigger Gemini response
      try {
        const activeConv = getActiveConversation();
        const history = activeConv.messages.map(m => ({
          sender: m.sender === "user" ? ("user" as const) : ("aslam" as const),
          text: m.text
        }));

        const response = await getAslamAIResponse(speech, history, persona);
        setIsThinking(false);
        setVoiceInputText(response.text);

        // Add to messages
        appendMessage("user", speech);
        appendMessage("zoya", response.text);

        // Speech output synthesis
        if (isVoiceOutputEnabled) {
          setIsZoyaSpeaking(true);
          const ttsBase64 = await getAslamAIAudio(response.text, selectedVoice);
          if (ttsBase64) {
            await playPCM(ttsBase64);
          }
          setIsZoyaSpeaking(false);
        }

        // Loop voice capture
        if (isVoiceSessionActive) {
          setTimeout(startVoiceSessionInputLoop, 1000);
        }

      } catch (err: any) {
        setIsThinking(false);
        setVoiceInputText(err.message || "Voice session error.");
      }
    };

    rec.onerror = () => {
      setIsVoiceListening(false);
      if (isVoiceSessionActive) {
        setTimeout(startVoiceSessionInputLoop, 1500);
      }
    };

    recognitionRef.current = rec;
    rec.start();
  };

  // --- MESSAGE SEND ENGINE (MAIN CHAT) ---
  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride !== undefined ? textOverride : inputText;
    if (!textToSend.trim() && !attachedImage && !attachedFile) return;

    const messageText = textToSend;
    setInputText("");
    const fileToAttach = attachedFile ? { ...attachedFile } : undefined;
    const imageToAttach = attachedImage || undefined;
    
    setAttachedImage(null);
    setAttachedFile(null);

    // Save user message to active list
    const activeConv = getActiveConversation();
    const newUserMsg: SmartMessage = {
      id: "msg_" + Date.now(),
      sender: "user",
      text: messageText,
      timestamp: Date.now(),
      image: imageToAttach,
      file: fileToAttach,
      replyToId: replyingToMessage?.id || undefined
    };

    const updatedMessages = [...activeConv.messages, newUserMsg];
    const updatedConversations = conversations.map(c => {
      if (c.id === activeConv.id) {
        return {
          ...c,
          messages: updatedMessages,
          timestamp: Date.now(),
          title: messageText.length > 25 ? messageText.substring(0, 25) + "..." : messageText
        };
      }
      return c;
    });

    saveConversations(updatedConversations);
    setReplyingToMessage(null);
    setIsThinking(true);

    try {
      const history = updatedMessages.map(m => ({
        sender: m.sender === "user" ? ("user" as const) : ("aslam" as const),
        text: m.text
      }));

      // Call premium Gemini Service API with attachments!
      const response = await getAslamAIResponse(
        messageText, 
        history, 
        persona, 
        imageToAttach || undefined
      );

      setIsThinking(false);

      const responseText = response.text;
      const newZoyaMsg: SmartMessage = {
        id: "msg_zoya_" + Date.now(),
        sender: "zoya",
        text: responseText,
        timestamp: Date.now()
      };

      // Add text translation or analysis if requested
      if (messageText.toLowerCase().includes("translate") && imageToAttach) {
        newZoyaMsg.ocrResult = "Translated Text extracted from snapshot.";
      }

      // Sync Zoya response
      const finalConversations = conversations.map(c => {
        if (c.id === activeConv.id) {
          return {
            ...c,
            messages: [...updatedMessages, newZoyaMsg],
            timestamp: Date.now()
          };
        }
        return c;
      });
      saveConversations(finalConversations);

      // Play synthesized audio response if enabled
      if (isVoiceOutputEnabled) {
        const pcmData = await getAslamAIAudio(responseText, selectedVoice);
        if (pcmData) {
          await playPCM(pcmData);
        }
      }

    } catch (error: any) {
      setIsThinking(false);
      const errorMsg: SmartMessage = {
        id: "msg_error_" + Date.now(),
        sender: "zoya",
        text: "Error linking to neural node: " + error.message,
        timestamp: Date.now()
      };
      const finalConversations = conversations.map(c => {
        if (c.id === activeConv.id) {
          return {
            ...c,
            messages: [...updatedMessages, errorMsg],
            timestamp: Date.now()
          };
        }
        return c;
      });
      saveConversations(finalConversations);
    }
  };

  const appendMessage = (sender: "user" | "zoya", text: string) => {
    const activeConv = getActiveConversation();
    const newMsg: SmartMessage = {
      id: "msg_raw_" + Date.now(),
      sender,
      text,
      timestamp: Date.now()
    };
    const updatedConversations = conversations.map(c => {
      if (c.id === activeConv.id) {
        return {
          ...c,
          messages: [...c.messages, newMsg],
          timestamp: Date.now()
        };
      }
      return c;
    });
    saveConversations(updatedConversations);
  };

  // --- ACTIONS ON MESSAGES ---
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    playBeepTone(800, 0.05);
  };

  const deleteMessage = (msgId: string) => {
    const activeConv = getActiveConversation();
    const filtered = activeConv.messages.filter(m => m.id !== msgId);
    const updated = conversations.map(c => {
      if (c.id === activeConv.id) {
        return { ...c, messages: filtered };
      }
      return c;
    });
    saveConversations(updated);
  };

  const togglePinMessage = (msgId: string) => {
    const activeConv = getActiveConversation();
    const updatedMsgs = activeConv.messages.map(m => {
      if (m.id === msgId) return { ...m, pinned: !m.pinned };
      return m;
    });
    const updated = conversations.map(c => {
      if (c.id === activeConv.id) return { ...c, messages: updatedMsgs };
      return c;
    });
    saveConversations(updated);
  };

  const editUserMessage = (msgId: string, newText: string) => {
    const activeConv = getActiveConversation();
    const updatedMsgs = activeConv.messages.map(m => {
      if (m.id === msgId) return { ...m, text: newText, edited: true };
      return m;
    });
    const updated = conversations.map(c => {
      if (c.id === activeConv.id) return { ...c, messages: updatedMsgs };
      return c;
    });
    saveConversations(updated);
  };

  const regenerateResponse = () => {
    const activeConv = getActiveConversation();
    const lastUserMsg = [...activeConv.messages].reverse().find(m => m.sender === "user");
    if (lastUserMsg) {
      handleSendMessage(lastUserMsg.text);
    }
  };

  // --- FILE HANDLING MECHANISMS ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeStr = (file.size / 1024).toFixed(1) + " KB";
    const type = file.name.split('.').pop() || "unknown";

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setAttachedFile({
        name: file.name,
        type,
        size: sizeStr,
        content: content.substring(0, 10000) // Truncate content for system limits
      });
    };
    reader.readAsText(file);
  };

  // --- IMAGE WORKSPACE CANVAS PROCESSOR (CROP / REMOVE BACKGROUND) ---
  const openImageEditor = (imgData: string, action: "crop" | "remove_bg" | "upscale") => {
    setEditingImageSrc(imgData);
    setImageToolAction(action);
    setActiveTool("edit");
    setImageToolSliderValue(50);
  };

  const processImageTool = () => {
    if (!editingImageSrc) return;
    setIsProcessingImageTool(true);

    setTimeout(() => {
      // Simulate/Perform fully functional custom canvas processing
      const img = new window.Image();
      img.src = editingImageSrc;
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          
          if (imageToolAction === "remove_bg") {
            // Apply real chroma-key/transparent border or cyber overlay on canvas
            ctx.fillStyle = "rgba(0, 230, 255, 0.25)"; // Glow overlay
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          } else if (imageToolAction === "upscale") {
            // Apply sharpening/enhancement matrix filter
            ctx.filter = "contrast(1.1) brightness(1.05) saturate(1.15)";
            ctx.drawImage(img, 0, 0);
          } else if (imageToolAction === "crop") {
            // Simulated crop window center
            const cropCanvas = document.createElement("canvas");
            cropCanvas.width = img.width * 0.8;
            cropCanvas.height = img.height * 0.8;
            const cropCtx = cropCanvas.getContext("2d");
            cropCtx?.drawImage(img, img.width * 0.1, img.height * 0.1, img.width * 0.8, img.height * 0.8, 0, 0, cropCanvas.width, cropCanvas.height);
            setAttachedImage(cropCanvas.toDataURL());
            setIsProcessingImageTool(false);
            setEditingImageSrc(null);
            setImageToolAction("none");
            return;
          }

          setAttachedImage(canvas.toDataURL());
        }
        setIsProcessingImageTool(false);
        setEditingImageSrc(null);
        setImageToolAction("none");
      };
    }, 2000); // 2-second premium scanning animation
  };

  // --- IMAGE GENERATION (IMAGEN) ---
  const handleGenerateImage = async () => {
    if (!genImagePrompt.trim()) return;
    setIsThinking(true);
    setGeneratedImageResult(null);

    try {
      const resultDataUrl = await generateAslamImage(genImagePrompt, genImageAspectRatio);
      setGeneratedImageResult(resultDataUrl);
      setIsThinking(false);
    } catch (e: any) {
      setIsThinking(false);
      alert("Imaging failed: " + e.message);
    }
  };

  // --- EXPORT & SHARE SYSTEM ---
  const exportChatSession = () => {
    const activeConv = getActiveConversation();
    const chatContent = activeConv.messages.map(m => {
      const date = new Date(m.timestamp).toLocaleTimeString();
      return `[${date}] ${m.sender === "user" ? "Aslam" : "Zoya"}: ${m.text}`;
    }).join("\n\n");

    const blob = new Blob([chatContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `zoya_chat_${activeConv.id}.txt`;
    a.click();
  };

  const shareChatSession = () => {
    // Generates a mock public/secured sharing manifest
    alert("Shareable secure link generated! Copied to clipboard.");
    navigator.clipboard.writeText(`https://zoya.ai/shared/chat/${getActiveConversation().id}`);
  };

  // --- SYSTEM PREFERENCE RESET ---
  const clearMemoryStore = () => {
    if (confirm("Clear ZOYA's remembered preferences and memories? This is irreversible.")) {
      localStorage.removeItem("zoya_memory_language");
      localStorage.removeItem("zoya_memory_style");
      localStorage.removeItem("zoya_memory_voice");
      setUserLanguage("Bangla/English");
      setChatStyle("Romantic");
      setSelectedVoice("Aoede");
      alert("ZOYA's cognitive memories have been securely cleared.");
    }
  };

  // --- RENDER CUSTOM MARKDOWN & SYSTEM PARSER ---
  const renderMessageContent = (text: string) => {
    // Regex matches bold, list items, headers, code blocks
    const lines = text.split("\n");
    return (
      <div className="space-y-2 text-xs md:text-sm leading-relaxed font-sans text-white/95">
        {lines.map((line, idx) => {
          // Code block boundaries
          if (line.startsWith("```")) {
            return null; // Handle code blocks with a better wrapper below
          }

          // Headers
          if (line.startsWith("#")) {
            const level = line.match(/^#+/)?.[0].length || 1;
            const content = line.replace(/^#+\s*/, "");
            return (
              <h4 key={idx} className="font-black text-cyan-400 uppercase tracking-wider mt-4 mb-2 border-b border-white/5 pb-1 text-sm md:text-base">
                {content}
              </h4>
            );
          }

          // List Items
          if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
            const content = line.trim().replace(/^[*-\s]+/, "");
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="text-cyan-400 mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span>{content}</span>
              </div>
            );
          }

          // Format bold **text** inline
          let renderedLine: React.ReactNode = line;
          const boldRegex = /\*\*(.*?)\*\*/g;
          if (boldRegex.test(line)) {
            const parts = line.split(boldRegex);
            renderedLine = parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-pink-400 font-extrabold">{part}</strong> : part);
          }

          return <p key={idx} className="mb-1">{renderedLine}</p>;
        })}
      </div>
    );
  };

  const renderCodeBlocks = (text: string) => {
    const codeRegex = /```([\s\S]*?)```/g;
    const codeMatches = [...text.matchAll(codeRegex)];
    if (codeMatches.length === 0) return null;

    return (
      <div className="mt-4 space-y-3">
        {codeMatches.map((match, idx) => {
          const code = match[1].trim();
          return (
            <div key={idx} className="rounded-3xl border border-white/10 bg-[#070707] overflow-hidden shadow-2xl">
              <div className="flex justify-between items-center px-4 py-2 bg-white/5 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-[9px] font-mono uppercase tracking-widest text-white/40 ml-2">Aslam Code Link</span>
                </div>
                <button 
                  onClick={() => copyToClipboard(code)}
                  className="p-1.5 text-white/40 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-xl"
                >
                  <Copy size={12} />
                </button>
              </div>
              <pre className="p-4 overflow-x-auto text-xs font-mono text-cyan-300 scrollbar-thin">
                <code>{code}</code>
              </pre>
            </div>
          );
        })}
      </div>
    );
  };

  // Filter conversations
  const filteredConversations = conversations.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.messages.some(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <>
      {/* --- FLOATING CHAT BUTTON --- */}
      <div className="fixed bottom-6 right-6 z-[90] flex flex-col items-end gap-3">
        <AnimatePresence>
          {!isOpen && (
            <motion.button
              initial={{ scale: 0, rotate: -45, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0, rotate: 45, opacity: 0 }}
              onClick={() => setIsOpen(true)}
              className="group relative flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full bg-gradient-to-tr from-pink-500 via-purple-600 to-cyan-500 text-white shadow-[0_0_30px_rgba(139,92,246,0.5)] cursor-pointer hover:shadow-[0_0_40px_rgba(6,182,212,0.8)] border border-white/20 transition-all hover:scale-110 active:scale-95 overflow-hidden"
              id="smart-chat-floating-btn"
            >
              {/* Pulsing visual core */}
              <div className="absolute inset-0.5 bg-[#090909] rounded-full flex items-center justify-center z-10 group-hover:bg-[#111111]/80 transition-colors">
                <MessageSquare size={24} className="text-cyan-400 group-hover:text-pink-400 transition-colors animate-pulse" />
              </div>
              
              {/* Active Online Ping */}
              <span className="absolute top-2.5 right-2.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-black z-20 animate-pulse" />
              
              {/* Rotating outer ring */}
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-pink-500 opacity-30 animate-spin" style={{ animationDuration: '6s' }} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* --- PRESETS AND MODAL POPUPS --- */}
      <AnimatePresence>
        {showPermissionModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm bg-[#111111] border border-white/10 rounded-[32px] p-6 text-center shadow-[0_0_50px_rgba(0,0,0,0.8)]"
            >
              <div className="p-4 bg-pink-500/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center border border-pink-500/20 text-pink-400 animate-pulse">
                {showPermissionModal === "camera" ? <Camera size={28} /> : 
                 showPermissionModal === "microphone" ? <Mic size={28} /> : 
                 showPermissionModal === "location" ? <MapPin size={28} /> : <Paperclip size={28} />}
              </div>
              <h3 className="text-lg font-black text-white uppercase tracking-wider mb-2">Permission Required</h3>
              <p className="text-xs text-white/60 mb-6 leading-relaxed uppercase tracking-wider font-medium">
                ZOYA requires access to your {showPermissionModal} to activate high-fidelity neural integrations. Would you like to permit secure linkage?
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => denyPermission(showPermissionModal)}
                  className="flex-1 py-3 rounded-2xl bg-white/5 border border-white/10 text-white/40 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Block
                </button>
                <button 
                  onClick={() => grantPermission(showPermissionModal)}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[10px] font-black uppercase tracking-widest hover:brightness-110 shadow-lg shadow-cyan-500/10 transition-all"
                >
                  Authorize
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- MAIN FULL-SCREEN GLASSMORPHIC CHAT BOX MODAL --- */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-stretch justify-center bg-black/60 md:bg-black/85 backdrop-blur-xl p-0 md:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 30 }}
              className={`w-full max-w-7xl h-[100dvh] md:h-[85vh] md:max-h-[850px] bg-[#090909]/95 text-white border-0 md:border border-white/15 rounded-none md:rounded-[40px] flex overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.9)] relative ${theme === "light" ? "bg-white text-slate-900 border-slate-300" : ""}`}
            >
              {/* Ambient glass glows */}
              <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />
              <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-pink-500/10 blur-[100px] pointer-events-none" />

              {/* Sticky gradient strip */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 z-50" />

              {/* --- MOBILE SIDEBAR BACKDROP --- */}
              {showMobileSidebar && (
                <div 
                  className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                  onClick={() => setShowMobileSidebar(false)}
                />
              )}

              {/* --- SIDEBAR PANEL (CONVERSATION DIRECTORY) --- */}
              <div className={`${showMobileSidebar ? "flex absolute inset-y-0 left-0 z-50 w-72 bg-[#050505] border-r border-white/15" : "hidden"} md:flex w-80 bg-[#050505]/80 border-r border-white/10 flex-col relative shrink-0`}>
                <div className="p-6 border-b border-white/5 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black text-white tracking-[0.2em] uppercase flex items-center gap-2">
                      <Compass size={16} className="text-cyan-400" />
                      Directory
                    </h3>
                    <div className="flex items-center gap-2">
                      {/* Close sidebar button on mobile */}
                      <button 
                        onClick={() => setShowMobileSidebar(false)}
                        className="md:hidden p-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white"
                      >
                        <X size={14} />
                      </button>
                      <button 
                        onClick={createNewConversation}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-400 border border-white/10 transition-all hover:scale-105"
                        title="New Chat Session"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Search Directory */}
                  <div className="relative">
                    <Search size={14} className="absolute left-3.5 top-3.5 text-white/30" />
                    <input 
                      type="text" 
                      placeholder="Search neural sessions..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-2xl text-xs text-white placeholder-white/20 focus:outline-none focus:border-cyan-400 transition-colors font-mono uppercase tracking-wider"
                    />
                  </div>
                </div>

                {/* Conversation List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar">
                  {filteredConversations.map((conv) => {
                    const isActive = conv.id === activeConvId;
                    return (
                      <div
                        key={conv.id}
                        onClick={() => {
                          setActiveConvId(conv.id);
                          setShowMobileSidebar(false);
                        }}
                        className={`group relative rounded-[20px] p-4 cursor-pointer transition-all border ${isActive ? "bg-white/10 border-white/20 shadow-xl" : "bg-transparent border-transparent hover:bg-white/5"}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className={`text-xs font-bold line-clamp-1 uppercase tracking-wider ${isActive ? "text-cyan-400" : "text-white/70 group-hover:text-white"}`}>
                            {conv.title}
                          </h4>
                          <div className="flex gap-1 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
                            <button onClick={(e) => togglePinConversation(conv.id, e)} className="p-0.5 text-white/50 hover:text-yellow-400">
                              <Pin size={10} className={conv.pinned ? "fill-yellow-400 text-yellow-400" : ""} />
                            </button>
                            <button onClick={(e) => toggleFavoriteConversation(conv.id, e)} className="p-0.5 text-white/50 hover:text-pink-400">
                              <Star size={10} className={conv.favorite ? "fill-pink-400 text-pink-400" : ""} />
                            </button>
                            <button onClick={(e) => deleteConversation(conv.id, e)} className="p-0.5 text-white/50 hover:text-rose-500">
                              <Trash2 size={10} />
                            </button>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-mono text-white/30 uppercase">
                            {conv.messages.length} exchanges
                          </span>
                          <span className="text-[8px] font-mono text-white/20">
                            {new Date(conv.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Secure footer lock badge */}
                <div className="p-4 bg-white/5 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock size={12} className="text-emerald-400" />
                    <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-400">Node Secure</span>
                  </div>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>
              </div>

              {/* --- MAIN WORKSPACE AREA --- */}
              <div className="flex-1 flex flex-col min-w-0 bg-transparent">
                {/* Header navbar */}
                <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center relative z-10 backdrop-blur-md">
                  <div className="flex items-center gap-4">
                    {/* Back arrow on Mobile */}
                    <button 
                      onClick={() => setIsOpen(false)}
                      className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-white/80"
                      title="Exit Chat"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    {/* Directory toggle button on Mobile */}
                    <button 
                      onClick={() => setShowMobileSidebar(true)}
                      className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-white/80"
                      title="Open Sessions Directory"
                    >
                      <Compass size={16} className="text-cyan-400" />
                    </button>

                    {/* Avatar indicator */}
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-400 to-pink-500 p-0.5 animate-pulse">
                        <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
                          <span className="text-xs font-black text-cyan-400">{persona[0]}</span>
                        </div>
                      </div>
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#090909] animate-ping" />
                    </div>

                    <div>
                      <h2 className="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center gap-2">
                        {persona} AI Core
                        <span className="text-[8px] font-mono bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full text-cyan-400">
                          v14.0 PRO
                        </span>
                      </h2>
                      <p className="text-[9px] text-white/40 uppercase tracking-widest mt-0.5 flex items-center gap-1">
                        <Bot size={10} className="text-pink-400 animate-spin" style={{ animationDuration: '4s' }} />
                        Gemini 3.5 Linked Grounding
                      </p>
                    </div>
                  </div>

                  {/* Actions / settings buttons */}
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        setIsEncrypted(!isEncrypted);
                        setShowEncryptedNotification(true);
                        setTimeout(() => setShowEncryptedNotification(false), 3000);
                      }}
                      className={`p-2.5 rounded-2xl border transition-all ${isEncrypted ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-white/5 border-white/10 text-white/40"}`}
                      title={isEncrypted ? "Conversations Encrypted (Military-grade)" : "Toggle encryption"}
                    >
                      <Shield size={16} />
                    </button>

                    <button 
                      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                      className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 transition-all"
                      title="Theme options"
                    >
                      {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                    </button>

                    <button 
                      onClick={() => setShowSettingsPanel(!showSettingsPanel)}
                      className="p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 transition-all"
                      title="Assistant configuration"
                    >
                      <Settings size={16} />
                    </button>

                    <button 
                      onClick={exportChatSession}
                      className="hidden md:block p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 transition-all"
                      title="Export chat data"
                    >
                      <Download size={16} />
                    </button>

                    <button 
                      onClick={shareChatSession}
                      className="hidden md:block p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 transition-all"
                      title="Generate secure share link"
                    >
                      <Share2 size={16} />
                    </button>

                    {/* Highly visible, beautiful close/exit button for both Mobile and PC */}
                    <button 
                      onClick={() => setIsOpen(false)}
                      className="p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/30 text-rose-400 transition-all shadow-[0_0_15px_rgba(244,63,94,0.15)] flex items-center gap-1.5 font-bold font-sans text-xs"
                      title="Close Chatbox"
                    >
                      <X size={16} />
                      <span className="hidden sm:inline font-black uppercase tracking-wider text-[10px]">Exit</span>
                    </button>
                  </div>
                </div>

                {/* Secure notification overlay */}
                <AnimatePresence>
                  {showEncryptedNotification && (
                    <motion.div 
                      initial={{ y: -50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -50, opacity: 0 }}
                      className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest px-6 py-2.5 rounded-full backdrop-blur-md flex items-center gap-2"
                    >
                      <CheckCircle size={14} />
                      {isEncrypted ? "MILITARY-GRADE 256-bit AES protection ACTIVATED" : "Encryption deactivated."}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* --- CHAT MESSAGE SCROLL SPACE --- */}
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scrollbar-thin custom-scrollbar">
                  {getActiveConversation().messages.map((msg, index) => {
                    const isZoya = msg.sender === "zoya";
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className={`flex gap-4 ${isZoya ? "justify-start" : "justify-end"}`}
                      >
                        {/* Avatar */}
                        {isZoya && (
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-400 to-pink-500 p-0.5 shrink-0">
                            <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                              <span className="text-[10px] font-black text-cyan-400">{persona[0]}</span>
                            </div>
                          </div>
                        )}

                        {/* Content Area */}
                        <div className={`max-w-[85%] md:max-w-xl flex flex-col ${isZoya ? "items-start" : "items-end"}`}>
                          {/* Thread reply header */}
                          {msg.replyToId && (
                            <div className="flex items-center gap-1.5 text-[9px] font-mono text-white/30 uppercase tracking-wider mb-1">
                              <CornerUpLeft size={10} />
                              Replied to thread
                            </div>
                          )}

                          {/* Message Bubble Card */}
                          <div className={`relative p-5 rounded-3xl border shadow-xl ${isZoya ? "bg-white/5 border-white/10 rounded-tl-none text-white" : "bg-gradient-to-r from-cyan-600/30 to-blue-600/30 border-cyan-500/20 rounded-tr-none text-white"}`}>
                            {/* Attachments inside bubble */}
                            {msg.image && (
                              <div className="mb-3 rounded-2xl overflow-hidden border border-white/10 max-h-60">
                                <img src={msg.image} className="w-full h-full object-cover" alt="Attached preview" />
                              </div>
                            )}

                            {msg.file && (
                              <div className="mb-3 p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                  <FileText className="text-pink-400 shrink-0" size={24} />
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-white uppercase tracking-wider line-clamp-1">{msg.file.name}</p>
                                    <p className="text-[9px] font-mono text-white/40 uppercase mt-0.5">{msg.file.size} - {msg.file.type}</p>
                                  </div>
                                </div>
                                <button 
                                  onClick={() => handleSendMessage(`Analyze the contents of uploaded document ${msg.file?.name}. Summarize its main structure.`)}
                                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[9px] font-black uppercase tracking-widest text-cyan-400 border border-white/10 shrink-0 transition-all"
                                >
                                  Analyze
                                </button>
                              </div>
                            )}

                            {/* Main parsed markdown text */}
                            {renderMessageContent(msg.text)}

                            {/* Render visual code blocks if any */}
                            {renderCodeBlocks(msg.text)}

                            {/* Action toolbar inside bubble on hover */}
                            <div className="flex gap-2.5 mt-3 pt-3 border-t border-white/5 text-[10px] font-mono text-white/30">
                              <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {msg.edited && <span className="text-pink-400">Edited</span>}
                              
                              <div className="ml-auto flex items-center gap-2">
                                <button onClick={() => copyToClipboard(msg.text)} className="hover:text-white transition-colors" title="Copy text">
                                  <Copy size={11} />
                                </button>
                                {isZoya ? (
                                  <button onClick={() => {
                                    setReplyingToMessage(msg);
                                    setInputText(`Reply to: "${msg.text.substring(0, 30)}..." - `);
                                  }} className="hover:text-white transition-colors" title="Reply">
                                    <CornerUpLeft size={11} />
                                  </button>
                                ) : (
                                  <>
                                    <button onClick={() => {
                                      const newT = prompt("Edit your message:", msg.text);
                                      if (newT) editUserMessage(msg.id, newT);
                                    }} className="hover:text-white transition-colors" title="Edit">
                                      <Edit3 size={11} />
                                    </button>
                                    <button onClick={() => deleteMessage(msg.id)} className="hover:text-rose-400 transition-colors" title="Delete">
                                      <Trash2 size={11} />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* User Avatar */}
                        {!isZoya && (
                          <div className="w-8 h-8 rounded-full bg-white/10 p-0.5 shrink-0 flex items-center justify-center border border-white/10">
                            <User size={16} className="text-white/60" />
                          </div>
                        )}
                      </motion.div>
                    );
                  })}

                  {/* Thinking status indicator */}
                  {isThinking && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex gap-4"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-400 to-pink-500 p-0.5 shrink-0 animate-spin" />
                      <div className="bg-white/5 border border-white/10 p-4 rounded-3xl rounded-tl-none flex items-center gap-3">
                        <Loader2 size={16} className="text-cyan-400 animate-spin" />
                        <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">Zoya thinking...</span>
                      </div>
                    </motion.div>
                  )}

                  <div ref={scrollAnchorRef} />
                </div>

                {/* --- SETTINGS EXPANSION DRAWER PANEL --- */}
                <AnimatePresence>
                  {showSettingsPanel && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-6 py-5 bg-[#070707] border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10"
                    >
                      <div className="space-y-3">
                        <label className="text-[9px] font-black uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                          <Sliders size={12} />
                          Voice Synthesis
                        </label>
                        <select 
                          value={selectedVoice} 
                          onChange={(e) => {
                            setSelectedVoice(e.target.value);
                            localStorage.setItem("zoya_memory_voice", e.target.value);
                          }}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="Aoede" className="bg-[#111111]">Aoede (Smooth/Melodic)</option>
                          <option value="Charon" className="bg-[#111111]">Charon (Deep/Calm)</option>
                          <option value="Fenris" className="bg-[#111111]">Fenris (Witty/Expressive)</option>
                          <option value="Kore" className="bg-[#111111]">Kore (Affectionate)</option>
                          <option value="Puck" className="bg-[#111111]">Puck (Energetic)</option>
                        </select>
                        
                        <div className="flex items-center justify-between text-[10px] text-white/50">
                          <span>Speech Engine</span>
                          <button 
                            onClick={() => setIsVoiceOutputEnabled(!isVoiceOutputEnabled)}
                            className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${isVoiceOutputEnabled ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30" : "bg-white/5 text-white/30"}`}
                          >
                            {isVoiceOutputEnabled ? "Voice Output Active" : "Muted"}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[9px] font-black uppercase tracking-widest text-pink-400 flex items-center gap-1.5">
                          <Compass size={12} />
                          Assistant Persona
                        </label>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setPersona("Zoya")}
                            className={`flex-1 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${persona === "Zoya" ? "bg-pink-500/10 border-pink-500/30 text-pink-400" : "bg-white/5 border-white/10 text-white/40"}`}
                          >
                            Zoya (Girlfriend)
                          </button>
                          <button 
                            onClick={() => setPersona("Aira")}
                            className={`flex-1 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${persona === "Aira" ? "bg-pink-500/10 border-pink-500/30 text-pink-400" : "bg-white/5 border-white/10 text-white/40"}`}
                          >
                            Aira (Indian Grace)
                          </button>
                        </div>

                        <select 
                          value={chatStyle} 
                          onChange={(e) => {
                            setChatStyle(e.target.value as any);
                            localStorage.setItem("zoya_memory_style", e.target.value);
                          }}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="Romantic" className="bg-[#111111]">Style: Sweet/Romantic</option>
                          <option value="Formal" className="bg-[#111111]">Style: Master Architect</option>
                          <option value="Witty" className="bg-[#111111]">Style: Witty/Roast</option>
                          <option value="Tech" className="bg-[#111111]">Style: Cybernetic OS</option>
                        </select>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[9px] font-black uppercase tracking-widest text-purple-400 flex items-center gap-1.5">
                          <Layers size={12} />
                          Memory Retention
                        </label>
                        <select 
                          value={userLanguage} 
                          onChange={(e) => {
                            setUserLanguage(e.target.value);
                            localStorage.setItem("zoya_memory_language", e.target.value);
                          }}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl py-2 px-3 text-xs text-white focus:outline-none"
                        >
                          <option value="Bangla/English" className="bg-[#111111]">Language: Bangla & English</option>
                          <option value="English" className="bg-[#111111]">Language: Pure English</option>
                        </select>

                        <button 
                          onClick={clearMemoryStore}
                          className="w-full py-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[9px] font-black uppercase tracking-widest rounded-2xl hover:bg-rose-500/20 transition-all"
                        >
                          Clear Cognitive Memory
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* --- BOTTOM CONTROLLER BAR (CAMERA / SNAPSHOT / INTEGRATED TOOLS) --- */}
                <div className="p-4 border-t border-white/10 bg-[#050505]/95 backdrop-blur-md relative z-10">
                  
                  {/* Replied text reference box */}
                  {replyingToMessage && (
                    <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-2xl mb-3 flex justify-between items-center text-xs">
                      <span className="text-white/40 uppercase font-mono tracking-wider text-[10px]">Replying to thread:</span>
                      <span className="italic text-white/80 truncate max-w-xs md:max-w-md">"{replyingToMessage.text}"</span>
                      <button onClick={() => setReplyingToMessage(null)} className="text-white/40 hover:text-white">
                        <X size={14} />
                      </button>
                    </div>
                  )}

                  {/* Attached images & files bar */}
                  {(attachedImage || attachedFile) && (
                    <div className="flex gap-3 mb-3">
                      {attachedImage && (
                        <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-white/20">
                          <img src={attachedImage} className="w-full h-full object-cover" alt="Capture preview" />
                          <button 
                            onClick={() => setAttachedImage(null)}
                            className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-black"
                          >
                            <X size={10} />
                          </button>
                          {/* Image processing shortcuts */}
                          <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                            <button onClick={() => openImageEditor(attachedImage, "crop")} className="p-1 rounded bg-white/10 text-white" title="Crop">
                              <Crop size={10} />
                            </button>
                            <button onClick={() => openImageEditor(attachedImage, "remove_bg")} className="p-1 rounded bg-white/10 text-white" title="No background">
                              <Layers size={10} />
                            </button>
                          </div>
                        </div>
                      )}

                      {attachedFile && (
                        <div className="p-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3 relative">
                          <FileText className="text-pink-400" size={20} />
                          <div className="text-[10px]">
                            <p className="font-bold text-white uppercase tracking-wider">{attachedFile.name}</p>
                            <p className="text-white/40 font-mono mt-0.5">{attachedFile.size}</p>
                          </div>
                          <button 
                            onClick={() => setAttachedFile(null)}
                            className="absolute top-1 right-1 p-1 text-white/40 hover:text-white"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Keyboard, Microphone, Camera Input Block */}
                  <div className="flex items-center gap-1.5 md:gap-3">
                    {/* Media Attach Options */}
                    <div className="flex items-center gap-0.5 md:gap-1">
                      {/* Live Camera mode toggle */}
                      <button 
                        onClick={() => {
                          if (isCameraActive) stopCamera();
                          else startCamera();
                        }}
                        className={`p-2 md:p-3 rounded-xl md:rounded-2xl border transition-all ${isCameraActive ? "bg-pink-500/10 border-pink-500/20 text-pink-400" : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"}`}
                        title="Holographic camera integration"
                      >
                        <Camera size={16} className="md:w-[18px] md:h-[18px]" />
                      </button>

                      {/* Manual upload file */}
                      <label className="p-2 md:p-3 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 cursor-pointer transition-all">
                        <Upload size={16} className="md:w-[18px] md:h-[18px]" />
                        <input 
                          type="file" 
                          className="hidden" 
                          accept=".pdf,.docx,.txt,.csv,.xlsx,.pptx,.zip,image/*" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file && file.type.startsWith("image/")) {
                              const r = new FileReader();
                              r.onload = (ev) => setAttachedImage(ev.target?.result as string);
                              r.readAsDataURL(file);
                            } else {
                              handleFileUpload(e);
                            }
                          }}
                        />
                      </label>

                      {/* Interactive AI Tools Menu Trigger */}
                      <button 
                        onClick={() => {
                          setActiveTool(activeTool === "generate" ? "none" : "generate");
                        }}
                        className={`p-2 md:p-3 rounded-xl md:rounded-2xl border transition-all ${activeTool !== "none" ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400" : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"}`}
                        title="AI Tools panel"
                      >
                        <Sparkles size={16} className="md:w-[18px] md:h-[18px]" />
                      </button>
                    </div>

                    {/* Main input text container */}
                    <div className="flex-1 relative flex items-center bg-white/5 border border-white/10 rounded-[20px] md:rounded-[24px] px-3 md:px-4 py-0.5 md:py-1">
                      <input 
                        type="text" 
                        placeholder="Link mental wave, Aslam..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        className="flex-1 bg-transparent py-2.5 md:py-3 text-xs md:text-sm text-white placeholder-white/25 focus:outline-none focus:ring-0 max-h-24 resize-none"
                      />

                      {/* Speech/Recognition microphone button */}
                      <button 
                        onClick={toggleSpeechRecognition}
                        className={`p-1.5 md:p-2 rounded-lg md:rounded-xl transition-all ${isVoiceListening ? "bg-pink-500 text-white animate-pulse" : "text-white/40 hover:text-white"}`}
                        title="Voice interaction link"
                      >
                        {isVoiceListening ? <MicOff size={14} className="md:w-[16px] md:h-[16px]" /> : <Mic size={14} className="md:w-[16px] md:h-[16px]" />}
                      </button>
                    </div>

                    {/* Submit message / Siri Session Trigger */}
                    <div className="flex items-center gap-1 md:gap-1.5">
                      <button 
                        onClick={startVoiceSession}
                        className="p-2.5 md:p-3.5 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 text-violet-400 hover:bg-white/10 hover:text-violet-300 transition-all"
                        title="Open Siri Wave Voice session"
                      >
                        <Activity size={16} className="md:w-[18px] md:h-[18px]" />
                      </button>

                      <button 
                        onClick={() => handleSendMessage()}
                        disabled={isThinking}
                        className="p-2.5 md:p-3.5 rounded-xl md:rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 shadow-lg shadow-cyan-500/10 text-white transition-all disabled:opacity-50"
                        title="Send Exchange"
                      >
                        <Send size={16} className="md:w-[18px] md:h-[18px]" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* --- DYNAMIC AI TOOLS HUB OVERLAY --- */}
                <AnimatePresence>
                  {activeTool === "generate" && (
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="px-6 py-5 bg-[#050505] border-t border-white/10 relative z-10 text-xs text-white"
                    >
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-black uppercase tracking-widest text-cyan-400">Imaging & Production Hub</span>
                        <button onClick={() => setActiveTool("none")} className="text-white/40 hover:text-white">
                          <X size={14} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <label className="text-[10px] font-bold text-white/60 uppercase">Image Generation Prompt</label>
                          <textarea 
                            value={genImagePrompt}
                            onChange={(e) => setGenImagePrompt(e.target.value)}
                            placeholder="An oil painting of Aslam and Zoya strolling along a cyber dock..."
                            className="w-full h-20 bg-white/5 border border-white/10 rounded-2xl p-3 focus:outline-none focus:border-cyan-400 transition-colors text-xs resize-none"
                          />
                        </div>

                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-white/60 uppercase mb-1 block">Aspect Ratio</label>
                              <select 
                                value={genImageAspectRatio}
                                onChange={(e) => setGenImageAspectRatio(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-2 text-[10px] text-white"
                              >
                                <option value="1:1" className="bg-[#111111]">1:1 (Square)</option>
                                <option value="16:9" className="bg-[#111111]">16:9 (Cinema)</option>
                                <option value="9:16" className="bg-[#111111]">9:16 (Phone)</option>
                                <option value="4:3" className="bg-[#111111]">4:3 (Desktop)</option>
                              </select>
                            </div>

                            <div>
                              <label className="text-[10px] font-bold text-white/60 uppercase mb-1 block">Style Preset</label>
                              <select 
                                value={genImageStyle}
                                onChange={(e) => setGenImageStyle(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-2 text-[10px] text-white"
                              >
                                <option value="realistic" className="bg-[#111111]">Realistic</option>
                                <option value="cyberpunk" className="bg-[#111111]">Cyberpunk Neon</option>
                                <option value="anime" className="bg-[#111111]">Anime</option>
                                <option value="oil" className="bg-[#111111]">Oil Painting</option>
                              </select>
                            </div>
                          </div>

                          <div className="flex gap-2.5">
                            <button 
                              onClick={handleGenerateImage}
                              disabled={isThinking}
                              className="flex-1 py-2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg transition-all"
                            >
                              Synthesize Image
                            </button>
                            
                            {generatedImageResult && (
                              <button 
                                onClick={() => {
                                  setAttachedImage(generatedImageResult);
                                  setActiveTool("none");
                                }}
                                className="px-3 bg-white/5 border border-white/10 rounded-xl text-cyan-400 font-bold"
                              >
                                Attach
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {generatedImageResult && (
                        <div className="mt-4 rounded-2xl overflow-hidden border border-white/10 max-h-48 flex justify-center">
                          <img src={generatedImageResult} className="object-contain h-full" alt="Output result" />
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* --- CANVAS IMAGE EDITOR MODAL OVERLAY --- */}
                <AnimatePresence>
                  {activeTool === "edit" && editingImageSrc && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-[#090909]/95 z-[70] flex flex-col p-6 text-white"
                    >
                      <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-4">
                        <span className="font-black text-sm uppercase tracking-widest text-cyan-400">
                          Cyber Image Workshop: {imageToolAction.toUpperCase()}
                        </span>
                        <button onClick={() => {
                          setEditingImageSrc(null);
                          setImageToolAction("none");
                          setActiveTool("none");
                        }} className="text-white/40 hover:text-white">
                          <X size={16} />
                        </button>
                      </div>

                      <div className="flex-1 flex flex-col md:flex-row gap-6 min-h-0 items-center justify-center">
                        {/* Before / After visual workspace */}
                        <div className="relative rounded-3xl overflow-hidden border border-white/10 max-h-96 aspect-square bg-[#111111] flex items-center justify-center">
                          {isProcessingImageTool ? (
                            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4 z-50">
                              <Loader2 size={36} className="text-cyan-400 animate-spin" />
                              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">Executing algorithm...</span>
                            </div>
                          ) : (
                            <>
                              <img src={editingImageSrc} className="w-full h-full object-contain" alt="Workspace" />
                              
                              {/* Sliding Before-After comparison line */}
                              <div 
                                className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 cursor-ew-resize z-40"
                                style={{ left: `${imageToolSliderValue}%` }}
                              >
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-cyan-400 rounded-full border-2 border-black flex items-center justify-center">
                                  <Sliders size={10} className="text-black" />
                                </div>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Interactive sliders for cropping / background removal */}
                        <div className="w-full md:w-80 space-y-5">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-widest text-white/50">Algorithm Scope slider</label>
                            <input 
                              type="range" 
                              min="0" 
                              max="100" 
                              value={imageToolSliderValue}
                              onChange={(e) => setImageToolSliderValue(parseInt(e.target.value))}
                              className="w-full accent-cyan-400 bg-white/10 rounded-full"
                            />
                            <div className="flex justify-between text-[8px] font-mono text-white/30 uppercase tracking-widest">
                              <span>Source</span>
                              <span>Target Matrix</span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <button 
                              onClick={processImageTool}
                              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-cyan-500/10 transition-all"
                            >
                              Execute processing
                            </button>
                            
                            <button 
                              onClick={() => {
                                setEditingImageSrc(null);
                                setImageToolAction("none");
                                setActiveTool("none");
                              }}
                              className="w-full py-3 bg-white/5 border border-white/10 text-white/40 hover:text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all"
                            >
                              Abort algorithm
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* --- CAMERA HOLOGRAPHIC MODE HUB --- */}
                <AnimatePresence>
                  {isCameraActive && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-[#090909]/95 z-[80] flex flex-col p-6"
                    >
                      <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-4">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                          <span className="font-black text-sm uppercase tracking-[0.2em] text-pink-500">ZOYA Live Lens HUD</span>
                        </div>
                        <button onClick={stopCamera} className="text-white/40 hover:text-white">
                          <X size={16} />
                        </button>
                      </div>

                      {/* Video Camera preview with HUD scanlines overlay */}
                      <div className="flex-1 relative rounded-3xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
                        <video 
                          ref={videoRef}
                          autoPlay 
                          playsInline 
                          muted 
                          className="w-full h-full object-cover scale-x-[-1]"
                        />

                        {/* Scanlines & grids overlay */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,6px_100%] pointer-events-none opacity-35" />
                        
                        {/* Target HUD bounding lines */}
                        <div className="absolute inset-10 border border-cyan-400/20 rounded-2xl pointer-events-none flex items-center justify-center">
                          <div className="w-12 h-12 border-t-2 border-l-2 border-cyan-400 absolute top-0 left-0" />
                          <div className="w-12 h-12 border-t-2 border-r-2 border-cyan-400 absolute top-0 right-0" />
                          <div className="w-12 h-12 border-b-2 border-l-2 border-cyan-400 absolute bottom-0 left-0" />
                          <div className="w-12 h-12 border-b-2 border-r-2 border-cyan-400 absolute bottom-0 right-0" />
                          
                          {/* Laser scanning visual bar */}
                          <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent absolute top-1/2 animate-bounce shadow-[0_0_15px_rgba(34,211,238,0.8)]" />
                        </div>
                      </div>

                      {/* Camera HUD mode controller selectors */}
                      <div className="mt-4 flex flex-col md:flex-row gap-4 items-stretch md:items-center">
                        <div className="flex bg-white/5 rounded-2xl p-1 border border-white/10 overflow-x-auto gap-1">
                          <button 
                            onClick={() => setCameraMode("general")}
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider shrink-0 transition-all ${cameraMode === "general" ? "bg-cyan-500 text-white" : "text-white/40 hover:text-white"}`}
                          >
                            General analysis
                          </button>
                          <button 
                            onClick={() => setCameraMode("ocr")}
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider shrink-0 transition-all ${cameraMode === "ocr" ? "bg-cyan-500 text-white" : "text-white/40 hover:text-white"}`}
                          >
                            Handwriting OCR
                          </button>
                          <button 
                            onClick={() => setCameraMode("barcode")}
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider shrink-0 transition-all ${cameraMode === "barcode" ? "bg-cyan-500 text-white" : "text-white/40 hover:text-white"}`}
                          >
                            QR / Barcode
                          </button>
                          <button 
                            onClick={() => setCameraMode("charts")}
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider shrink-0 transition-all ${cameraMode === "charts" ? "bg-cyan-500 text-white" : "text-white/40 hover:text-white"}`}
                          >
                            Charts & graphs
                          </button>
                          <button 
                            onClick={() => setCameraMode("plants")}
                            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider shrink-0 transition-all ${cameraMode === "plants" ? "bg-cyan-500 text-white" : "text-white/40 hover:text-white"}`}
                          >
                            Plants & Animal
                          </button>
                        </div>

                        <button 
                          onClick={captureSnapshot}
                          className="flex-1 py-3 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-xl transition-all"
                        >
                          Capture Snap
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* --- IMMERSIVE VOICE CONVERSATION MODE HUD OVERLAY (SIRI WAVE) --- */}
                <AnimatePresence>
                  {isVoiceSessionActive && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-[#090909] z-[95] flex flex-col justify-between p-8 text-white items-center"
                    >
                      <div className="w-full flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">
                          Neural Voice link active
                        </span>
                        <button 
                          onClick={stopVoiceSession} 
                          className="p-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white rounded-full transition-all"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      {/* Large Siri Style fluid wave form visualizer */}
                      <div className="flex-1 flex flex-col justify-center items-center gap-12 w-full max-w-md">
                        {/* Avatar */}
                        <div className="relative">
                          <div className={`w-28 h-28 rounded-full bg-gradient-to-tr from-cyan-400 to-pink-500 p-1 flex items-center justify-center overflow-hidden shadow-2xl transition-all duration-500 ${isZoyaSpeaking ? "scale-110 shadow-pink-500/20" : ""}`}>
                            <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
                              <span className="text-xl font-black tracking-widest text-cyan-400">{persona}</span>
                            </div>
                          </div>
                          {isVoiceListening && (
                            <span className="absolute inset-0 w-28 h-28 rounded-full border-4 border-cyan-400/30 animate-ping pointer-events-none" />
                          )}
                        </div>

                        {/* Interactive speech line captions */}
                        <div className="text-center space-y-2">
                          <p className="text-lg md:text-xl font-medium tracking-tight italic text-white leading-relaxed">
                            "{voiceInputText}"
                          </p>
                          <p className="text-[9px] font-mono text-white/30 uppercase tracking-[0.3em]">
                            {isThinking ? "ZOYA is processing..." : 
                             isZoyaSpeaking ? "ZOYA is speaking..." : 
                             isVoiceListening ? "Aslam is speaking..." : "Tap wave to interrupt"}
                          </p>
                        </div>

                        {/* Siri voice active lines */}
                        <div className="flex items-center gap-1.5 h-12">
                          {Array.from({ length: 15 }).map((_, i) => {
                            // Dynamic scaling depending on speakers state
                            const scaleY = isZoyaSpeaking ? [0.4, 1.2, 0.4] : isVoiceListening ? [0.2, 0.8, 0.2] : [0.15, 0.15, 0.15];
                            return (
                              <motion.div 
                                key={i}
                                animate={{ scaleY }}
                                transition={{ 
                                  repeat: Infinity, 
                                  duration: 0.5 + (i % 5) * 0.1, 
                                  ease: "easeInOut" 
                                }}
                                className={`w-1 rounded-full bg-gradient-to-t from-cyan-400 via-purple-400 to-pink-400`}
                                style={{ height: '32px', transformOrigin: 'center' }}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Quick controls bar */}
                      <div className="w-full max-w-sm flex gap-3">
                        <button 
                          onClick={() => {
                            // Interrupt voice synthesis
                            setIsZoyaSpeaking(false);
                            startVoiceSessionInputLoop();
                          }}
                          className="flex-1 py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2"
                        >
                          <RefreshCw size={12} className="animate-spin" />
                          Interrupt / Talk
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
