"use client";
import { motion, AnimatePresence } from "motion/react";
import { Star, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

interface SyncCelebrationProps {
  isVisible: boolean;
  onComplete?: () => void;
}

const ConfettiPiece = ({ delay = 0 }: { delay?: number }) => {
  const colors = ["#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4", "#feca57", "#ff9ff3"];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  return (
    <motion.div
      className="absolute w-2 h-2 rounded-full"
      style={{ backgroundColor: color }}
      initial={{
        x: Math.random() * window.innerWidth,
        y: -10,
        rotate: 0,
        scale: 0,
      }}
      animate={{
        y: window.innerHeight + 10,
        rotate: 360,
        scale: [0, 1, 0],
      }}
      transition={{
        duration: 3 + Math.random() * 2,
        delay,
        ease: "easeOut",
      }}
    />
  );
};

const Sparkle = ({ delay = 0 }: { delay?: number }) => {
  return (
    <motion.div
      className="absolute"
      initial={{
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        scale: 0,
        opacity: 0,
      }}
      animate={{
        scale: [0, 1, 0],
        opacity: [0, 1, 0],
      }}
      transition={{
        duration: 1.5,
        delay,
        ease: "easeInOut",
      }}
    >
      <Sparkles className="h-4 w-4 text-yellow-400" />
    </motion.div>
  );
};

export const SyncCelebration = ({ isVisible, onComplete }: SyncCelebrationProps) => {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShowConfetti(true);
      const timer = setTimeout(() => {
        setShowConfetti(false);
        onComplete?.();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Confetti */}
          {showConfetti && (
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(50)].map((_, i) => (
                <ConfettiPiece key={i} delay={Math.random() * 2} />
              ))}
            </div>
          )}

          {/* Sparkles */}
          {showConfetti && (
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(20)].map((_, i) => (
                <Sparkle key={i} delay={Math.random() * 3} />
              ))}
            </div>
          )}

          {/* Center celebration message */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <motion.div
              className="bg-gradient-to-br from-green-900/90 to-emerald-800/90 backdrop-blur-xl rounded-3xl p-8 border border-green-500/30 shadow-2xl text-center"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {/* Animated icon */}
              <motion.div
                className="flex justify-center mb-4"
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="relative">
                  <motion.div
                    className="absolute inset-0 bg-green-500/30 rounded-full"
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.5, 0, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                    }}
                  />
                  <motion.div
                    className="absolute inset-0 bg-green-500/20 rounded-full"
                    animate={{
                      scale: [1, 2, 1],
                      opacity: [0.3, 0, 0.3],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: 0.5,
                    }}
                  />
                  <Star className="h-12 w-12 text-green-400" fill="currentColor" />
                </div>
              </motion.div>

              {/* Celebration text */}
              <motion.h2
                className="text-2xl font-bold text-white mb-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                🎉 Perfect Sync!
              </motion.h2>

              <motion.p
                className="text-green-200 text-sm mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                Your device is now perfectly synchronized
                <br />
                with the musical universe! 🎵✨
              </motion.p>

              {/* Animated emojis */}
              <motion.div
                className="flex justify-center gap-2 text-2xl"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                {["🎵", "🎧", "🎼", "🎤", "🎹"].map((emoji, i) => (
                  <motion.span
                    key={i}
                    animate={{
                      y: [0, -10, 0],
                      rotate: [0, 10, -10, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  >
                    {emoji}
                  </motion.span>
                ))}
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Background glow effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}; 