import { cn } from "@/lib/utils";
import { formatTimeMicro } from "@/utils/time";
import { motion } from "motion/react";
import { Music, Clock, Zap, Star, Sparkles } from "lucide-react";

interface TimingDisplayProps {
  currentTime: number; // in milliseconds
  isPlaying: boolean;
  totalNudge: number; // in milliseconds
  clockOffset: number | null; // in milliseconds
}

export const TimingDisplay: React.FC<TimingDisplayProps> = ({
  currentTime,
  isPlaying,
  totalNudge,
  clockOffset,
}) => {
  // Calculate colors based on offset values
  const getOffsetColor = (offset: number) => {
    if (Math.abs(offset) < 1) return "bg-green-500"; // Very close - green
    if (offset > 0) return "bg-red-500"; // Ahead - red
    return "bg-blue-500"; // Behind - blue
  };

  // Get color based on 2-second cycle
  const getTimeCycleColor = (timeMs: number) => {
    const cyclePosition = Math.floor((timeMs % 6000) / 2000);

    switch (cyclePosition) {
      case 0:
        return "bg-gradient-to-br from-red-500 to-red-600"; // 0-2 seconds: Red
      case 1:
        return "bg-gradient-to-br from-green-500 to-green-600"; // 2-4 seconds: Green
      case 2:
        return "bg-gradient-to-br from-blue-500 to-blue-600"; // 4-6 seconds: Blue
      default:
        return "bg-gradient-to-br from-gray-500 to-gray-600";
    }
  };

  // Get text color based on 2-second cycle
  const getTimeCycleTextColor = (timeMs: number) => {
    const cyclePosition = Math.floor((timeMs % 6000) / 2000);

    switch (cyclePosition) {
      case 0:
        return "text-red-400"; // 0-2 seconds: Red
      case 1:
        return "text-green-400"; // 2-4 seconds: Green
      case 2:
        return "text-blue-400"; // 4-6 seconds: Blue
      default:
        return "text-gray-400";
    }
  };

  // Calculate which 2-second block we're in
  const currentCycleSeconds = Math.floor((currentTime % 6000) / 1000);
  const currentColorName = [
    "Red", // 0s
    "Red", // 1s
    "Green", // 2s
    "Green", // 3s
    "Blue", // 4s
    "Blue", // 5s
  ][currentCycleSeconds];

  return (
    <motion.div 
      className="p-6 bg-gradient-to-br from-neutral-900/50 to-neutral-800/30 rounded-2xl border border-neutral-700/50 backdrop-blur-sm shadow-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <motion.h3 
        className="font-bold mb-4 text-lg text-white flex items-center gap-2"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Clock className="h-5 w-5 text-blue-400" />
        Precise Timing Display
      </motion.h3>

      {/* Color cycle indicator */}
      <motion.div 
        className="mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <div className="flex justify-between mb-2">
          <span className="text-neutral-300 text-sm">Color Cycle (6s):</span>
          <span className={`font-bold text-sm ${getTimeCycleTextColor(currentTime)}`}>
            {currentColorName} ({currentCycleSeconds % 2}s)
          </span>
        </div>

        {/* Large color block for easy visual comparison between clients */}
        <div className="mt-3 flex justify-center">
          <motion.div
            className={cn(
              "w-28 h-28 rounded-xl border-4 border-neutral-600 shadow-lg relative overflow-hidden",
              getTimeCycleColor(currentTime)
            )}
            animate={{ 
              scale: [1, 1.05, 1],
              boxShadow: [
                "0 10px 25px rgba(0,0,0,0.2)",
                "0 15px 35px rgba(0,0,0,0.3)",
                "0 10px 25px rgba(0,0,0,0.2)"
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            
            <div className="w-full h-full flex items-center justify-center text-white font-bold text-3xl relative z-10">
              {currentCycleSeconds % 2}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Current playback time with microsecond precision */}
      <motion.div 
        className="mb-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <div className="flex justify-between mb-2">
          <span className="text-neutral-300 text-sm flex items-center gap-1">
            <Music className="h-3 w-3" />
            Playback Time:
          </span>
          <span
            className={cn(
              "font-mono text-sm font-semibold",
              isPlaying ? "text-green-400" : "text-neutral-400"
            )}
          >
            {formatTimeMicro(currentTime)}
          </span>
        </div>
        <div className="w-full bg-neutral-800 rounded-full h-3 overflow-hidden">
          <motion.div
            className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full relative"
            style={{ width: `${(currentTime % 2000) / 20}%` }} // 2-second loop for visualization
            animate={{ 
              boxShadow: isPlaying ? "0 0 10px rgba(34, 197, 94, 0.5)" : "none"
            }}
            transition={{ duration: 0.3 }}
          >
            {/* Shimmer effect for playing state */}
            {isPlaying && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Nudge amount visualization */}
      <motion.div 
        className="mb-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
      >
        <div className="flex justify-between mb-2">
          <span className="text-neutral-300 text-sm flex items-center gap-1">
            <Zap className="h-3 w-3" />
            Total Nudge:
          </span>
          <span className="font-mono text-sm font-semibold text-purple-400">
            {totalNudge.toFixed(2)}ms
          </span>
        </div>
        <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
          <motion.div
            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
            style={{ width: `${Math.min(Math.abs(totalNudge) / 10, 100)}%` }}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(Math.abs(totalNudge) / 10, 100)}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </motion.div>

      {/* Clock offset visualization */}
      {clockOffset !== null && (
        <motion.div 
          className="mb-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
        >
          <div className="flex justify-between mb-2">
            <span className="text-neutral-300 text-sm flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Clock Offset:
            </span>
            <span className={cn(
              "font-mono text-sm font-semibold",
              Math.abs(clockOffset) < 1 ? "text-green-400" : 
              Math.abs(clockOffset) < 10 ? "text-yellow-400" : "text-red-400"
            )}>
              {clockOffset.toFixed(2)}ms
            </span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
            <motion.div
              className={cn(
                "h-2 rounded-full",
                getOffsetColor(clockOffset)
              )}
              style={{ 
                width: `${Math.min(Math.abs(clockOffset) / 2, 100)}%`,
                marginLeft: clockOffset > 0 ? "auto" : "0",
                marginRight: clockOffset < 0 ? "auto" : "0"
              }}
              initial={{ width: 0 }}
              animate={{ 
                width: `${Math.min(Math.abs(clockOffset) / 2, 100)}%`,
                marginLeft: clockOffset > 0 ? "auto" : "0",
                marginRight: clockOffset < 0 ? "auto" : "0"
              }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </motion.div>
      )}

      {/* Sync status indicator */}
      <motion.div 
        className="flex items-center justify-center gap-2 p-3 bg-neutral-800/50 rounded-xl border border-neutral-700/50"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.6 }}
      >
        <Sparkles className="h-4 w-4 text-purple-400" />
        <span className="text-sm text-neutral-300">
          {isPlaying ? "🎵 Playing in sync" : "⏸️ Paused"}
        </span>
        {Math.abs(clockOffset || 0) < 1 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.8 }}
          >
            <Star className="h-4 w-4 text-green-400" fill="currentColor" />
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};
