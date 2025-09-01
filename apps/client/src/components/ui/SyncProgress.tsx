"use client";
import { MAX_NTP_MEASUREMENTS, useGlobalStore } from "@/store/global";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Music, Wifi, Star, Sparkles, Clock } from "lucide-react";

interface SyncProgressProps {
  // Loading state flags
  isLoading?: boolean; // Initial loading phase (room/socket/audio)
  loadingMessage?: string; // Message for initial loading phase

  // Sync state
  isSyncComplete?: boolean; // Whether sync is complete
}

const OuterModal = ({ children }: { children: React.ReactNode }) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 flex flex-col items-center justify-center z-50 bg-neutral-950/95 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Animated background particles */}
      {isClient && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-primary/30 rounded-full"
              initial={{
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
                opacity: 0,
              }}
              animate={{
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      )}
      
      <div className="w-full max-w-md px-1 relative z-10">{children}</div>
    </motion.div>
  );
};

// Engaging sync messages
const getSyncMessage = (progress: number, phase: 'loading' | 'syncing' | 'complete') => {
  if (phase === 'loading') {
    const messages = [
      "🎵 Harmonizing with the universe...",
      "⚡ Charging up the sync matrix...",
      "✨ Preparing cosmic alignment...",
      "🌟 Initializing beat synchronization...",
      "🎧 Setting up audio dimensions...",
    ];
    return messages[Math.floor(progress * messages.length) % messages.length];
  }
  
  if (phase === 'syncing') {
    const messages = [
      "🎵 Syncing to the beat...",
      "⚡ Aligning cosmic frequencies...",
      "✨ Harmonizing time streams...",
      "🌟 Calibrating audio dimensions...",
      "🎧 Synchronizing heartbeats...",
      "💫 Merging musical timelines...",
      "🎼 Orchestrating perfect sync...",
      "🌈 Bridging time and space...",
    ];
    return messages[Math.floor(progress * messages.length) % messages.length];
  }
  
  return "🎉 Perfect synchronization achieved!";
};

export const SyncProgress = ({
  isLoading = false,
  loadingMessage = "Loading...",
}: SyncProgressProps) => {
  // Internal state for tracking progress animation
  const syncProgress = useGlobalStore(
    (state) => state.ntpMeasurements.length / MAX_NTP_MEASUREMENTS
  );
  const isSyncComplete = useGlobalStore((state) => state.isSynced);
  const setIsInitingSystem = useGlobalStore(
    (state) => state.setIsInitingSystem
  );
  const hasUserStartedSystem = useGlobalStore(
    (state) => state.hasUserStartedSystem
  );
  const [animatedProgress, setAnimatedProgress] = useState(0);

  // Message state based on current progress phase
  const [message, setMessage] = useState("Loading...");

  // Effect to handle initial loading animation (0-20%)
  useEffect(() => {
    // In loading phase, animate progress from 0 to 20%
    if (isLoading) {
      const phase = 'loading';
      setMessage(getSyncMessage(0, phase));

      const initialLoadInterval = setInterval(() => {
        setAnimatedProgress((prev) => {
          const nextProgress = prev + 0.005;
          const cappedProgress = nextProgress >= 0.1 ? 0.1 : nextProgress;
          setMessage(getSyncMessage(cappedProgress, phase));
          return cappedProgress;
        });
      }, 40);

      return () => clearInterval(initialLoadInterval);
    }

    // In syncing phase, scale progress from 20% to 100%
    const phase = isSyncComplete ? 'complete' : 'syncing';
    
    // If sync is complete, set to 100%
    if (isSyncComplete) {
      setAnimatedProgress(1);
      setMessage(getSyncMessage(1, 'complete'));
    } else {
      // Otherwise, scale the syncProgress to 20%-100% range
      const newProgress = 0.1 + syncProgress * 0.9;
      setAnimatedProgress(newProgress);
      setMessage(getSyncMessage(newProgress, phase));
    }
  }, [isLoading, syncProgress, isSyncComplete, loadingMessage]);

  // Normalize progress to ensure it's between 0 and 1
  const normalizedProgress = Math.min(Math.max(animatedProgress, 0), 1);

  const reconnectionInfo = useGlobalStore((state) => state.reconnectionInfo);

  // Check if max reconnection attempts have been reached
  const hasReconnectionFailed =
    reconnectionInfo.isReconnecting &&
    reconnectionInfo.currentAttempt >= reconnectionInfo.maxAttempts;

  // If reconnection failed after max attempts
  if (hasReconnectionFailed) {
    return (
      <OuterModal>
        <motion.div
          className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-red-900/20 to-red-800/10 rounded-2xl border border-red-500/20 shadow-2xl backdrop-blur-sm"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <motion.div
            className="size-16 flex items-center justify-center mb-4"
            initial={{ scale: 0.9, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="relative">
              <Wifi className="h-8 w-8 text-red-400" />
              <motion.div
                className="absolute inset-0 bg-red-500/20 rounded-full"
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </motion.div>

          <motion.h2
            className="text-lg font-semibold tracking-tight mb-2 text-white"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            Connection Lost
          </motion.h2>

          <motion.p
            className="text-red-300 mb-6 text-center text-sm leading-relaxed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            Unable to establish connection after {reconnectionInfo.maxAttempts} attempts.
            <br />
            <span className="text-red-400/80">Please check your internet connection.</span>
          </motion.p>

          <motion.a
            href="/"
            className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-full font-medium text-sm tracking-wide cursor-pointer w-full hover:shadow-lg hover:shadow-red-500/25 transition-all duration-300 text-center hover:scale-105"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            Return Home
          </motion.a>
        </motion.div>
      </OuterModal>
    );
  }

  // If reconnecting, show that instead of sync progress
  if (reconnectionInfo.isReconnecting) {
    return (
      <OuterModal>
        <motion.div
          className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-blue-900/20 to-purple-800/10 rounded-2xl border border-blue-500/20 shadow-2xl backdrop-blur-sm"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <motion.div
            className="size-16 flex items-center justify-center mb-4"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="relative">
              <Wifi className="h-8 w-8 text-blue-400" />
              <motion.div
                className="absolute inset-0 bg-blue-500/20 rounded-full"
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </motion.div>

          <motion.h2
            className="text-lg font-semibold tracking-tight mb-2 text-white"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            Reconnecting...
          </motion.h2>

          <motion.p
            className="text-blue-300 mb-4 text-center text-sm"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            Attempt {reconnectionInfo.currentAttempt} of {reconnectionInfo.maxAttempts}
          </motion.p>

          {/* Animated dots */}
          <div className="flex space-x-2 mb-6">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 bg-blue-400 rounded-full"
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>

          <motion.p
            className="text-blue-400/80 text-center text-xs leading-relaxed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            You might have a spotty connection or a new deployment is in progress.
            <br />
            Please check your network and try again.
          </motion.p>
        </motion.div>
      </OuterModal>
    );
  }

  if (isSyncComplete) {
    // If user has already started the system (reconnection), auto-dismiss
    if (hasUserStartedSystem) {
      return null;
    }

    return (
      <OuterModal>
        <motion.div
          className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-green-900/20 to-emerald-800/10 rounded-2xl border border-green-500/20 shadow-2xl backdrop-blur-sm"
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {/* Success animation */}
          <motion.div
            className="size-20 flex items-center justify-center mb-6"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="relative">
              <motion.div
                className="absolute inset-0 bg-green-500/20 rounded-full"
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <motion.div
                className="absolute inset-0 bg-green-500/10 rounded-full"
                animate={{ scale: [1, 2, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
              />
              <Star className="h-10 w-10 text-green-400" />
            </div>
          </motion.div>

          <motion.h2
            className="text-xl font-bold tracking-tight mb-3 text-white"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            🎉 Perfect Sync Achieved!
          </motion.h2>

          <motion.p
            className="text-green-300 mb-6 text-center text-sm leading-relaxed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            Your device is now perfectly synchronized with this room.
            <br />
            <span className="text-green-400/80">Ready to experience synchronized music!</span>
          </motion.p>

          <motion.button
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full font-semibold text-sm tracking-wide cursor-pointer w-full hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 hover:scale-105"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.3, delay: 0.4 }}
            onClick={() => setIsInitingSystem(false)}
          >
            🎵 Start Musical Journey
          </motion.button>

          <motion.p
            className="text-green-400/60 mt-6 text-center text-xs"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
          >
            Use native device speakers for the best experience
          </motion.p>
        </motion.div>
      </OuterModal>
    );
  }

  return (
    <OuterModal>
      <motion.div
        className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-purple-900/20 to-blue-800/10 rounded-2xl border border-purple-500/20 shadow-2xl backdrop-blur-sm"
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {/* Enhanced progress circle with multiple layers */}
        <div className="w-20 h-20 mb-6 relative">
          {/* Outer glow ring */}
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500/20 to-blue-500/20"
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.5, 0.8, 0.5]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          
          {/* Main progress circle */}
          <svg className="w-full h-full relative z-10" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-neutral-800/50"
            />

            {/* Progress circle with gradient */}
            <defs>
              <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="50%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            
            <motion.circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="url(#progressGradient)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 40}
              initial={{
                pathLength: 0,
                strokeDashoffset: 2 * Math.PI * 40,
              }}
              animate={{
                pathLength: normalizedProgress,
                strokeDashoffset: 2 * Math.PI * 40 * (1 - normalizedProgress),
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{
                transformOrigin: "center",
                transform: "rotate(-90deg)",
              }}
            />
          </svg>
          
          {/* Center icon */}
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <motion.div
              className="text-white"
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {isLoading ? (
                <Clock className="h-6 w-6" />
              ) : (
                <Music className="h-6 w-6" />
              )}
            </motion.div>
          </div>
          
          {/* Percentage display */}
          <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
            <motion.div
              className="text-sm font-bold text-white bg-gradient-to-r from-purple-500 to-blue-500 px-3 py-1 rounded-full"
              key={Math.round(normalizedProgress * 100)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {`${Math.round(normalizedProgress * 100)}%`}
            </motion.div>
          </div>
        </div>

        <motion.h2
          className="text-xl font-bold tracking-tight mb-3 text-white text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            sukh ❤️ simer
          </span>
          <br />
          <span className="text-lg">calibrating</span>
        </motion.h2>

        <motion.p
          className="text-purple-300 mb-6 text-center text-sm leading-relaxed min-h-[3rem] flex items-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          {message}
        </motion.p>

        {/* Enhanced progress bar */}
        <div className="w-full h-2 bg-neutral-800/50 rounded-full overflow-hidden mb-4">
          <motion.div
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full relative"
            initial={{ width: "0%" }}
            animate={{ width: `${normalizedProgress * 100}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
        </div>

        {/* Sync quality indicator */}
        <motion.div
          className="flex items-center gap-2 text-xs text-purple-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Sparkles className="h-3 w-3" />
          <span>Sync Quality: {normalizedProgress > 0.8 ? 'Excellent' : normalizedProgress > 0.5 ? 'Good' : 'Calibrating'}</span>
        </motion.div>
      </motion.div>
    </OuterModal>
  );
};
