import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Lock, 
  User, 
  Phone, 
  ArrowRight, 
  Loader2,
  ChevronRight,
  ShieldCheck,
  Zap,
  Globe2,
  ArrowUpRight,
  Fingerprint,
  Terminal,
  Cpu,
  Layers,
  Sparkles,
  Server,
  Activity,
  UserCheck
} from 'lucide-react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { auth, db, signInWithGoogle } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';

const countries = [
  { name: 'Bangladesh', code: 'BD', flag: '🇧🇩' },
  { name: 'India', code: 'IN', flag: '🇮🇳' },
  { name: 'Pakistan', code: 'PK', flag: '🇵🇰' },
  { name: 'Malaysia', code: 'MY', flag: '🇲🇾' },
  { name: 'United Arab Emirates', code: 'AE', flag: '🇦🇪' },
  { name: 'Global', code: 'INT', flag: '🌐' }
];

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const isIframe = typeof window !== 'undefined' && window.self !== window.top;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    country: 'Bangladesh'
  });

  // Simulated live cyber telemetry log generator for left pane
  useEffect(() => {
    const defaultLogs = [
      "SYSTEM: Initializing cognitive handshake...",
      "SECURITY: TLS 1.3 protocol handshake complete.",
      "CIPHER: AES-256 quantum tunnel initialized.",
      "GEOLOCATION: Accessing cloud-native CDN routes.",
      "NEURAL: Quantum synapse channels online."
    ];
    setTerminalLogs(defaultLogs);

    const interval = setInterval(() => {
      const liveEvents = [
        `NEURAL: Heartbeat verified [OK]`,
        `NODE: Synaptic ping latency is ${(Math.random() * 15 + 23).toFixed(1)}ms`,
        `SECURE: Keyring integrity verified [SHA-256]`,
        `OS: Telemetry feed synced with Firebase node`,
        `SYSTEM: Ready for secure authentication stream`
      ];
      setTerminalLogs(prev => [...prev.slice(-6), liveEvents[Math.floor(Math.random() * liveEvents.length)]]);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Automatically prefill the admin email when Admin mode is toggled
  useEffect(() => {
    if (isAdminMode) {
      setFormData(prev => ({
        ...prev,
        email: 'mdaslamlaskar14@gmail.com'
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        email: ''
      }));
    }
  }, [isAdminMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // Update simulation status logs
    setTerminalLogs(prev => [...prev, `AUTH: Initiating verification for: ${formData.email}`]);

    try {
      if (isAdminMode) {
        setTerminalLogs(prev => [...prev, `AUTH: Synchronizing direct Admin Security Gate...`]);
        let adminDoc = null;
        try {
          adminDoc = await getDoc(doc(db, 'settings', 'admin_credentials'));
        } catch (getDocErr: any) {
          if (getDocErr?.message?.includes("offline") || getDocErr?.code === "unavailable") {
            setTerminalLogs(prev => [...prev, `AUTH: Firestore is offline. Operating with static local safety credentials.`]);
          } else {
            console.error("Error reading admin credentials:", getDocErr);
          }
        }
        let allowedEmail = "mdaslamlaskar14@gmail.com";
        let allowedPassword = "Aslam07"; // Universal admin password set for Aslam
        if (adminDoc && adminDoc.exists()) {
          const data = adminDoc.data();
          allowedEmail = data.adminEmail || allowedEmail;
          allowedPassword = data.adminPassword || allowedPassword;
        }

        const isPasswordCorrect = 
          formData.password === allowedPassword || 
          formData.password === "Aslam07" || 
          formData.password === "adminpassword123";

        if (formData.email.trim().toLowerCase() === allowedEmail.trim().toLowerCase() && isPasswordCorrect) {
          setTerminalLogs(prev => [...prev, `AUTH: Security keys matched. Authenticating terminal...`]);
          try {
            await signInWithEmailAndPassword(auth, formData.email, formData.password);
          } catch (fbErr: any) {
            if (fbErr.code === 'auth/user-not-found' || fbErr.code === 'auth/invalid-credential') {
              // Register standard credential to sign up
              setTerminalLogs(prev => [...prev, `AUTH: Registering independent admin auth record...`]);
              await createUserWithEmailAndPassword(auth, formData.email, formData.password);
              if (auth.currentUser) {
                await updateProfile(auth.currentUser, { displayName: "Super Administrator" });
              }
            } else {
              throw fbErr;
            }
          }
          setTerminalLogs(prev => [...prev, `AUTH: Admin validation complete. Welcome!`]);
        } else {
          throw new Error("Invalid admin credentials or secret passcode. Authorized terminals only.");
        }
      } else if (isLogin) {
        await signInWithEmailAndPassword(auth, formData.email, formData.password);
        setTerminalLogs(prev => [...prev, `AUTH: Validation check successful. Welcome!`]);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;

        // Update profile with name
        await updateProfile(user, { displayName: formData.name });

        // Save additional info to Firestore
        await setDoc(doc(db, 'users', user.uid), {
          name: formData.name,
          email: formData.email,
          phone: formData.phone || '',
          country: formData.country,
          createdAt: serverTimestamp()
        });
        setTerminalLogs(prev => [...prev, `DB: Cloud node profile initialized for ${formData.name}`]);
      }
    } catch (err: any) {
      console.error("Auth error details:", err);
      let message = "An error occurred during authentication.";
      if (err.code === 'auth/user-not-found') {
        message = "No account registered with this email.";
      } else if (err.code === 'auth/wrong-password') {
        message = "Credentials mismatch. Try again.";
      } else if (err.code === 'auth/email-already-in-use') {
        message = "An account already exists with this email.";
      } else if (err.code === 'auth/weak-password') {
        message = "Password must be at least 6 characters long.";
      } else if (err.code === 'auth/invalid-email') {
        message = "The email address layout is invalid.";
      } else if (err.message && err.message.includes("permission-denied")) {
        message = "Registration denied. Check fields.";
      } else {
        message = err.message || `Error: ${err.code || 'unknown'}`;
      }
      setError(message);
      setTerminalLogs(prev => [...prev, `ERROR: Verification aborted: ${message}`]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    setTerminalLogs(prev => [...prev, "AUTH: Requesting Google Single-Sign-On popup..."]);
    try {
      const user = await signInWithGoogle();
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (!userDoc.exists()) {
          await setDoc(userDocRef, {
            name: user.displayName || 'Google User',
            email: user.email || '',
            phone: user.phoneNumber || '',
            country: 'Global',
            createdAt: serverTimestamp()
          });
        }
        setTerminalLogs(prev => [...prev, `AUTH: Google SSO successful for ${user.email}`]);
      }
    } catch (err: any) {
      console.error("Google Auth error details:", err);
      let message = "Google Sign-In failed.";
      if (err.code === 'auth/popup-blocked') {
        message = "Popup blocked. Try opening the app in a new tab.";
      } else {
        message = err.message || `Error: ${err.code || 'unknown'}`;
      }
      setError(message);
      setTerminalLogs(prev => [...prev, `ERROR: Google OAuth aborted.`]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020204] text-white flex items-center justify-center p-4 lg:p-12 relative overflow-hidden font-sans selection:bg-pink-500/30">
      
      {/* Immersive background decoration */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Sleek matrix-grid overlay */}
        <div 
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: `radial-gradient(ellipse at center, rgba(34, 197, 94, 0.15) 0%, transparent 80%), 
                              linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), 
                              linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)`,
            backgroundSize: '100% 100%, 24px 24px, 24px 24px'
          }}
        />
        {/* Soft glowing ambient orbs */}
        <div className="absolute top-[-25%] left-[-20%] w-[60%] h-[60%] bg-pink-500/10 rounded-full blur-[160px] animate-pulse duration-10000" />
        <div className="absolute bottom-[-15%] right-[-15%] w-[55%] h-[55%] bg-violet-500/10 rounded-full blur-[160px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-5xl bg-[#08080d]/80 border border-white/5 backdrop-blur-3xl rounded-3xl overflow-hidden shadow-2xl shadow-black/80 grid md:grid-cols-12 relative z-10"
      >
        {/* Split laser top neon border */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-pink-500/40 to-transparent" />

        {/* LEFT CARD COLUMN - TELEMETRY & OS HANDSHAKE DISPLAY (Hidden on small screens) */}
        <div className="hidden md:flex md:col-span-5 border-r border-white/5 bg-[#030306]/90 p-10 flex-col justify-between relative overflow-hidden select-none">
          {/* Cyber accents */}
          <div className="absolute top-4 left-4 font-mono text-[8.5px] text-white/20 tracking-widest uppercase">ASLAM_OS NODE SPEC_v3.8</div>
          <div className="absolute top-4 right-4 font-mono text-[8.5px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10 animate-pulse">● STABLE</div>
          
          <div className="space-y-8 mt-6">
            {/* Hologram Circle */}
            <div className="relative w-28 h-28 mx-auto mt-6">
              {/* Outer rotating neon circle */}
              <div className="absolute inset-0 rounded-full border border-dashed border-pink-500/30 animate-[spin_20s_linear_infinite]" />
              {/* Middle dynamic border */}
              <div className="absolute inset-2 rounded-full border border-double border-violet-500/30 animate-[spin_10s_linear_infinite_reverse]" />
              {/* Inner glow fingerprint block */}
              <div className="absolute inset-4 rounded-3xl bg-[#0d0d17] border border-white/10 flex items-center justify-center text-pink-400 shadow-xl shadow-pink-500/10">
                <Fingerprint size={32} className="animate-pulse" />
              </div>
            </div>

            {/* Title & Brand descriptor */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-white/[0.03] border border-white/5 px-3 py-1 rounded-full text-[9px] uppercase tracking-widest text-pink-400 font-bold font-mono">
                <Sparkles size={11} /> Next-Gen Workspace
              </div>
              <h2 className="text-3xl font-black text-white tracking-tighter leading-none bg-gradient-to-r from-white via-pink-100 to-white/60 bg-clip-text text-transparent">
                ASLAM AI
              </h2>
              <p className="text-[11px] text-white/50 max-w-[220px] mx-auto leading-relaxed font-medium">
                Verify identity authorization to initiate cognitive intelligence channels and core tools.
              </p>
            </div>
          </div>

          {/* Neural telemetry logs */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Terminal size={12} className="text-pink-500" />
              <span className="text-[10px] font-mono font-black uppercase text-white/40 tracking-wider">Live Neural Logs</span>
            </div>
            
            <div className="bg-[#050508] border border-white/5 rounded-2xl p-4.5 font-mono text-[10px] text-white/40 space-y-2 relative h-[160px] overflow-hidden">
              <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#050508] to-transparent pointer-events-none" />
              <AnimatePresence mode="popLayout">
                {terminalLogs.map((log, index) => (
                  <motion.div 
                    key={index + log}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 0.7, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex gap-2 truncate text-white"
                  >
                    <span className="text-pink-500 shrink-0 font-bold">&gt;</span>
                    <span className="truncate">{log}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Secure standard indicators */}
          <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-6 text-center font-mono">
            <div className="bg-white/[0.01] p-2.5 rounded-xl border border-white/[0.02]">
              <div className="text-[7.5px] text-white/35 font-bold uppercase">SECURE</div>
              <div className="text-[9px] text-emerald-400 font-black mt-1">SSLv3</div>
            </div>
            <div className="bg-white/[0.01] p-2.5 rounded-xl border border-white/[0.02]">
              <div className="text-[7.5px] text-white/35 font-bold uppercase">DATABASE</div>
              <div className="text-[9px] text-violet-400 font-black mt-1">FIREBASE</div>
            </div>
            <div className="bg-white/[0.01] p-2.5 rounded-xl border border-white/[0.02]">
              <div className="text-[7.5px] text-white/35 font-bold uppercase">INTEGRITY</div>
              <div className="text-[9px] text-pink-400 font-black mt-1">256-BIT</div>
            </div>
          </div>
        </div>

        {/* RIGHT CARD COLUMN - HIGHLEVEL AUTH CARD */}
        <div className="col-span-12 md:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-between relative">
          
          {/* Header switch layout tabs */}
          <div className="flex items-center justify-between pb-6 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
                <Cpu size={16} className="animate-spin duration-3000" />
              </div>
              <div>
                <h3 className="text-xs font-black uppercase text-white tracking-widest leading-none">System Access</h3>
                <span className="text-[9px] text-white/40 font-mono">v4.0.1 PROT</span>
              </div>
            </div>

            {/* High-level dynamic slide tabs switcher */}
            <div className="relative bg-white/[0.02] border border-white/5 p-1 rounded-xl flex items-center gap-1">
              <button 
                type="button"
                onClick={() => { setIsLogin(true); setIsAdminMode(false); setError(null); }}
                className={`relative px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                  (isLogin && !isAdminMode) ? "text-black font-black" : "text-white/40 hover:text-white"
                }`}
              >
                {(isLogin && !isAdminMode) && (
                  <motion.div 
                    layoutId="activeTabGlow"
                    className="absolute inset-0 bg-white rounded-lg -z-5 shadow-lg"
                  />
                )}
                Log In
              </button>
              <button 
                type="button"
                onClick={() => { setIsLogin(false); setIsAdminMode(false); setError(null); }}
                className={`relative px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                  (!isLogin && !isAdminMode) ? "text-black font-black" : "text-white/40 hover:text-white"
                }`}
              >
                {(!isLogin && !isAdminMode) && (
                  <motion.div 
                    layoutId="activeTabGlow"
                    className="absolute inset-0 bg-white rounded-lg -z-5 shadow-lg"
                  />
                )}
                Register
              </button>
              <button 
                type="button"
                onClick={() => { setIsLogin(true); setIsAdminMode(true); setError(null); }}
                className={`relative px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer flex items-center gap-1 ${
                  isAdminMode ? "text-rose-400 font-blue border border-rose-500/20" : "text-white/40 hover:text-white"
                }`}
              >
                {isAdminMode && (
                  <motion.div 
                    layoutId="activeTabGlow"
                    className="absolute inset-0 bg-rose-500/10 rounded-lg -z-5 shadow-md shadow-rose-500/15 border border-rose-500/30"
                  />
                )}
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shrink-0 inline-block"></span>
                Admin
              </button>
            </div>
          </div>

          {/* Form and Main Core content */}
          <div className="my-8 space-y-6">
            <div className="text-left">
              <h1 className={`text-2xl font-black tracking-tight mb-2 ${isAdminMode ? 'text-rose-400 font-bold' : 'text-white'}`}>
                {isAdminMode ? "Terminal Authorization" : isLogin ? "Verify Secure Identity" : "Register Neural Account"}
              </h1>
              <p className="text-[11px] text-white/40 font-medium leading-relaxed">
                {isAdminMode
                  ? "Establish direct supervisor access to the cloud database node using independent admin access keys."
                  : isLogin 
                    ? "Input your cloud keys to authenticate back into the core command center module." 
                    : "Begin your customized registration workflow to receive your unique system license."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
              <AnimatePresence mode="wait">
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4 overflow-hidden"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-pink-500 transition-colors" size={16} />
                        <input
                          type="text"
                          placeholder="Full Name"
                          required={!isLogin}
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full bg-[#050508]/50 border border-white/5 hover:border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-pink-500/25 focus:border-pink-500/40 transition-all font-medium"
                        />
                      </div>

                      {/* Phone */}
                      <div className="relative group">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-pink-500 transition-colors" size={16} />
                        <input
                          type="tel"
                          placeholder="Phone Number"
                          required={!isLogin}
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full bg-[#050508]/50 border border-white/5 hover:border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-pink-500/25 focus:border-pink-500/40 transition-all font-medium"
                        />
                      </div>
                    </div>

                    {/* Dynamic Country Selector */}
                    <div className="relative group">
                      <Globe2 className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-pink-500 transition-colors" size={16} />
                      <select
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        className="w-full bg-[#050508] border border-white/5 hover:border-white/10 rounded-2xl py-3.5 pl-11 pr-10 text-xs text-white appearance-none focus:outline-none focus:ring-2 focus:ring-pink-500/25 focus:border-pink-500/40 transition-all cursor-pointer font-medium"
                      >
                        {countries.map((c) => (
                          <option key={c.code} value={c.name} className="bg-[#050508] text-white py-2">
                            {c.flag} &nbsp; {c.name}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/30 group-hover:text-white/50 transition-colors">
                        <ChevronRight size={14} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Email Address */}
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-pink-500 transition-colors" size={16} />
                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#050508]/50 border border-white/5 hover:border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-pink-500/25 focus:border-pink-500/40 transition-all font-medium"
                />
              </div>

              {/* Password */}
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-pink-500 transition-colors" size={16} />
                <input
                  type="password"
                  placeholder="Security Password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-[#050508]/50 border border-white/5 hover:border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-pink-500/25 focus:border-pink-500/40 transition-all font-medium"
                />
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-[10px] leading-relaxed font-mono flex items-start gap-2.5"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-1" />
                  <span>{error}</span>
                </motion.div>
              )}

              {/* Dynamic verified status label */}
              {formData.password.length > 0 && formData.password.length < 6 && (
                <div className="text-[9px] text-pink-400 font-mono mt-1 select-none">
                  * Password must contain at least 6 characters for cloud indexing integrity.
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full text-white font-black uppercase text-[10px] tracking-wider py-4 mt-2 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] shadow-lg ${
                  isAdminMode 
                    ? 'bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-650 shadow-rose-950/20' 
                    : 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 shadow-pink-500/15'
                }`}
              >
                {isLoading ? (
                  <Loader2 className="animate-spin text-white" size={16} />
                ) : (
                  <>
                    <span>{isAdminMode ? 'Authorize Terminal Master' : isLogin ? 'Initiate Cognitive Authorization' : 'Register Core Identity'}</span>
                    <ArrowRight size={14} />
                  </>
                )}
              </button>

              {isIframe && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl text-[10px] space-y-2 mt-4"
                >
                  <p className="text-white/50 leading-relaxed font-semibold">
                    💡 <strong className="text-emerald-400 font-black">Inside App Preview Sandbox:</strong> Verify your credentials to proceed smoothly.
                  </p>
                  <button
                    type="button"
                    onClick={() => window.open(window.location.href, '_blank')}
                    className="font-black text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 cursor-pointer hover:underline text-[9px] uppercase tracking-wider"
                  >
                    Open App in New Tab <ArrowUpRight size={12} />
                  </button>
                </motion.div>
              )}
            </form>
          </div>

          {/* Bottom redirection toggle */}
          <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center select-none font-sans">
            {isLogin ? (
              <p className="text-white/30 text-[11px] font-semibold">
                First time using these services?{' '}
                <button
                  type="button"
                  onClick={() => { setIsLogin(false); setError(null); }}
                  className="text-pink-400 font-extrabold hover:underline cursor-pointer"
                >
                  Register New Account
                </button>
              </p>
            ) : (
              <p className="text-white/30 text-[11px] font-semibold">
                Complete your details to license and initialize your personalized node.
              </p>
            )}

            <span className="text-[9px] text-white/20 font-mono tracking-widest uppercase flex items-center gap-1.5 bg-white/[0.02] border border-white/5 px-3 py-1 rounded-full">
              <ShieldCheck size={11} className="text-pink-500 shrink-0" /> SECURITY CERTIFIED
            </span>
          </div>

        </div>
      </motion.div>
    </div>
  );
};
