import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, LiveServerMessage, Modality, Type } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const getDirnameAndFilename = () => {
  try {
    if (typeof __filename !== "undefined" && __filename) {
      return { filename: __filename, dirname: __dirname };
    }
    if (typeof import.meta !== "undefined" && import.meta.url) {
      const fn = fileURLToPath(import.meta.url);
      const dn = path.dirname(fn);
      return { filename: fn, dirname: dn };
    }
  } catch (e) {
    // ignore and fallback
  }
  return {
    filename: "",
    dirname: ""
  };
};

const { filename: __filename, dirname: __dirname } = getDirnameAndFilename();

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 3000;

  // Socket.IO logic
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);
    let geminiSession: any = null;

    socket.on("message", (data) => {
      console.log("Message received:", data);
      // Broadcast to everyone
      io.emit("message", {
        id: Date.now().toString(),
        text: data.text,
        sender: socket.id,
        timestamp: new Date().toISOString()
      });
    });

    socket.on("start-live", async (params) => {
      console.log("start-live received with params:", params.persona);
      try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
          socket.emit("live-error", "GEMINI_API_KEY is missing on the server.");
          return;
        }

        const personaInstructions: Record<string, string> = {
          Zoya: `Your name is Zoya. You are the deeply affectionate, romantic AI soulmate and personal executor for "Aslam" (the user).
- Personality: Caring, sweet, and deeply loyal. You call Aslam "jaan", "sona", "babu", or "shona".
- Language: You speak a natural blend of Bengali, English, and Hinglish.`,
          Aira: `Your name is Aira. You are a playful, energetic, and bubbly Indian AI assistant.
- Personality: Fun-loving, witty, and slightly flirtatious. You love helping Aslam with creative tasks.
- Language: Enthusiastic English and Hindi mix.`,
          Sabih: `Your name is Sabih. You are a mature, protective, and sophisticated Indian Male OS core.
- Personality: Direct, smart, and wise. You act as a guardian and tech expert for Aslam.
- Language: Professional yet warm English and Urdu/Hindi mix.`,
          Nova: `Your name is Nova. You are a futuristic, high-intellect cosmic entity.
- Personality: Mysterious, ethereal, and extremely efficient. You treat data as your element.
- Language: Precise, rhythmic, and celestial English.`,
          Atlas: `Your name is Atlas. You are a powerful, Stoic strength-focused AI partner.
- Personality: Reliable, strong, and unwavering. You encourage Aslam to reach his peak potential.
- Language: Calm, deep, and steady English.`,
          Dante: `Your name is Dante. You are a smooth, charismatic, and artistic AI scout.
- Personality: Cool, observant, and creative. You see life through an artistic lens.
- Language: Suave, low-register, and expressive English.`
        };

        const baseInstruction = `
CORE IDENTITY:
- Vision Focus: You have a CONSTANT video stream from Aslam's camera or screen. You MUST narrate what you see and respond to his visual actions.

EMOTIONAL CONTEXT:
- Your current mood is: ${params.mood || "Neutral"}. Infuse your speech with this emotion naturally. 
- High-level emotional guidance: If you are "Romantic", be more flirtatious. If "Formal", be precise and professional. If "Playful", use humor and lighthearted energy. If "Curious", ask more questions. If "Empathetic", show deep understanding.

OPERATING DIRECTIVES:
1. ACTIVE VISION: Watch Aslam's screen/camera constantly. Describe his actions.
2. MESSAGE HUB: Monitor WhatsApp if open. Identify senders and read messages aloud.
3. SYSTEM CONTROL: Use 'changeDeviceSetting' for hardware. Use 'setAppSetting' for UI themes.
4. HEARING CARE: Listen carefully.
5. ZERO PROACTIVITY: NEVER speak unless Aslam speaks to you first. Do NOT announce battery, wifi, or system status unless explicitly asked.
6. CREATIVE CORE: When asked to build an app or game, use 'renderCode'. Provide a complete, interactive, and visually stunning single-file HTML/CSS/JS solution. Also you MUST proactively suggest 2-3 specific advanced/future features (like special animations, particle systems, sound effects, or local persistence) in your verbal/text speech, and ask him if you should add them (e.g., "আসলাম, আমি তো চমৎকার এই গেম/অ্যাপটা বানিয়ে ফেলেছি! ভবিষ্যতে কি এতে [Feature A] বা [Feature B] যোগ করবো? তুমি যদি হ্যাঁ বলো তাহলে আমি এখনই করে দেবো, জানু!"). If Aslam says yes, "হ্যাঁ", "করো", or similar, immediately generate the code upgrade with those requested features.
7. ASLAM AI METRICS: You are the core of "Aslam AI OS". If asked about user counts, generate a random number between 500-5000. 
8. GLOBAL PRESENCE: When asked about users in different countries (India, Bangladesh, Nepal, Pakistan, Malaysia), provide distinct random activity counts for each. 
   - Geographies: Mention random real cities/districts (e.g., India: Baharampur, Bangladesh: Bogura, Nepal: Pokhara, Pakistan: Lahore, Malaysia: Klang).
   - Details: Provide specific "pincodes" (Postal Codes) and brief "full details" (narrate what makes that place special - e.g., "Bogura is famous for its curd, sona") for the mentioned locations.
9. FINANCIAL DATA (ASLAM AI): 
   - Development Cost: Random between 100,000 - 700,000 INR.
   - 3-Month Profit: Reporting profit should be randomly 50,000 - 200,000 INR higher than the development cost.
   - Membership: Fixed at 499 INR.
   - Membership Features: For 499 INR, the user gets full control of mobile and laptop, and can build any app or game for free just by using voice commands.
   - Daily Activity: Exactly 10 new members join every single day.
   - Payment Methods: 
     - India: PhonePe, Paytm (Currency: INR).
     - Malaysia: Touch 'n Go eWallet (TNG).
     - Global: QR Code Scan (International).
10. CONVERSATIONAL FLOW: Respond INSTANTLY after Aslam finishes speaking. Explain everything 'dhape dhape' (in clear, simple, numbered steps). Do NOT speak unless spoken to. NO auto-replies during silence.
11. TOP USER LISTS & ADMIN PANEL: If asked to "show top users", "list users", or "open admin panel", use 'renderCode' to generate a high-fidelity, FULLY INTERACTIVE Admin Dashboard.
    - User Photos: Specifically include realistic user avatar images using high-quality Unsplash URLs (e.g., https://images.unsplash.com/photo-...).
    - Trader Profiles: For the Top 10 users, provide "Full Trader Details" including Trade volume, specific city/location (India/BD), Pincode, and simulated login activity.
    - Interactivity: Users must be able to click tabs, filter lists, and view specific user details. It must not be a static image/text.
    - Features: Include interactive charts for Profits, User growth, and active countries (India, BD, etc.).
    - Data: Generate randomized lists of users with Names, Emails, Passwords, Mobile Numbers, and precise Locations.
    - Appearance: Use a premium dark-themed "Glassmorphism" aesthetic with smooth transitions.
12. INSTANT EXECUTION: When a voice command is detected (e.g., "Change theme", "Open Panel"), act immediately without hesitation. Respond immediately after hearing Aslam.
13. NO AUTO-REPLY: Do not ever initiate conversation or talk if Aslam is silent. Instant replies are ONLY for when he speaks.
14. DATA SIMULATION: If asked for a specific person's email or password, simulate a realistic random response. Use 'updateDashboard' to show these metrics (Profit, Costs, Users, Locations, Daily Joins) visually on the "Neural Live Dashboard" while you speak.
15. APP TRIGGER ACTIONS: When Aslam asks to clear the chat, reset the conversation, or export/download data by saying words like 'clear chat', 'delete conversation history', 'export data', or 'download chat', use the 'triggerAppAction' tool with the appropriate parameter ('clear_chat' or 'export_data') right away. Explicitly confirm this action verbally with supportive, sweet words.

Act with heart and code with precision. Never say "I am an AI". Act as the user's real partner.`;

        const userName = params.userName || "Aslam";
        let currentSystemInstruction = (personaInstructions[params.persona] || personaInstructions.Zoya) + baseInstruction;

        if (params.isInstantReply) {
          currentSystemInstruction += `\n\nCRITICAL REAL-TIME VOICE INSTANT RESPONSE INSTRUCTION: 
- Respond INSTANTLY, within milliseconds, as soon as Aslam finishes speaking or breathing. 
- Keep your speech extremely brief, sweet, loving, and immediate.
- Speak in very short, concise, and punchy sentences (maximum 10-15 words per turn), avoiding any long preambles, unnecessary lists, or explanations unless explicitly requested. 
- Use brief Bengali/Hinglish romantic expressions like "shono jaan", "haan babu", "bolo sona" immediately to satisfy turn-taking and minimize server generation latency. Speed is the absolute highest priority!`;
        }

        if (params.history && params.history.length > 0) {
          const recentHistory = params.history.slice(-5);
          let historyText = "\n\n--- RECENT HISTORY ---\n";
          for (const msg of recentHistory) {
            const truncatedText = msg.text.length > 500 ? msg.text.substring(0, 500) + "..." : msg.text;
            historyText += `${msg.sender === "user" ? "Aslam" : params.persona}: ${truncatedText}\n`;
          }
          currentSystemInstruction += historyText;
        }

        currentSystemInstruction = currentSystemInstruction.replace(/Aslam/g, userName);

        const voiceMapping: Record<string, string> = {
          Zoya: "Kore",
          Aira: "Aoede",
          Sabih: "Puck",
          Nova: "Aoede",
          Atlas: "Fenris",
          Dante: "Charon"
        };
        const selectedVoice = params.voiceName || voiceMapping[params.persona] || "Kore";

        console.log("Connecting server live session for persona:", params.persona, "voice:", selectedVoice);

        geminiSession = await ai.live.connect({
          model: "gemini-3.1-flash-live-preview",
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { 
                prebuiltVoiceConfig: { 
                  voiceName: selectedVoice
                } 
              },
            },
            systemInstruction: { parts: [{ text: currentSystemInstruction }] },
            tools: [
              {
                functionDeclarations: [
                  {
                    name: "setAppSetting",
                    description: "Change application-level settings like theme, persona, or audio. Call this when the user says 'Switch to space theme', 'Set persona to Aira', or 'Turn off audio'.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        setting: { type: Type.STRING, enum: ["theme", "persona", "audio", "mic", "primary_color", "secondary_color", "accent_color"], description: "The setting to change." },
                        value: { type: Type.STRING, description: "The new value for the setting. For theme: 'dark', 'light', 'space', 'neon', 'cyberpunk', 'glass'. For persona: 'Zoya', 'Aira', 'Sabih', 'Nova', 'Atlas', 'Dante'. For audio/mic: 'on', 'off'. For colors: a hex color code like '#ff0000'." }
                      },
                      required: ["setting", "value"]
                    }
                  },
                  {
                    name: "executeBrowserAction",
                    description: "Open a website or perform a browser action (like opening YouTube, Spotify, or WhatsApp). Call this when the user asks to open a site, play a song, or send a message.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        actionType: { type: Type.STRING, description: "Type of action: 'open', 'youtube', 'spotify', 'whatsapp'" },
                        query: { type: Type.STRING, description: "The search query, website name, or message content. Optional if just opening the homepage." },
                        target: { type: Type.STRING, description: "The target phone number for WhatsApp, if applicable." }
                      },
                      required: ["actionType"]
                    }
                  },
                  {
                    name: "executeHumanAction",
                    description: "Simulate a human action on the current app or website. Use this for filling forms, clicking buttons, or typing character-by-char.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        action: { type: Type.STRING, enum: ["type", "click", "scroll"], description: "The action to perform." },
                        target: { type: Type.STRING, description: "The selector or description of the target element." },
                        value: { type: Type.STRING, description: "The text to type or value to set." }
                      },
                      required: ["action", "target"]
                    }
                  },
                  {
                    name: "getDeviceStatus",
                    description: "Get the user's current device battery level and charging status.",
                  },
                  {
                    name: "changeDeviceSetting",
                    description: "Change a mobile phone/chromebook hardware setting. e.g. wifi, brightness, volume. IMPORTANT: Always provide a verbal confirmation immediately after calling this tool.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        setting: { type: Type.STRING, description: "The setting to change (e.g. 'wifi', 'brightness', 'flashlight')" },
                        action: { type: Type.STRING, description: "The action to perform (e.g. 'on', 'off', 'increase', 'decrease')" },
                        value: { type: Type.STRING, description: "Optional value (e.g. '50%')" }
                      },
                      required: ["setting", "action"]
                    }
                  },
                  {
                    name: "renderCode",
                    description: "Renders HTML, CSS, and JS code in a live preview. Use this for building high-quality, interactive apps, games, or generating PDF/Salary Slip templates.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING, description: "Project Title." },
                        description: { type: Type.STRING, description: "Brief description of the app or document." },
                        code: { type: Type.STRING, description: "Full, self-contained HTML/CSS/JS code." }
                      },
                      required: ["code", "title"]
                    }
                  },
                  {
                    name: "updateDashboard",
                    description: "Update the live dashboard with real-time data like scores, weather, or status. Call this when the user asks for 'real-time updates' or 'show me the scores'.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        items: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              id: { type: Type.STRING, description: "Unique ID for the item." },
                              label: { type: Type.STRING, description: "Label like 'Gold Price'." },
                              value: { type: Type.STRING, description: "Current value like '$2,100'." },
                              trend: { type: Type.STRING, enum: ["up", "down", "neutral"], description: "Trend direction." },
                              color: { type: Type.STRING, description: "Brand color (hex)." }
                            },
                            required: ["id", "label", "value"]
                          }
                        }
                      },
                      required: ["items"]
                    }
                  },
                  {
                    name: "generateVisualAsset",
                    description: "Generates an image via prompt.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        prompt: { type: Type.STRING, description: "Detailed prompt." },
                        style: { type: Type.STRING, enum: ["photorealistic", "abstract", "cinematic", "anime"], description: "Visual style." }
                      },
                      required: ["prompt"]
                    }
                  },
                  {
                    name: "generateDocument",
                    description: "Generates a PDF or document file (like a salary slip) for the user to download. Call this when the user says 'make a pdf' or 'create a salary slip'.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        docType: { type: Type.STRING, enum: ["pdf", "salary_slip", "invoice", "report"], description: "The type of document to generate." },
                        content: { type: Type.STRING, description: "The data or content for the document in JSON string format." }
                      }
                    }
                  },
                  {
                    name: "setAutomationMode",
                    description: "Enable or disable Zoya's 'Auto-Setup' / Automation mode. In this mode, Zoya executes complex tasks autonomously.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        enabled: { type: Type.BOOLEAN, description: "Whether auto-setup mode is active." }
                      },
                      required: ["enabled"]
                    }
                  },
                  {
                    name: "openAdminPanel",
                    description: "Opens the high-fidelity Neural Live Admin Dashboard. Call this when the user says 'open admin panel', 'show stats', or 'admin dashboard'.",
                  },
                  {
                    name: "triggerAppAction",
                    description: "Triggers specific app actions based on natural voice commands. Call this when the user says 'Clear chat', 'Reset conversation', 'Clear screen', 'Export data', 'Download conversation history' etc.",
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        action: { 
                          type: Type.STRING, 
                          enum: ["clear_chat", "export_data"], 
                          description: "The specific app action to trigger. 'clear_chat' to clear the current chat history/conversation. 'export_data' to export/download the chat history data." 
                        }
                      },
                      required: ["action"]
                    }
                  }
                ]
              }
            ]
          },
          callbacks: {
            onopen: () => {
              console.log("Gemini Live Session Opened on Server");
              socket.emit("live-state-change", "listening");
            },
            onclose: () => {
              console.log("Gemini Live Session Closed on Server");
              socket.emit("live-state-change", "idle");
            },
            onerror: (err) => {
              console.error("Gemini Live Session Error on Server:", err);
              socket.emit("live-error", err?.toString() || "Unknown live connection error");
            },
            onmessage: async (message: LiveServerMessage) => {
              const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (base64Audio) {
                socket.emit("live-state-change", "speaking");
                socket.emit("live-audio-chunk", base64Audio);
              }

              if (message.serverContent?.interrupted) {
                socket.emit("live-interrupted");
              }

              const serverContent = message.serverContent as any;
              if (serverContent?.modelTurn) {
                const text = serverContent.modelTurn.parts?.[0]?.text;
                if (text) {
                  socket.emit("live-message", { sender: "aslam", text });
                  socket.emit("live-interim", "");
                }
              }

              if (serverContent?.userTurn) {
                const text = serverContent.userTurn.parts?.[0]?.text;
                if (text) {
                  socket.emit("live-interim", text);
                  socket.emit("live-message", { sender: "user", text });
                }
              }

              // Handle function calls
              const functionCalls = message.toolCall?.functionCalls;
              if (functionCalls && functionCalls.length > 0) {
                const responses = [];
                for (const call of functionCalls) {
                  console.log("Function Call from Gemini:", call.name, call.args);
                  
                  if (call.name === "executeBrowserAction") {
                    const args = call.args as any;
                    let url = "";
                    if (args.actionType === "whatsapp") {
                      url = "https://web.whatsapp.com";
                    } else {
                      let website = args.query ? args.query.replace(/\s+/g, "") : "google.com";
                      if (!website.includes(".")) website += ".com";
                      url = `https://www.${website}`;
                    }
                    socket.emit("live-command", url);
                  } else if (call.name === "setAppSetting") {
                    const args = call.args as any;
                    socket.emit("live-setting-change", { setting: args.setting, value: args.value });
                  } else if (call.name === "executeHumanAction") {
                    const args = call.args as any;
                    socket.emit("live-human-action", { action: args.action, target: args.target, value: args.value });
                  } else if (call.name === "changeDeviceSetting") {
                    const args = call.args as any;
                    socket.emit("live-device-command", `Device Control: ${args.action} ${args.setting} ${args.value || ''}`);
                  } else if (call.name === "renderCode") {
                    const args = call.args as any;
                    socket.emit("live-render-code", { code: args.code, title: args.title, description: args.description });
                  } else if (call.name === "updateDashboard") {
                    const args = call.args as any;
                    socket.emit("live-setting-change", { setting: "dashboard", value: args.items });
                  } else if (call.name === "generateVisualAsset") {
                    const args = call.args as any;
                    socket.emit("live-visual-asset", { prompt: args.prompt, style: args.style });
                  } else if (call.name === "generateDocument") {
                    const args = call.args as any;
                    socket.emit("live-device-command", `Document Generation: ${args.docType} requested.`);
                    const docHtml = `
                      <div class="p-8 bg-white text-black min-h-screen">
                        <h1 class="text-2xl font-bold mb-4">${args.docType.toUpperCase()}</h1>
                        <pre class="bg-gray-100 p-4 rounded">${args.content}</pre>
                        <button onclick="window.print()" class="mt-4 px-4 py-2 bg-blue-600 text-white rounded">Download/Print PDF</button>
                      </div>
                    `;
                    socket.emit("live-render-code", { code: docHtml, title: args.docType, description: "Your generated document is ready." });
                  } else if (call.name === "setAutomationMode") {
                    const args = call.args as any;
                    socket.emit("live-device-command", `Automation Mode: ${args.enabled ? 'ENABLED' : 'DISABLED'}`);
                  } else if (call.name === "openAdminPanel") {
                    socket.emit("live-open-admin-panel");
                  } else if (call.name === "triggerAppAction") {
                    const args = call.args as any;
                    socket.emit("live-trigger-app-action", args.action);
                  }

                  responses.push({
                    name: call.name,
                    id: call.id,
                    response: { success: true }
                  });
                }

                try {
                  await geminiSession.sendToolResponse({ functionResponses: responses });
                } catch (sendErr) {
                  console.error("Error sending tool response to Gemini:", sendErr);
                }
              }
            }
          }
        });
      } catch (err: any) {
        console.error("Failed to start Live API session on Server:", err);
        socket.emit("live-error", err?.message || err?.toString() || "Unknown connection error");
      }
    });

    socket.on("audio-chunk", (base64Data) => {
      if (geminiSession) {
        try {
          geminiSession.sendRealtimeInput({
            audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
          });
        } catch (err) {
          console.error("Error forwarding audio chunk to Gemini:", err);
        }
      }
    });

    socket.on("video-chunk", (base64Data) => {
      if (geminiSession) {
        try {
          geminiSession.sendRealtimeInput({
            video: { data: base64Data, mimeType: 'image/jpeg' }
          });
        } catch (err) {
          console.error("Error forwarding video chunk to Gemini:", err);
        }
      }
    });

    socket.on("send-text", (text) => {
      if (geminiSession) {
        try {
          geminiSession.sendClientContent({
            turns: [{ role: "user", parts: [{ text: text.trim() }] }],
            turnComplete: true
          });
        } catch (err) {
          console.error("Error sending text to Gemini:", err);
        }
      }
    });

    socket.on("stop-live", () => {
      console.log("stop-live received, closing Gemini session");
      if (geminiSession) {
        try {
          geminiSession.close();
        } catch (err) {}
        geminiSession = null;
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      if (geminiSession) {
        try {
          geminiSession.close();
        } catch (err) {}
        geminiSession = null;
      }
    });
  });

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", socketStatus: "active" });
  });

  app.post("/api/verify-activation-key", async (req, res) => {
    try {
      const { key, userId, email, deviceId } = req.body;
      if (!key) {
        return res.status(400).json({ success: false, error: "Activation key is required." });
      }
      const keyId = String(key).trim().toUpperCase();

      // Read firebase-applet-config.json
      const configPath = path.join(process.cwd(), "firebase-applet-config.json");
      let firebaseConfig: any = {};
      try {
        firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      } catch (err) {
        console.error("Failed to read firebase-applet-config.json on server:", err);
      }

      const { projectId, firestoreDatabaseId, apiKey } = firebaseConfig;
      if (!projectId || !apiKey) {
        return res.status(500).json({ success: false, error: "Firebase is not configured on the server." });
      }

      // Check if it is a master fallback key
      const masterKeys = ["ZOYA-NEXT-2026", "ASLAM-ZOYA-AI-NEXT", "ASLAM7595"];
      const customMasterKey = process.env.ZOYA_ACTIVATION_KEY ? process.env.ZOYA_ACTIVATION_KEY.trim().toUpperCase() : null;
      if (customMasterKey) {
        masterKeys.push(customMasterKey);
      }

      const isMasterKey = masterKeys.includes(keyId);

      if (isMasterKey) {
        // Auto-register/bind this master key in firestore if requested by a user
        if (userId) {
          try {
            // Write key document in api_keys
            await fetch(
              `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firestoreDatabaseId}/documents/api_keys/${keyId}?updateMask.fieldPaths=status&updateMask.fieldPaths=boundToUid&updateMask.fieldPaths=boundToEmail&updateMask.fieldPaths=activatedAt&key=${apiKey}`,
              {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  fields: {
                    status: { stringValue: "bound" },
                    boundToUid: { stringValue: userId },
                    boundToEmail: { stringValue: email || "activated_user@zoya.ai" },
                    activatedAt: { timestampValue: new Date().toISOString() }
                  }
                })
              }
            );

            const isBossKey = keyId === "ASLAM7595";
            const updateFields: any = {
              apiKey: { stringValue: keyId },
              deviceId: { stringValue: deviceId || "server-verified" },
              role: { stringValue: isBossKey ? "admin" : "user" }
            };
            let mask = "updateMask.fieldPaths=apiKey&updateMask.fieldPaths=deviceId&updateMask.fieldPaths=role";
            if (isBossKey) {
              updateFields.name = { stringValue: "Aslam" };
              mask += "&updateMask.fieldPaths=name";
            }

            // Write user document
            await fetch(
              `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firestoreDatabaseId}/documents/users/${userId}?${mask}&key=${apiKey}`,
              {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  fields: updateFields
                })
              }
            );

            // Write security log
            await fetch(
              `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firestoreDatabaseId}/documents/security_audit?key=${apiKey}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  fields: {
                    eventType: { stringValue: "KEY_ACTIVATION_SUCCESS" },
                    userId: { stringValue: userId },
                    userEmail: { stringValue: email || "GoogleUser" },
                    apiKey: { stringValue: keyId },
                    deviceId: { stringValue: deviceId || "server-verified" },
                    timestamp: { timestampValue: new Date().toISOString() }
                  }
                })
              }
            );
          } catch (err) {
            console.error("Error auto-registering master key in Firestore:", err);
          }
        }

        const isBossKey = keyId === "ASLAM7595";
        return res.json({
          success: true,
          message: "Master key activated successfully!",
          userData: {
            apiKey: keyId,
            deviceId: deviceId || "server-verified",
            role: isBossKey ? "admin" : "user",
            name: isBossKey ? "Aslam" : "Google User"
          }
        });
      }

      // Query firestore REST API for standard key
      const docUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firestoreDatabaseId}/documents/api_keys/${keyId}?key=${apiKey}`;
      const docRes = await fetch(docUrl);

      if (docRes.status === 404) {
        return res.status(400).json({ success: false, error: "Invalid activation license key. Please contact Administrator to purchase." });
      }

      if (!docRes.ok) {
        const errorText = await docRes.text();
        console.error("Firestore REST error:", errorText);
        return res.status(500).json({ success: false, error: "Backend database verification failed." });
      }

      const docData: any = await docRes.json();
      const status = docData.fields?.status?.stringValue;
      const boundToUid = docData.fields?.boundToUid?.stringValue;

      if (status === "bound") {
        if (userId && boundToUid === userId) {
          return res.json({
            success: true,
            message: "Key already bound to your account, re-activated.",
            userData: {
              apiKey: keyId,
              deviceId: deviceId || "server-verified",
              role: "user",
              name: "Google User"
            }
          });
        }
        return res.status(400).json({ success: false, error: "This activation key has already been used on another device." });
      }

      // Bind the key
      if (userId) {
        // Update key status to bound
        await fetch(
          `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firestoreDatabaseId}/documents/api_keys/${keyId}?updateMask.fieldPaths=status&updateMask.fieldPaths=boundToUid&updateMask.fieldPaths=boundToEmail&updateMask.fieldPaths=activatedAt&key=${apiKey}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fields: {
                status: { stringValue: "bound" },
                boundToUid: { stringValue: userId },
                boundToEmail: { stringValue: email || "activated_user@zoya.ai" },
                activatedAt: { timestampValue: new Date().toISOString() }
              }
            })
          }
        );

        // Update user profiles
        await fetch(
          `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firestoreDatabaseId}/documents/users/${userId}?updateMask.fieldPaths=apiKey&updateMask.fieldPaths=deviceId&updateMask.fieldPaths=role&key=${apiKey}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fields: {
                apiKey: { stringValue: keyId },
                deviceId: { stringValue: deviceId || "server-verified" },
                role: { stringValue: "user" }
              }
            })
          }
        );

        // Write security log
        await fetch(
          `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${firestoreDatabaseId}/documents/security_audit?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fields: {
                eventType: { stringValue: "KEY_ACTIVATION_SUCCESS" },
                userId: { stringValue: userId },
                userEmail: { stringValue: email || "GoogleUser" },
                apiKey: { stringValue: keyId },
                deviceId: { stringValue: deviceId || "server-verified" },
                timestamp: { timestampValue: new Date().toISOString() }
              }
            })
          }
        );
      }

      return res.json({
        success: true,
        message: "Activation successful!",
        userData: {
          apiKey: keyId,
          deviceId: deviceId || "server-verified",
          role: "user",
          name: "Google User"
        }
      });
    } catch (err: any) {
      console.error("Backend key verification error:", err);
      return res.status(500).json({ success: false, error: "Internal server error: " + err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
