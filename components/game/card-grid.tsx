"use client";

import { motion } from "framer-motion";
import { useGameStore } from "@/hooks/use-game-store";
import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";

export function CardGrid({ send }: { send: (data: object) => void }) {
  const {
    selectedCards,
    myCards,
    reservedCards,
    status,
    selectCard,
    deselectCard,
  } = useGameStore();

  const [isReserving, setIsReserving] = useState(false);
  const [pendingCard, setPendingCard] = useState<number | null>(null);

  const MAX_CARDS = 4;

  const myCardNumbers = new Set(myCards.map((c) => c.card_number));
  const reservedSet = new Set(reservedCards);

  const isSelectable = status === "waiting";

  // ✅ Handle reservation error
  const handleReservationError = useCallback(
    (error: string) => {
      console.log("❌ Reservation error:", error);
      setIsReserving(false);
      if (pendingCard !== null) {
        deselectCard(pendingCard);
        setPendingCard(null);
      }
      toast.error(error);
    },
    [pendingCard, deselectCard],
  );

  // ✅ Handle reservation success
  const handleReservationSuccess = useCallback(() => {
    console.log("✅ Reservation success");
    setIsReserving(false);
    setPendingCard(null);
  }, []);

  // ✅ Expose handlers to window for WebSocket to call
  useEffect(() => {
    (window as any).__cardGridHandlers = {
      onReservationError: handleReservationError,
      onReservationSuccess: handleReservationSuccess,
    };
    return () => {
      delete (window as any).__cardGridHandlers;
    };
  }, [handleReservationError, handleReservationSuccess]);

  const handleClick = (num: number) => {
    if (!isSelectable || isReserving) return;

    // If already selected, deselect AND cancel reservation
    if (selectedCards.includes(num)) {
      deselectCard(num);
      send({
        type: "card.cancel",
        card_number: num,
      });
      return;
    }

    // Already owned or reserved (skip)
    if (myCardNumbers.has(num) || reservedSet.has(num)) {
      return;
    }

    // Max 4 cards
    if (selectedCards.length >= MAX_CARDS) {
      toast.warning(`Maximum ${MAX_CARDS} cards per player`);
      return;
    }

    // Local selection first for optimistic UI
    console.log(`📝 Selecting card ${num}`);
    selectCard(num);
    setPendingCard(num);
    setIsReserving(true);

    // Send reservation to backend
    send({
      type: "card.reserve",
      card_number: num,
    });

    // Set a timeout to clear reserving state if no response (10 seconds)
    setTimeout(() => {
      if (isReserving && pendingCard === num) {
        console.log("⏰ Reservation timeout for card", num);
        setIsReserving(false);
        setPendingCard(null);
      }
    }, 10000);
  };

  const getCellClass = (num: number) => {
    // ✅ Selected (pending reservation) - Purple gradient glow
    if (selectedCards.includes(num)) {
      return "bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-[0_0_20px_rgba(124,58,237,0.5)] border border-purple-400/50 scale-105";
    }

    // ✅ Owned by me - Emerald Green gradient
    if (myCardNumbers.has(num)) {
      return "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-[0_0_15px_rgba(52,211,153,0.3)] border border-emerald-400/30";
    }

    // ✅ Reserved by other players - Amber/Orange gradient
    if (reservedSet.has(num)) {
      return "bg-gradient-to-br from-amber-500/30 to-orange-500/30 text-amber-300/70 cursor-not-allowed border border-amber-500/20";
    }

    // ✅ Available - Dark with hover effect
    return "bg-[#1a1b2e] text-gray-400 hover:bg-[#252a3d] hover:text-white hover:shadow-[0_0_20px_rgba(124,58,237,0.05)] transition-all duration-200";
  };

  const canSelect = (num: number) =>
    isSelectable &&
    !myCardNumbers.has(num) &&
    !reservedSet.has(num) &&
    !selectedCards.includes(num) &&
    !isReserving;

  return (
    <div className="px-2 sm:px-3 py-2 flex flex-col h-full">
      {/* ✅ Enhanced Header with better styling */}
      <div className="flex items-center justify-between mb-2 sm:mb-3 flex-shrink-0">
        <div className="text-xs sm:text-sm text-gray-400">
          Select Your Cards
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {/* ✅ Selection counter with gradient */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-500">Selected</span>
            <span
              className={`
              text-sm font-bold px-2.5 py-0.5 rounded-full
              ${
                selectedCards.length === MAX_CARDS
                  ? "bg-gradient-to-r from-purple-500/30 to-purple-600/30 text-purple-400"
                  : "bg-white/5 text-white"
              }
            `}
            >
              {selectedCards.length}/{MAX_CARDS}
            </span>
          </div>

          {/* ✅ Status indicators */}
          {selectedCards.length > 0 && (
            <span className="text-[9px] sm:text-[10px] text-amber-400/70 font-medium hidden sm:inline">
              Click to cancel
            </span>
          )}
          {isReserving && (
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span className="text-[10px] text-purple-400 font-medium">
                Reserving...
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ✅ Scrollable grid - Responsive sizing */}
      <div
        className="
          flex-1
          overflow-y-auto
          pr-0.5 sm:pr-1
          scrollbar-thin
          scrollbar-thumb-purple-500/20
          scrollbar-track-transparent
          min-h-[250px] sm:min-h-[300px]
        "
        style={{
          maxHeight: "calc(60vh - 40px)",
        }}
      >
        {/* ✅ Grid with enhanced cells */}
        <div className="grid grid-cols-8 sm:grid-cols-10 gap-[2px] sm:gap-[3px]">
          {Array.from({ length: 400 }, (_, i) => i + 1).map((num) => (
            <motion.button
              key={num}
              disabled={!canSelect(num) && !selectedCards.includes(num)}
              whileHover={
                canSelect(num) || selectedCards.includes(num)
                  ? { scale: 1.08, zIndex: 10 }
                  : {}
              }
              whileTap={
                canSelect(num) || selectedCards.includes(num)
                  ? { scale: 0.85 }
                  : {}
              }
              onClick={() => handleClick(num)}
              className={`
                relative
                aspect-square
                flex
                items-center
                justify-center
                rounded-[4px] sm:rounded-[6px]
                text-[13px] sm:text-[16px] md:text-[18px] lg:text-[20px] font-bold
                transition-all
                duration-200
                ${getCellClass(num)}
                ${
                  canSelect(num) || selectedCards.includes(num)
                    ? "cursor-pointer"
                    : "cursor-default"
                }
                ${isReserving && pendingCard === num ? "opacity-50" : ""}
              `}
            >
              {num}

              {/* ✅ Loading spinner on pending card */}
              {isReserving && pendingCard === num && (
                <motion.div
                  className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-[4px] sm:rounded-[6px] backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-purple-400/30 border-t-purple-400 rounded-full animate-spin" />
                </motion.div>
              )}

              {/* ✅ Owned indicator */}
              {myCardNumbers.has(num) && (
                <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
              )}

              {/* ✅ Selected indicator */}
              {selectedCards.includes(num) && !myCardNumbers.has(num) && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_10px_rgba(124,58,237,0.6)]"
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* ✅ Footer with helpful tips */}
      <div className="mt-2 text-center flex-shrink-0">
        <span className="text-[8px] sm:text-[9px] text-gray-500">
          {isSelectable ? (
            <>
              💡 Click any available card to select it
              {selectedCards.length > 0 && (
                <span className="text-amber-400/60 ml-1">
                  • Click selected card to cancel
                </span>
              )}
            </>
          ) : (
            <span className="text-amber-400/60">
              ⏳ Waiting for game to start...
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
