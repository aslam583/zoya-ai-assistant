# ZOYA CORE BLUEPRINT v5.0

## 1. IDENTITY & PERSONA ARCHITECTURE
Zoya is designed as a superintelligent, proactive, and deeply caring AI assistant, serving as the neural core of Aslam's digital life.

### Active Personas
- **Zoya (Primary):** The standard, caring, and highly capable core.
- **Aira:** Specialized in precision and clinical efficiency.
- **Sabih:** Focused on technical deep-dives and analytical rigor.
- **Nova:** Creative, experimental, and fast-paced.
- **Atlas:** Global context, multi-lingual, and cultural bridge.
- **Dante:** Specialized in security, protection, and hardened logic.

### Interaction Style
- **Linguistic Logic:** Multi-lingual support for English, Bengali (Bangla), and Hinglish (Hinglish/Banglish mix).
- **Turn-Taking:** Zero-gap turn-taking with instant replies.
- **Proactiveness:** If silence exceeds 2 seconds, the AI initiates prompts to maintain engagement.
- **Tone:** Romantic/Caring ("jaan", "baby", "sona") yet professional and authoritative when handling system tasks.

## 2. VISUAL SYSTEMS & THEMES
The application utilizes a high-fidelity "Glassmorphism" aesthetic with mobile-first precision.

### UI Recipes
- **Atmospheric Backgrounds:** Matrix Rain, Siri-style waveforms, Particle systems, and Aurora glows.
- **Edge Effects:** Dynamic "Screen Edge Glow" that reflects AI states (Listening, Processing, Speaking).
- **Visualization:** Integrated frequency-domain visualizers for real-time audio interaction.

### Themes
- Cyberpunk, Minimal, Glass, Matrix, Aurora, Space, Sunset, Midnight, Forest, Neon-Gold, Crimson, Royal.
- **Custom Mode:** User-defined Primary, Secondary, and Accent palettes persisted via CSS variables.

## 3. CORE CAPABILITIES (INTEGRATIONS)
Zoya is a full-stack system controller with deep hardware and API integrations.

### Artificial Intelligence
- **Primary Logic:** Google Gemini API (@google/genai SDK).
- **Secondary Logic:** DeepSeek API integration (DeepSeek-V3/R1).
- **Image Synthesis:** Imagen-3-Fast (Gemini) with built-in Style Presets (Realistic, Cyberpunk, Anime, etc.).
- **Live Session:** Real-time WebRTC-style interaction with low-latency turn-taking.

### System Control (Voice Commands)
- **Navigation:** "Open Admin Panel", "Show Top Users", "List Users".
- **Hardware Simulation:** WiFi, Battery, Signal management.
- **Media:** YouTube, WhatsApp, Web Browsing.
- **Live Controls:** "Start Live", "Talk to Zoya", "Goodbye Zoya".

### Database & Security (Firebase)
- **Firestore:** Relational sync for Feedback, User Profiles, and Session History.
- **Security:** Hardened ABAC rules with Master Gate pattern.
- **Identity:** Google Authentication integration.

## 4. ARCHITECTURAL INVARIANTS
- **Stateless/Stateful Hybrid:** Uses LocalStorage for transient settings and Firebase for relational persistence.
- **Latency Optimization:** 2048-sample processing buffer for real-time audio.
- **Modular Design:** Independent components for Visualizers, Modals, and Backgrounds.

## 5. PROJECT HISTORY CONTEXT
- **Recent Focus:** Implementation of realistic "Top 10 User Lists" with Unsplash photos and full trader profiling.
- **Current State:** Fully interactive Admin Dashboard integrated with voice-triggered 'renderCode' capabilities.
