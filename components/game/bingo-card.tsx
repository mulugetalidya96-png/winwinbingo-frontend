"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { GameCard } from "@/types/game";
import { useGameStore } from "@/hooks/use-game-store";

const LETTERS = ["B", "I", "N", "G", "O"] as const;

// ✅ Enhanced colors with gradients
const LETTER_COLORS: Record<string, string> = {
  B: "bg-gradient-to-r from-red-500 to-red-600",
  I: "bg-gradient-to-r from-blue-500 to-blue-600",
  N: "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black",
  G: "bg-gradient-to-r from-green-500 to-green-600",
  O: "bg-gradient-to-r from-purple-500 to-purple-600",
};

interface BingoCardProps {
  card: GameCard;
  onRemove?: () => void;
  calledNumbers?: number[];
  highlightWin?: boolean;
  winningCells?: Set<string>;
  size?: "xs" | "sm" | "md" | "lg";
  autoMarkEnabled?: boolean;
}

export function BingoCard({
  card,
  onRemove,
  calledNumbers = [],
  highlightWin,
  winningCells,
  size = "md",
  autoMarkEnabled = true,
}: BingoCardProps) {
  const { updateManualMark } = useGameStore();

  const isMarked = (num: number | null) => {
    if (num === null) return true;
    if (!autoMarkEnabled) {
      return card.marked_numbers?.includes(num) || false;
    }
    return calledNumbers.includes(num) || card.marked_numbers?.includes(num);
  };

  const isManuallyMarked = (num: number | null) => {
    if (num === null) return false;
    return card.marked_numbers?.includes(num) || false;
  };

  const handleCellClick = (num: number | null) => {
    if (num === null || autoMarkEnabled) return;
    const currentMarked = card.marked_numbers?.includes(num) || false;
    if (currentMarked) {
      const updatedMarks = card.marked_numbers?.filter((n) => n !== num) || [];
      updateManualMark(card.id, updatedMarks);
    } else {
      const updatedMarks = [...(card.marked_numbers || []), num];
      updateManualMark(card.id, updatedMarks);
    }
  };

  const getCellStyle = (row: number, col: number, num: number | null) => {
    const key = `${row}-${col}`;
    const marked = isMarked(num);
    const manuallyMarked = isManuallyMarked(num);
    const isWinning = winningCells?.has(key);

    if (isWinning && highlightWin) {
      return "bg-gradient-to-r from-yellow-400 to-yellow-500 text-black border-2 border-yellow-300 shadow-[0_0_25px_rgba(250,204,21,0.6)] scale-105";
    }

    if (marked) {
      if (manuallyMarked) {
        return "bg-gradient-to-r from-blue-500/80 to-blue-600/80 text-white border border-blue-400/40 cursor-pointer hover:from-blue-600/80 hover:to-blue-700/80 shadow-[0_0_15px_rgba(59,130,246,0.2)]";
      }
      return "bg-gradient-to-r from-green-500/70 to-green-600/70 text-white shadow-[0_0_15px_rgba(34,197,94,0.15)]";
    }

    if (!autoMarkEnabled && num !== null) {
      return "bg-[#1a1d2e] text-gray-300 hover:bg-[#2a2d3e] cursor-pointer hover:border hover:border-blue-500/40 hover:shadow-[0_0_20px_rgba(59,130,246,0.1)]";
    }

    return "bg-[#1a1d2e] text-gray-400";
  };

  const grid: (number | null)[][] = [];
  for (let row = 0; row < 5; row++) {
    grid[row] = [
      card.card_data.B[row],
      card.card_data.I[row],
      card.card_data.N[row],
      card.card_data.G[row],
      card.card_data.O[row],
    ];
  }

  const sizeConfig = {
    xs: {
      container: "p-1",
      cardNumber: "text-[6px]",
      header: "text-[6px] py-0.5",
      cell: "text-[8px] font-bold",
      gap: "gap-[1px]",
      icon: 8,
    },
    sm: {
      container: "p-1.5 sm:p-2 mx-1 sm:mx-2",
      cardNumber: "text-[10px] sm:text-xs",
      header: "text-[10px] sm:text-xs py-0.5 sm:py-1",
      cell: "text-[14px] sm:text-[16px] md:text-[18px] font-bold",
      gap: "gap-[2px] sm:gap-[3px]",
      icon: 12,
    },
    md: {
      container: "p-2 sm:p-3 mx-2 sm:mx-3",
      cardNumber: "text-xs sm:text-sm",
      header: "text-[11px] sm:text-sm py-1 sm:py-1.5",
      cell: "text-[16px] sm:text-[18px] md:text-[20px] font-bold",
      gap: "gap-[2px] sm:gap-[3px]",
      icon: 14,
    },
    lg: {
      container: "p-3 sm:p-4 mx-3 sm:mx-4",
      cardNumber: "text-sm sm:text-base",
      header: "text-sm sm:text-base py-1.5 sm:py-2",
      cell: "text-[18px] sm:text-[20px] md:text-[24px] font-bold",
      gap: "gap-[3px] sm:gap-[4px]",
      icon: 16,
    },
  };

  const config = sizeConfig[size] || sizeConfig.md;

  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={`bg-gradient-to-br from-[#1a1b2e] to-[#121320] rounded-xl border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.3)] hover:shadow-[0_8px_40px_rgba(0,0,0,0.4)] transition-shadow duration-300 ${config.container}`}
    >
      {/* ✅ Card Header with improved styling */}
      <div className="flex items-center justify-between mb-1.5 sm:mb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-purple-400 to-purple-600" />
          <span className={`text-gray-400 font-medium ${config.cardNumber}`}>
            #{String(card.card_number).padStart(2, "0")}
          </span>
          {!autoMarkEnabled && (
            <span className="text-[8px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded-full">
              ✋
            </span>
          )}
          {autoMarkEnabled && (
            <span className="text-[8px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded-full">
              🤖
            </span>
          )}
        </div>
        {onRemove && (
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onRemove}
            className="text-red-400 hover:text-red-300 p-0.5 sm:p-1 transition-all duration-300 hover:bg-red-500/10 rounded-full"
          >
            <X size={config.icon} />
          </motion.button>
        )}
      </div>

      {/* ✅ Header with enhanced gradients */}
      <div className={`grid grid-cols-5 ${config.gap} mb-[2px] sm:mb-[3px]`}>
        {LETTERS.map((letter) => (
          <div
            key={letter}
            className={`${LETTER_COLORS[letter]} rounded-md text-center font-bold ${config.header} shadow-sm shadow-black/20 border border-white/10`}
          >
            {letter}
          </div>
        ))}
      </div>

      {/* ✅ Grid with enhanced cells */}
      <div className={`grid grid-cols-5 ${config.gap}`}>
        {grid.map((row, rowIdx) =>
          row.map((num, colIdx) => {
            const marked = isMarked(num);
            const manuallyMarked = isManuallyMarked(num);
            const isClickable = !autoMarkEnabled && num !== null;
            const isWinning = winningCells?.has(`${rowIdx}-${colIdx}`);

            return (
              <motion.div
                key={`${rowIdx}-${colIdx}`}
                initial={marked ? { scale: 0.5, opacity: 0 } : false}
                animate={marked ? { scale: 1, opacity: 1 } : {}}
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 30,
                  delay: marked ? 0.05 : 0,
                }}
                onClick={() => handleCellClick(num)}
                className={`
                  relative aspect-square flex items-center justify-center rounded-md
                  transition-all duration-300
                  ${getCellStyle(rowIdx, colIdx, num)}
                  ${config.cell}
                  ${isClickable ? "active:scale-95" : ""}
                  ${isWinning && highlightWin ? "z-10" : ""}
                `}
              >
                {num === null ? (
                  <span className="text-gray-600 text-opacity-30">★</span>
                ) : (
                  num
                )}

                {/* ✅ Enhanced manual mark indicator */}
                {manuallyMarked && (
                  <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-blue-400 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse" />
                )}

                {/* ✅ Winning cell sparkle */}
                {isWinning && highlightWin && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute inset-0 rounded-md bg-gradient-to-r from-yellow-400/20 to-yellow-500/20"
                  />
                )}
              </motion.div>
            );
          }),
        )}
      </div>

      {/* ✅ Footer with improved styling */}
      <div className="mt-1 text-center">
        {!autoMarkEnabled ? (
          <span className="text-[8px] text-blue-400/60 font-medium">
            💡 Click numbers to mark/unmark
          </span>
        ) : (
          <span className="text-[8px] text-green-400/40 font-medium">
            🤖 Auto-mark active
          </span>
        )}
      </div>
    </motion.div>
  );
}
