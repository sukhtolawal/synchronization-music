"use client";
import { MAX_NTP_MEASUREMENTS, useGlobalStore } from "@/store/global";
import { Crown, Hash, Clock, Zap, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Brand } from "@/components/Brand";
import { SyncProgress } from "../ui/SyncProgress";

interface TopBarProps {
  roomId: string;
}

export const TopBar = ({ roomId }: TopBarProps) => {
  const isLoadingAudio = useGlobalStore((state) => state.isInitingSystem);
  const isSynced = useGlobalStore((state) => state.isSynced);
  const roundTripEstimate = useGlobalStore((state) => state.roundTripEstimate);
  const clockOffset = useGlobalStore((state) => state.offsetEstimate);
  const ntpMeasurements = useGlobalStore((state) => state.ntpMeasurements);

  // Get current user from global store to check admin status
  const currentUser = useGlobalStore((state) => state.currentUser);
  const isAdmin = currentUser?.isAdmin || false;

  // Calculate sync quality
  const syncProgress = ntpMeasurements.length / MAX_NTP_MEASUREMENTS;
  const getSyncQuality = () => {
    if (syncProgress >= 0.8) return { text: "Perfect", color: "text-green-400", bg: "bg-green-500/20" };
    if (syncProgress >= 0.5) return { text: "Good", color: "text-yellow-400", bg: "bg-yellow-500/20" };
    return { text: "Calibrating", color: "text-blue-400", bg: "bg-blue-500/20" };
  };

  const syncQuality = getSyncQuality();

  // Show minimal nav bar when synced and not loading
  if (!isLoadingAudio && isSynced) {
    return (
      <div className="min-h-[3rem] bg-black/80 backdrop-blur-md z-50 flex items-center justify-between px-4 py-2 border-b border-zinc-800">
        <div className="flex items-center space-x-4 text-xs text-neutral-400">
          {isAdmin && (
            <motion.div 
              className="flex items-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Crown className="h-3 w-3 text-green-500" fill="currentColor" />
            </motion.div>
          )}
          <Brand />

          {/* Enhanced NTP Measurements Indicator */}
          <motion.div 
            className="items-center hidden md:flex bg-neutral-800/50 rounded-full px-3 py-1.5 border border-neutral-700/50"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div className="relative mr-2">
              <motion.svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                className="text-neutral-600"
              >
                <circle
                  cx="8"
                  cy="8"
                  r="6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-neutral-600"
                />
                <motion.circle
                  cx="8"
                  cy="8"
                  r="6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="text-green-500"
                  strokeDasharray={`${syncProgress * 37.7} 37.7`}
                  strokeLinecap="round"
                  transform="rotate(-90 8 8)"
                  initial={{ strokeDasharray: "0 37.7" }}
                  animate={{
                    strokeDasharray: `${syncProgress * 37.7} 37.7`,
                  }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
              </motion.svg>
              {syncProgress >= 1 && (
                <motion.div
                  className="absolute inset-0 flex items-center justify-center"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                >
                  <Star className="h-2 w-2 text-green-400" fill="currentColor" />
                </motion.div>
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-medium text-white">
                {ntpMeasurements.length}/{MAX_NTP_MEASUREMENTS}
              </span>
              <span className={`text-xs ${syncQuality.color}`}>
                {syncQuality.text}
              </span>
            </div>
          </motion.div>

          <div className="flex items-center">
            <Hash size={12} className="mr-1" />
            <span className="flex items-center">{roomId}</span>
          </div>
          
          {/* Hide separator on small screens */}
          <div className="hidden md:block">|</div>
          
          {/* Enhanced Offset/RTT display */}
          <div className="hidden md:flex items-center space-x-3">
            <motion.div 
              className="flex items-center space-x-1 bg-neutral-800/50 rounded-full px-2 py-1 border border-neutral-700/50"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <Clock className="h-3 w-3 text-blue-400" />
              <span className="text-xs">
                <span className="text-neutral-500">Offset:</span>{" "}
                <span className={`font-mono ${Math.abs(clockOffset) < 10 ? 'text-green-400' : Math.abs(clockOffset) < 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {clockOffset.toFixed(1)}ms
                </span>
              </span>
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-1 bg-neutral-800/50 rounded-full px-2 py-1 border border-neutral-700/50"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <Zap className="h-3 w-3 text-purple-400" />
              <span className="text-xs">
                <span className="text-neutral-500">RTT:</span>{" "}
                <span className={`font-mono ${roundTripEstimate < 50 ? 'text-green-400' : roundTripEstimate < 100 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {roundTripEstimate.toFixed(1)}ms
                </span>
              </span>
            </motion.div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2.5" />
      </div>
    );
  }

  // Use the existing SyncProgress component for loading/syncing states
  return (
    <AnimatePresence>
      {isLoadingAudio && (
        <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
          <SyncProgress />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
