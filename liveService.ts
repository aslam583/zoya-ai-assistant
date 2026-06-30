import { io, Socket } from "socket.io-client";

export class LiveSessionManager {
  private socket: Socket | null = null;
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  
  // Audio playback state
  private playbackContext: AudioContext | null = null;
  private playbackGainNode: GainNode | null = null;
  private nextPlayTime: number = 0;
  private isPlaying: boolean = false;
  public isMuted: boolean = false;
  public isMicMuted: boolean = false;
  
  // Video state
  public isCameraEnabled: boolean = false;
  private videoElement: HTMLVideoElement | null = null;
  private cameraStream: MediaStream | null = null;
  private videoLoopId: any = null;
  
  public videoWidth: number = 640;
  public videoHeight: number = 360;
  public videoFps: number = 2;
  
  public setVideoParams(width: number, height: number, fps: number) {
    this.videoWidth = width;
    this.videoHeight = height;
    this.videoFps = fps;
  }
  
  public onStateChange: (state: "idle" | "listening" | "processing" | "speaking") => void = () => {};
  public onMessage: (sender: "user" | "aslam", text: string) => void = () => {};
  public onCommand: (url: string) => void = () => {};
  public onDeviceCommand: (action: string) => void = () => {};
  public onStop: () => void = () => {};
  public onCameraToggle: (intent: boolean) => void = () => {};
  public onScreenShareToggle: (intent: boolean) => void = () => {};
  public onResolutionChange: (res: string) => void = () => {};
  public onFpsChange: (fps: number) => void = () => {};
  public onRenderCode: (code: string, title?: string, description?: string) => void = () => {};
  public onVisualAsset: (prompt: string, style?: string) => void = () => {};
  public onHumanAction: (action: string, target: string, value?: string) => void = () => {};
  public onSettingChange: (setting: string, value: any) => void = () => {};
  public onOpenAdminPanel: () => void = () => {};
  public onError: (message: string) => void = () => {};
  public onInterimTranscript: (text: string) => void = () => {};
  public onTriggerAppAction: (action: "clear_chat" | "export_data") => void = () => {};
  public persona: "Zoya" | "Aira" | "Sabih" | "Nova" | "Atlas" | "Dante" = "Zoya";
  public voiceName: string | null = null;
  public speakingRate: number = 1.0;
  public pitchDetune: number = 0;
  public mood: string = "Neutral";
  public isInstantReply: boolean = true;
  private _micSensitivity: number = 2.5;

  public set micSensitivity(value: number) {
    this._micSensitivity = value;
    if (this.gainNode && this.audioContext) {
      this.gainNode.gain.setTargetAtTime(value, this.audioContext.currentTime, 0.1);
    }
  }

  constructor() {
    console.log("[LiveSessionManager] Initialized client Socket.io interface.");
  }

  private mapError(error: any): string {
    const rawMsg = error?.message || error?.toString() || "";
    const msg = rawMsg.toLowerCase();
    
    if (msg.includes("api_key_invalid") || (msg.includes("invalid_argument") && msg.includes("key")) || msg.includes("unauthorized") || msg.includes("403") || msg.includes("401")) {
      return "Authentication Problem: Your Gemini API key is missing or unauthorized for Live features. Please select a valid key in the Settings menu to continue, Aslam.";
    }
    if (msg.includes("quota") || msg.includes("429") || msg.includes("exhausted")) {
      return "Resource Limit: We've reached the free tier limit for today. Please wait a while or try again later, jaan.";
    }
    if (msg.includes("network") || msg.includes("websocket") || msg.includes("failed to connect") || msg.includes("disconnected") || msg.includes("connection") || msg.includes("aborted")) {
      return "Connection Interrupted: I'm having trouble reaching the neural core. I'll attempt to reconnect shortly, jaan.";
    }
    if (msg.includes("permission denied") || msg.includes("notallowederror")) {
      return "Privacy Access Needed: I need permission to use your microphone to hear you. Please allow access in your browser's site settings.";
    }
    if (msg.includes("notfounderror") || msg.includes("devicesnotfounderror")) {
      return "Hardware Missing: I couldn't find a microphone on your device. Please plug one in so we can talk, babu.";
    }
    if (msg.includes("createmediastreamsource")) {
      return "Audio Stream Error: I had trouble connecting to your microphone stream. A quick page refresh usually fixes this!";
    }
    
    return rawMsg || "Something went wrong in our connection. Don't worry, I'm trying to fix it!";
  }

  async start(history: { sender: "user" | "aslam", text: string }[] = []) {
    if (this.socket) {
      console.warn("[LiveSessionManager] Session already starting or active");
      return;
    }
    try {
      console.log("[LiveSessionManager] Starting session via Socket.io...");
      
      this.socket = io(window.location.origin);

      this.socket.on("connect", () => {
        console.log("[LiveSessionManager] Connected to Socket.io backend, starting live stream...");
        this.socket?.emit("start-live", {
          persona: this.persona,
          voiceName: this.voiceName,
          speakingRate: this.speakingRate,
          pitchDetune: this.pitchDetune,
          mood: this.mood,
          isInstantReply: this.isInstantReply,
          userName: localStorage.getItem("zoya_user_name") || "Aslam",
          history: history
        });
      });

      this.socket.on("live-state-change", (state: any) => {
        this.onStateChange(state);
      });

      this.socket.on("live-audio-chunk", (base64Audio: string) => {
        this.playAudioChunk(base64Audio);
      });

      this.socket.on("live-interrupted", () => {
        this.handleInterruption();
        this.onStateChange("listening");
      });

      this.socket.on("live-message", (data: { sender: "user" | "aslam", text: string }) => {
        this.onMessage(data.sender, data.text);
      });

      this.socket.on("live-interim", (text: string) => {
        this.onInterimTranscript(text);
      });

      this.socket.on("live-error", (msg: string) => {
        this.onError(this.mapError(msg));
        this.stop();
      });

      this.socket.on("live-command", (url: string) => {
        this.onCommand(url);
      });

      this.socket.on("live-setting-change", (data: { setting: string, value: any }) => {
        this.onSettingChange(data.setting, data.value);
      });

      this.socket.on("live-human-action", (data: { action: string, target: string, value?: string }) => {
        this.onHumanAction(data.action, data.target, data.value);
      });

      this.socket.on("live-device-command", (action: string) => {
        this.onDeviceCommand(action);
      });

      this.socket.on("live-render-code", (data: { code: string, title?: string, description?: string }) => {
        this.onRenderCode(data.code, data.title, data.description);
      });

      this.socket.on("live-visual-asset", (data: { prompt: string, style?: string }) => {
        this.onVisualAsset(data.prompt, data.style);
      });

      this.socket.on("live-open-admin-panel", () => {
        this.onOpenAdminPanel();
      });

      this.socket.on("live-trigger-app-action", (action: "clear_chat" | "export_data") => {
        this.onTriggerAppAction(action);
      });

      // Initialize Audio Context for playback
      this.playbackContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.playbackGainNode = this.playbackContext.createGain();
      this.playbackGainNode.connect(this.playbackContext.destination);

      // Now set up user mic stream
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      this.source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.gainNode = this.audioContext.createGain();
      this.gainNode.gain.value = this._micSensitivity;
      this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);

      this.processor.onaudioprocess = (e) => {
        if (this.isMicMuted || !this.socket) return;
        const inputData = e.inputBuffer.getChannelData(0);
        const pcm16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          let s = Math.max(-1, Math.min(1, inputData[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        
        // Convert to base64
        const buffer = new ArrayBuffer(pcm16.length * 2);
        const view = new DataView(buffer);
        for (let i = 0; i < pcm16.length; i++) {
          view.setInt16(i * 2, pcm16[i], true);
        }
        
        let binary = '';
        const bytes = new Uint8Array(buffer);
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64Data = btoa(binary);

        try {
          if (this.socket && this.socket.connected) {
            this.socket.emit("audio-chunk", base64Data);
          }
        } catch (err) {
          console.error("Error sending audio via Socket.io", err);
        }
      };

      this.source.connect(this.gainNode);
      this.gainNode.connect(this.processor);
      this.processor.connect(this.audioContext.destination);

    } catch (error: any) {
      console.error("Failed to start Live Session:", error);
      this.onError(this.mapError(error?.message || error));
      this.stop();
    }
  }

  private playAudioChunk(base64Data: string) {
    if (!this.playbackContext || this.isMuted) return;
    
    try {
      if (this.playbackContext.state === 'suspended') {
        this.playbackContext.resume();
      }

      const binaryString = atob(base64Data);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const buffer = new Int16Array(bytes.buffer);
      const audioBuffer = this.playbackContext.createBuffer(1, buffer.length, 24000);
      const channelData = audioBuffer.getChannelData(0);
      for (let i = 0; i < buffer.length; i++) {
        channelData[i] = buffer[i] / 32768.0;
      }
      
      const source = this.playbackContext.createBufferSource();
      source.buffer = audioBuffer;
      
      source.playbackRate.value = this.speakingRate;
      if (source.detune) {
        source.detune.value = this.pitchDetune;
      }
      
      if (this.playbackGainNode) {
        source.connect(this.playbackGainNode);
      } else {
        source.connect(this.playbackContext.destination);
      }
      
      const currentTime = this.playbackContext.currentTime;
      if (this.nextPlayTime < currentTime) {
        this.nextPlayTime = currentTime;
      }
      
      source.start(this.nextPlayTime);
      this.activeSources.add(source);
      this.nextPlayTime += audioBuffer.duration / (this.speakingRate || 1.0);
      this.isPlaying = true;
      
      source.onended = () => {
        this.activeSources.delete(source);
        if (this.playbackContext && this.playbackContext.currentTime >= this.nextPlayTime - 0.15) {
          this.isPlaying = false;
          this.onStateChange("listening");
        }
      };
    } catch (e) {
      console.error("Error playing chunk", e);
    }
  }

  private handleInterruption() {
    if (this.playbackContext) {
      this.activeSources.forEach(source => {
        try {
          source.stop();
        } catch (e) {}
      });
      this.activeSources.clear();
      this.nextPlayTime = this.playbackContext.currentTime;
      this.isPlaying = false;
    }
  }

  private stopPlayback() {
    this.activeSources.forEach(source => {
      try {
        source.stop();
      } catch (e) {}
    });
    this.activeSources.clear();
    
    if (this.playbackContext) {
      try {
        if (this.playbackContext.state !== 'closed') {
          this.playbackContext.close().catch(() => {});
        }
      } catch (e) {
        console.error("Error closing playback context", e);
      }
      this.playbackContext = null;
      this.nextPlayTime = 0;
      this.isPlaying = false;
    }
  }

  public onCameraStop: () => void = () => {};

  async startCamera(videoElement: HTMLVideoElement, facingMode: "user" | "environment" = "user") {
    console.log("Starting camera with facingMode:", facingMode);
    try {
      if (this.cameraStream) {
        this.cameraStream.getTracks().forEach(t => t.stop());
      }

      this.videoElement = videoElement;
      
      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: this.videoWidth },
          height: { ideal: this.videoHeight }
        },
        audio: false
      };

      this.cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
      this.videoElement.srcObject = this.cameraStream;
      
      try {
        await this.videoElement.play();
      } catch (e) {
        console.warn("Auto-play failed, waiting for user interaction", e);
      }

      this.isCameraEnabled = true;
      this.startVideoLoop();
      this.onCameraToggle(true);
    } catch (e: any) {
      console.error("Failed to start camera:", e);
      this.isCameraEnabled = false;
      this.onCameraStop();
      throw e;
    }
  }

  async startScreenShare(videoElement?: HTMLVideoElement) {
    console.log("Starting screen share...");
    try {
      if (this.cameraStream) {
        this.cameraStream.getTracks().forEach(t => t.stop());
      }

      if (videoElement) {
        this.videoElement = videoElement;
      }

      this.cameraStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: this.videoWidth },
          height: { ideal: this.videoHeight }
        },
        audio: false
      });

      if (this.videoElement) {
        this.videoElement.srcObject = this.cameraStream;
        try {
          await this.videoElement.play();
        } catch (e) {
          console.warn("Screen share play failed", e);
        }
      }

      this.cameraStream.getVideoTracks()[0].onended = () => {
        this.stopCamera();
      };

      this.isCameraEnabled = true;
      this.startVideoLoop();
      console.log("Screen share started successfully");
    } catch (e: any) {
      console.error("Screen share error:", e);
      this.isCameraEnabled = false;
      this.onCameraStop();
      throw e;
    }
  }

  async attachVideoElement(videoElement: HTMLVideoElement) {
    if (!this.cameraStream) return;
    this.videoElement = videoElement;
    this.videoElement.srcObject = this.cameraStream;
    try {
      await this.videoElement.play();
      if (this.isCameraEnabled && !this.videoLoopId) {
        this.startVideoLoop();
      }
    } catch (e) {
      console.warn("Video play failed on attachment", e);
    }
  }

  private startVideoLoop() {
    if (!this.videoElement || !this.isCameraEnabled) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const sendFrame = () => {
      if (!this.isCameraEnabled || !this.socket || !this.videoElement || !ctx) return;
      
      canvas.width = this.videoWidth;
      canvas.height = this.videoHeight;
      
      if (this.videoElement.readyState >= 2) {
        ctx.drawImage(this.videoElement, 0, 0, canvas.width, canvas.height);
        const base64Data = canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
        
        try {
          if (this.socket && this.socket.connected) {
            this.socket.emit("video-chunk", base64Data);
          }
        } catch (err) {
          console.error("Error sending video", err);
        }
      }
      
      this.videoLoopId = window.setTimeout(sendFrame, Math.floor(1000 / this.videoFps)); 
    };
    
    sendFrame();
  }

  stopCamera() {
    let wasEnabled = this.isCameraEnabled;
    if (this.videoLoopId) clearTimeout(this.videoLoopId);
    this.videoLoopId = null;
    this.isCameraEnabled = false;
    if (this.cameraStream) {
      this.cameraStream.getTracks().forEach(t => t.stop());
      this.cameraStream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
      this.videoElement = null;
    }
    if (wasEnabled) {
      this.onCameraStop();
    }
  }

  stop() {
    this.stopCamera();
    
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(t => t.stop());
      this.mediaStream = null;
    }
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    this.stopPlayback();
    
    if (this.socket) {
      this.socket.emit("stop-live");
      this.socket.disconnect();
      this.socket = null;
    }
    
    this.onStateChange("idle");
    this.onStop();
  }

  sendText(text: string) {
    if (!text || text.trim() === "") return;
    if (this.socket && this.socket.connected) {
      try {
        this.socket.emit("send-text", text);
      } catch (e) {
        console.error("Failed to send text to Live API via socket", e);
      }
    }
  }
}
