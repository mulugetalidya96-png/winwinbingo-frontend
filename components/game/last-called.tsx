"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/hooks/use-game-store";
import { Volume2, Sparkles } from "lucide-react";

// ✅ Enhanced colors with gradients and glow effects
const LETTER_COLORS: Record<string, string> = {
  B: "bg-gradient-to-br from-red-500/30 to-red-600/20 text-red-400 border-red-400/40 shadow-red-500/30",
  I: "bg-gradient-to-br from-blue-500/30 to-blue-600/20 text-blue-400 border-blue-400/40 shadow-blue-500/30",
  N: "bg-gradient-to-br from-yellow-500/30 to-yellow-600/20 text-yellow-400 border-yellow-400/40 shadow-yellow-500/30",
  G: "bg-gradient-to-br from-green-500/30 to-green-600/20 text-green-400 border-green-400/40 shadow-green-500/30",
  O: "bg-gradient-to-br from-purple-500/30 to-purple-600/20 text-purple-400 border-purple-400/40 shadow-purple-500/30",
};

// ✅ Glow intensities for active call
const LETTER_GLOWS: Record<string, string> = {
  B: "shadow-[0_0_30px_rgba(239,68,68,0.3)]",
  I: "shadow-[0_0_30px_rgba(59,130,246,0.3)]",
  N: "shadow-[0_0_30px_rgba(234,179,8,0.3)]",
  G: "shadow-[0_0_30px_rgba(34,197,94,0.3)]",
  O: "shadow-[0_0_30px_rgba(168,85,247,0.3)]",
};

export function LastCalled() {
  const { called, currentCall } = useGameStore();
  const lastThree = called.slice(-3);

  const getColor = (display: string) => {
    const letter = display[0];
    return (
      LETTER_COLORS[letter] || "bg-gray-500/20 text-gray-400 border-gray-500/30"
    );
  };

  const getGlow = (display: string) => {
    const letter = display[0];
    return LETTER_GLOWS[letter] || "";
  };

  return (
    <div className="px-1 py-1">
      {/* ✅ Enhanced header with animated underline */}
      <div className="relative mb-2 sm:mb-2.5">
        <div
          className="
            text-[9px] sm:text-[10px]
            text-gray-400
            text-center
            tracking-[0.25em]
            uppercase
            font-semibold
          "
        >
          Last Called
        </div>
        <motion.div
          animate={{
            width: ["0%", "60%", "0%"],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-gradient-to-r from-transparent via-purple-400/30 to-transparent"
        />
      </div>

      <div className="flex items-center justify-center gap-2 sm:gap-3">
        <AnimatePresence mode="popLayout">
          {lastThree.map((display, i) => {
            const isCurrent = display === currentCall;
            const glowClass = isCurrent ? getGlow(display) : "";

            return (
              <motion.div
                key={`${display}-${i}`}
                layout
                initial={{ scale: 0, rotate: -30, opacity: 0 }}
                animate={{
                  scale: 1,
                  rotate: 0,
                  opacity: 1,
                  y: isCurrent ? [0, -4, 0] : 0,
                }}
                exit={{ scale: 0, rotate: 30, opacity: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                  y: { duration: 0.6, repeat: Infinity },
                }}
                className={`
                  relative
                  w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14
                  rounded-full
                  flex
                  items-center
                  justify-center
                  text-[13px] sm:text-[15px] md:text-[18px]
                  font-black
                  border-2
                  shadow-lg
                  ${getColor(display)}
                  ${isCurrent ? `scale-110 ring-2 ring-white/30 ${glowClass}` : ""}
                  transition-all duration-300
                `}
              >
                {display}

                {/* ✅ Current call indicator with pulse ring */}
                {isCurrent && (
                  <>
                    <motion.div
                      animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.5, 0, 0.5],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-0 rounded-full border-2 border-white/20"
                    />
                    <motion.div
                      initial={{ scale: 1.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -top-1 -right-1"
                    >
                      <div className="w-2.5 h-2.5 bg-green-400 rounded-full shadow-[0_0_15px_rgba(74,222,128,0.6)] animate-pulse" />
                    </motion.div>

                    {/* ✅ Sparkle effect for current call */}
                    <div className="absolute -top-2 -right-2">
                      <Sparkles
                        size={10}
                        className="text-yellow-400 animate-pulse"
                      />
                    </div>
                  </>
                )}

                {/* ✅ Position indicator (1st, 2nd, 3rd) */}
                {!isCurrent && lastThree.length > 1 && (
                  <div className="absolute -bottom-1 -right-1 text-[6px] font-bold text-gray-500 bg-[#0a0a0f]/80 px-1 rounded-full">
                    {i === 0 ? "3rd" : i === 1 ? "2nd" : "1st"}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* ✅ Empty slots with better styling */}
        {Array.from({
          length: Math.max(0, 3 - lastThree.length),
        }).map((_, i) => (
          <motion.div
            key={`empty-${i}`}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="
              w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14
              rounded-full
              border-2
              border-dashed
              border-gray-700/30
              flex
              items-center
              justify-center
              text-gray-600/50
              text-xs
              font-medium
              bg-[#1a1b2e]/30
            "
          >
            ?
          </motion.div>
        ))}
      </div>

      {/* ✅ Call counter */}
      {called.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1.5 sm:mt-2 text-center"
        >
          <span className="text-[8px] sm:text-[9px] text-gray-500">
            Total Called:{" "}
            <span className="text-purple-400 font-bold">{called.length}</span>
            <span className="text-gray-600"> / 75</span>
          </span>
        </motion.div>
      )}
    </div>
  );
}
