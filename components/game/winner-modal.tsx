"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/hooks/use-game-store";
import { BingoCard } from "./bingo-card";
import { Trophy, Crown, Users, Sparkles, Gift, Medal } from "lucide-react";

export function WinnerModal() {
  const { winner, winners, nextGameTimer, myCards, called } = useGameStore();

  // If no winner, don't show
  if (!winner && winners.length === 0) return null;

  // Use winners array if available, otherwise use single winner
  const allWinners = winners.length > 0 ? winners : winner ? [winner] : [];
  const primaryWinner = allWinners[0];
  const hasMultipleWinners = allWinners.length > 1;

  // ✅ Get called numbers as integers for marking
  const calledNumbers = called.map((c) => parseInt(c.slice(1)));

  // ✅ Get winning card for each winner
  const getWinnerCard = (winnerInfo: typeof primaryWinner) => {
    // Priority 1: Use the card from the winner event
    if (winnerInfo?.card) {
      return winnerInfo.card;
    }
    // Priority 2: Find in myCards
    const cardFromMyCards = myCards.find(
      (card) => card.card_number === winnerInfo?.card_number,
    );
    if (cardFromMyCards) {
      return cardFromMyCards;
    }
    // Fallback: create mock card
    return {
      id: "winner-card",
      card_number: winnerInfo?.card_number || 0,
      card_data: {
        B: [2, 7, 11, 15, 9],
        I: [25, 28, 16, 27, 29],
        N: [38, 34, null, 39, 44],
        G: [50, 51, 59, 60, 46],
        O: [61, 67, 70, 62, 66],
        card_id: winnerInfo?.card_number || 0,
      },
      marked_numbers: [],
      is_winner: true,
    };
  };

  // ✅ Calculate winning cells based on the pattern (supports all patterns)
  const getWinningCells = (card: any) => {
    const cells = new Set<string>();
    const grid = [
      card.card_data.B,
      card.card_data.I,
      card.card_data.N,
      card.card_data.G,
      card.card_data.O,
    ];

    // Helper to check if a cell is marked
    const isMarked = (row: number, col: number) => {
      const num = grid[col][row];
      if (num === null) return true; // Free space
      return calledNumbers.includes(num) || card.marked_numbers?.includes(num);
    };

    // Check horizontal wins
    for (let row = 0; row < 5; row++) {
      let win = true;
      for (let col = 0; col < 5; col++) {
        if (!isMarked(row, col)) {
          win = false;
          break;
        }
      }
      if (win) {
        for (let col = 0; col < 5; col++) {
          cells.add(`${row}-${col}`);
        }
        return cells;
      }
    }

    // Check vertical wins
    for (let col = 0; col < 5; col++) {
      let win = true;
      for (let row = 0; row < 5; row++) {
        if (!isMarked(row, col)) {
          win = false;
          break;
        }
      }
      if (win) {
        for (let row = 0; row < 5; row++) {
          cells.add(`${row}-${col}`);
        }
        return cells;
      }
    }

    // Check diagonal (top-left to bottom-right)
    let win = true;
    for (let i = 0; i < 5; i++) {
      if (!isMarked(i, i)) {
        win = false;
        break;
      }
    }
    if (win) {
      for (let i = 0; i < 5; i++) {
        cells.add(`${i}-${i}`);
      }
      return cells;
    }

    // Check diagonal (top-right to bottom-left)
    win = true;
    for (let i = 0; i < 5; i++) {
      if (!isMarked(i, 4 - i)) {
        win = false;
        break;
      }
    }
    if (win) {
      for (let i = 0; i < 5; i++) {
        cells.add(`${i}-${4 - i}`);
      }
      return cells;
    }

    // ✅ Check Four Corners
    const corners = [
      [0, 0],
      [0, 4],
      [4, 0],
      [4, 4],
    ];
    let allCornersMarked = true;
    for (const pos of corners) {
      if (!isMarked(pos[0], pos[1])) {
        allCornersMarked = false;
        break;
      }
    }
    if (allCornersMarked) {
      for (const pos of corners) {
        cells.add(`${pos[0]}-${pos[1]}`);
      }
      return cells;
    }

    // ✅ Check Center Cross (Plus sign)
    const centerCross = [
      [2, 1],
      [2, 2],
      [2, 3],
      [1, 2],
      [3, 2],
    ];
    let allCrossMarked = true;
    for (const pos of centerCross) {
      if (!isMarked(pos[0], pos[1])) {
        allCrossMarked = false;
        break;
      }
    }
    if (allCrossMarked) {
      for (const pos of centerCross) {
        cells.add(`${pos[0]}-${pos[1]}`);
      }
      return cells;
    }

    return cells;
  };

  // ✅ Get pattern display name with emoji
  const getPatternDisplay = (pattern: string) => {
    const patterns: Record<string, { label: string; emoji: string }> = {
      horizontal: { label: "Horizontal", emoji: "➡️" },
      vertical: { label: "Vertical", emoji: "⬇️" },
      diagonal: { label: "Diagonal", emoji: "↘️" },
      four_corners: { label: "Four Corners", emoji: "🔲" },
      center_cross: { label: "Center Cross", emoji: "✚" },
    };
    return patterns[pattern] || { label: pattern, emoji: "🎯" };
  };

  // ✅ Prepare winner cards data
  const winnerCards = allWinners.map((w) => ({
    ...w,
    card: getWinnerCard(w),
    winningCells: getWinningCells(getWinnerCard(w)),
    patternInfo: getPatternDisplay(w.pattern || ""),
  }));

  // ✅ Confetti particles for celebration
  const confettiColors = [
    "#FFD700",
    "#FF6B6B",
    "#4ECDC4",
    "#45B7D1",
    "#96CEB4",
    "#FFEAA7",
    "#DDA0DD",
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto"
      >
        {/* ✅ Confetti particles background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(30)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: Math.random() * window.innerWidth,
                y: -20,
                rotate: 0,
                scale: 0,
              }}
              animate={{
                y: window.innerHeight + 50,
                rotate: Math.random() * 720,
                scale: [0, 1, 0.5],
              }}
              transition={{
                duration: 2 + Math.random() * 3,
                delay: Math.random() * 1.5,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute w-2 h-2 rounded-full"
              style={{
                backgroundColor: confettiColors[i % confettiColors.length],
                width: 4 + Math.random() * 8,
                height: 4 + Math.random() * 8,
              }}
            />
          ))}
        </div>

        <motion.div
          initial={{ scale: 0.8, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="w-full max-w-lg bg-gradient-to-b from-[#1a1b2e] to-[#0f0f1a] rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-purple-500/10 max-h-[95vh] flex flex-col"
        >
          {/* ✅ Header - WINNER! with enhanced design */}
          <div className="relative bg-gradient-to-r from-yellow-500/30 via-orange-500/20 to-yellow-500/30 py-5 px-6 text-center border-b border-white/5 flex-shrink-0 overflow-hidden">
            <motion.div
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
            />

            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
              className="flex justify-center mb-1 relative"
            >
              {hasMultipleWinners ? (
                <div className="relative">
                  <Users size={40} className="text-yellow-400" />
                  <span className="absolute -top-1 -right-1 text-[10px] font-bold bg-yellow-400 text-black rounded-full w-5 h-5 flex items-center justify-center">
                    {allWinners.length}
                  </span>
                </div>
              ) : (
                <div className="relative">
                  <Trophy
                    size={44}
                    className="text-yellow-400 drop-shadow-[0_0_30px_rgba(250,204,21,0.3)]"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="absolute -top-1 -right-1"
                  >
                    <Sparkles size={14} className="text-yellow-300" />
                  </motion.div>
                </div>
              )}
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-black tracking-wider"
            >
              <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-orange-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(250,204,21,0.2)]">
                {hasMultipleWinners
                  ? `${allWinners.length} WINNERS!`
                  : "BINGO! WINNER!"}
              </span>
            </motion.h2>

            {hasMultipleWinners && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-xs text-yellow-400/60 mt-1"
              >
                🎊 Multiple winners this round!
              </motion.p>
            )}
          </div>

          {/* ✅ Winners Info & Cards - Scrollable */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            <div className="space-y-3">
              {winnerCards.map((w, index) => (
                <motion.div
                  key={w.user_id || index}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    delay: 0.4 + index * 0.1,
                    type: "spring",
                    stiffness: 300,
                    damping: 25,
                  }}
                  className={`bg-gradient-to-br from-[#111424] to-[#0f0f1a] rounded-xl p-3 border ${
                    index === 0
                      ? "border-yellow-400/30 shadow-[0_0_30px_rgba(250,204,21,0.05)]"
                      : "border-white/5"
                  }`}
                >
                  {/* Winner Info */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      {index === 0 ? (
                        <div className="relative">
                          <Crown size={18} className="text-yellow-400" />
                          <div className="absolute inset-0 blur-xl bg-yellow-400/20" />
                        </div>
                      ) : (
                        <Medal size={16} className="text-gray-500" />
                      )}
                      <div>
                        <div className="text-base font-bold text-white flex items-center gap-2">
                          {w.name || "Unknown"}
                          {index === 0 && (
                            <span className="text-[8px] font-bold bg-yellow-400/20 text-yellow-400 px-1.5 py-0.5 rounded-full">
                              WINNER
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 font-mono">
                          {w.phone || "N/A"}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-400 drop-shadow-[0_0_20px_rgba(52,211,153,0.2)]">
                        +{w.prize?.toFixed(0) || 0} ETB
                      </div>
                      <div className="text-[10px] text-gray-500">
                        Card #{String(w.card_number || 0).padStart(2, "0")}
                      </div>
                    </div>
                  </div>

                  {/* ✅ Pattern Badge */}
                  {w.patternInfo && (
                    <div className="mb-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-yellow-400/90 bg-yellow-400/10 px-2.5 py-0.5 rounded-full border border-yellow-400/20">
                        <span>{w.patternInfo.emoji}</span>
                        <span>{w.patternInfo.label}</span>
                      </span>
                    </div>
                  )}

                  {/* Winning Card */}
                  <div className="mt-1">
                    <BingoCard
                      card={w.card}
                      calledNumbers={calledNumbers}
                      highlightWin={true}
                      winningCells={w.winningCells}
                      size="xs"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ✅ Countdown - Enhanced with gift icon */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="px-5 pb-5 pt-3 text-center border-t border-white/5 flex-shrink-0 bg-gradient-to-t from-[#0f0f1a] to-transparent"
          >
            <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mb-1">
              <Gift size={14} className="text-purple-400" />
              <span>Next game in</span>
            </div>
            <div className="text-4xl font-black">
              <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
                {nextGameTimer || 0}
              </span>
            </div>
            <div className="w-full bg-gray-800/50 rounded-full h-1.5 mt-2 overflow-hidden shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)]">
              <motion.div
                className="bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-400 h-full rounded-full shadow-[0_0_20px_rgba(250,204,21,0.2)]"
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: nextGameTimer || 10, ease: "linear" }}
              />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
