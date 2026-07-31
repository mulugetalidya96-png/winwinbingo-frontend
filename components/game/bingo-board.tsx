"use client";

import { motion } from "framer-motion";
import { useGameStore } from "@/hooks/use-game-store";

const LETTERS = ["B", "I", "N", "G", "O"] as const;

// ✅ Enhanced colors with gradients
const LETTER_COLORS: Record<string, string> = {
  B: "bg-gradient-to-br from-red-500 to-red-600",
  I: "bg-gradient-to-br from-blue-500 to-blue-600",
  N: "bg-gradient-to-br from-yellow-400 to-yellow-500 text-black",
  G: "bg-gradient-to-br from-green-500 to-green-600",
  O: "bg-gradient-to-br from-purple-500 to-purple-600",
};

// ✅ Glow colors for active state
const LETTER_GLOWS: Record<string, string> = {
  B: "shadow-red-500/30",
  I: "shadow-blue-500/30",
  N: "shadow-yellow-400/30",
  G: "shadow-green-500/30",
  O: "shadow-purple-500/30",
};

function getLetter(num: number) {
  if (num <= 15) return "B";
  if (num <= 30) return "I";
  if (num <= 45) return "N";
  if (num <= 60) return "G";
  return "O";
}

export function BingoBoard() {
  const { called } = useGameStore();

  const calledSet = new Set(called);

  const isCalled = (num: number) => calledSet.has(`${getLetter(num)}${num}`);

  return (
    <div className="w-full">
      <div
        className="
          bg-gradient-to-br from-[#0f0f1a] to-[#151725]
          rounded-2xl
          p-2 sm:p-3
          border
          border-white/5
          shadow-[0_0_40px_rgba(0,0,0,0.4)]
          relative
          overflow-hidden
        "
      >
        {/* ✅ Subtle background glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-transparent pointer-events-none" />

        {/* Letters */}
        <div
          className="
            grid
            grid-cols-5
            gap-[3px]
            mb-2 sm:mb-3
          "
        >
          {LETTERS.map((letter) => (
            <motion.div
              key={letter}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              className={`
                ${LETTER_COLORS[letter]}
                w-7 h-7 sm:w-8 sm:h-8
                rounded-full
                flex
                items-center
                justify-center
                text-[11px] sm:text-[13px]
                font-black
                mx-auto
                shadow-lg
                shadow-black/30
                border border-white/10
                transition-all
                duration-300
                hover:shadow-xl
              `}
            >
              {letter}
            </motion.div>
          ))}
        </div>

        {/* Board */}
        <div
          className="
            grid
            grid-cols-5
            gap-[2px] sm:gap-[3px]
          "
        >
          {Array.from({ length: 15 }, (_, row) =>
            LETTERS.map((_, col) => {
              const num = col * 15 + row + 1;
              const letter = getLetter(num);
              const active = isCalled(num);

              return (
                <motion.div
                  key={num}
                  initial={active ? { scale: 0.8, opacity: 0 } : {}}
                  animate={
                    active
                      ? {
                          scale: [0.8, 1.15, 1],
                          opacity: [0, 1, 1],
                        }
                      : {}
                  }
                  transition={{
                    duration: 0.4,
                    ease: "easeOut",
                  }}
                  className={`
                    aspect-square
                    flex
                    items-center
                    justify-center
                    rounded-[4px] sm:rounded-[6px]
                    text-[13px] sm:text-[16px] md:text-[18px]
                    font-bold
                    transition-all
                    duration-300
                    relative
                    ${active ? "scale-105" : ""}
                  `}
                >
                  {active ? (
                    <div
                      className={`
                        absolute inset-0 rounded-[4px] sm:rounded-[6px]
                        ${LETTER_COLORS[letter]}
                        shadow-lg ${LETTER_GLOWS[letter]}
                        border border-white/20
                        transition-all
                        duration-300
                      `}
                    />
                  ) : (
                    <div
                      className={`
                        absolute inset-0 rounded-[4px] sm:rounded-[6px]
                        bg-[#1a1b2e]
                        border border-white/5
                        transition-all
                        duration-300
                        group-hover:bg-[#22233a]
                      `}
                    />
                  )}

                  <span
                    className={`
                      relative z-10
                      transition-all duration-300
                      ${
                        active
                          ? `text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]`
                          : `text-gray-500 group-hover:text-gray-300`
                      }
                    `}
                  >
                    {num}
                  </span>

                  {/* ✅ Small indicator dot for called numbers */}
                  {active && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-yellow-400 shadow-lg shadow-yellow-400/50 z-20"
                    />
                  )}
                </motion.div>
              );
            }),
          )}
        </div>

        {/* ✅ Called count with progress bar */}
        <div className="mt-2 sm:mt-3 space-y-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[10px] sm:text-xs text-gray-500 font-medium">
              Called Numbers
            </span>
            <span className="text-[10px] sm:text-xs font-bold">
              <span className="text-yellow-400">{called.length}</span>
              <span className="text-gray-500"> / 75</span>
            </span>
          </div>

          {/* ✅ Progress bar */}
          <div className="w-full h-1 bg-[#1a1b2e] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(called.length / 75) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-purple-500 via-yellow-400 to-purple-500 rounded-full shadow-[0_0_20px_rgba(124,58,237,0.3)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
