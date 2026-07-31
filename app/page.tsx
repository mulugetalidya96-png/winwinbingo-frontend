"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useTelegram } from "@/components/providers/telegram-provider";
import { useGameStore } from "@/hooks/use-game-store";
import { useWebSocket } from "@/hooks/use-websocket";
import { GameHeader } from "@/components/game/game-header";
import { CardGrid } from "@/components/game/card-grid";
import { BingoCard } from "@/components/game/bingo-card";
import { BingoBoard } from "@/components/game/bingo-board";
import { LastCalled } from "@/components/game/last-called";
import { WinnerModal } from "@/components/game/winner-modal";
import { AnimatePresence, motion } from "framer-motion";
import {
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  ToggleLeft,
  ToggleRight,
  Trophy,
  Users,
  Coins,
  Clock,
  Sparkles,
  Gamepad2,
} from "lucide-react";
import { useBingoSound } from "@/hooks/use-bingo-sound";

export default function Home() {
  const { user, ready } = useTelegram();
  const { send, isConnected } = useWebSocket(user?.id);
  const { playNumber, toggleMute, isMuted } = useBingoSound();

  const {
    status,
    myCards,
    winner,
    soundEnabled,
    nextGameTimer,
    toggleSound,
    setNextGameTimer,
    pool,
    players,
    stake,
    timer,
    boardCount,
    called,
  } = useGameStore();

  const [autoMarkEnabled, setAutoMarkEnabled] = useState(true);
  const [showCountdown, setShowCountdown] = useState(false);
  const [countdownNumber, setCountdownNumber] = useState(3);
  const [countdownPhase, setCountdownPhase] = useState<"countdown" | "go" | "">(
    "",
  );

  const lastCalledRef = useRef<string | null>(null);

  useEffect(() => {
    if (status !== "finished" || nextGameTimer <= 0) return;
    const interval = setInterval(() => {
      setNextGameTimer(Math.max(0, nextGameTimer - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [status, nextGameTimer, setNextGameTimer]);

  // ✅ Countdown animation - stays until game starts
  useEffect(() => {
    if (status === "calling") {
      setShowCountdown(false);
      setCountdownPhase("");
      return;
    }

    if (status !== "waiting") {
      setShowCountdown(false);
      setCountdownPhase("");
      return;
    }

    if (timer <= 1 && timer >= 0) {
      if (!showCountdown) {
        setShowCountdown(true);
        setCountdownNumber(3);
        setCountdownPhase("countdown");
      }

      const countdownInterval = setInterval(() => {
        setCountdownNumber((prev) => {
          if (prev === 1) {
            setCountdownPhase("go");
            clearInterval(countdownInterval);
            return 0;
          }
          return prev - 1;
        });
      }, 600);

      return () => clearInterval(countdownInterval);
    } else {
      if (showCountdown && timer > 1) {
        setShowCountdown(false);
        setCountdownPhase("");
      }
    }
  }, [timer, status]);

  const handleClaimBingo = useCallback(() => {
    if (myCards.length === 0) return;
    send({ type: "bingo.claim", card_id: myCards[0].id });
  }, [myCards, send]);

  const toggleAutoMark = useCallback(() => {
    setAutoMarkEnabled((prev) => !prev);
  }, []);

  const calledNumbers = useGameStore((s) =>
    (s.called ?? []).map((c) => parseInt(c.slice(1))),
  );
  useEffect(() => {
    if (!called || called.length === 0) return;

    const latest = called[called.length - 1];

    if (lastCalledRef.current === latest) return;

    lastCalledRef.current = latest;

    playNumber(latest);
  }, [called, playNumber]);

  const isGameActive = status === "calling";
  const isLobby = status === "waiting" || status === "idle";

  const handleSoundToggle = useCallback(() => {
    toggleSound();
    toggleMute();
  }, [toggleSound, toggleMute]);

  const isSoundOn = soundEnabled && !isMuted;

  const isLoading = !ready || !isConnected;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0f] text-gray-500">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="w-14 h-14 border-3 border-purple-500/20 border-t-purple-500 rounded-full mb-6 shadow-[0_0_40px_rgba(124,58,237,0.1)]"
        />
        <p className="text-xl font-bold text-white/80 tracking-wide">
          WINWINBINGO
        </p>
        <p className="text-sm text-gray-400 mt-1 font-medium">
          {!ready ? "Loading Telegram..." : "Connecting to game server..."}
        </p>
        <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
          {!ready ? (
            <>
              <span className="animate-pulse">⏳</span> Please wait
            </>
          ) : !isConnected ? (
            <>
              <WifiOff size={14} className="text-purple-400 animate-pulse" />
              Establishing connection...
            </>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] pb-24 bg-gradient-to-b from-[#0a0a0f] via-[#0a0a0f] to-[#0f0a1a]">
      {/* ✅ Connection Status - Minimal */}
      <div className="flex items-center justify-end px-4 py-1.5">
        <div className="flex items-center gap-2 text-[10px] bg-white/5 px-3 py-1 rounded-full border border-white/5">
          {isConnected ? (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400/70 font-medium">Connected</span>
            </>
          ) : (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              <span className="text-red-400/70 font-medium">Disconnected</span>
            </>
          )}
        </div>
      </div>

      {/* ✅ Beautiful Countdown Overlay - Enhanced */}
      <AnimatePresence>
        {showCountdown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-[#0a0a0f]/98 via-[#0a0a0f]/95 to-[#0f0a1a]/98 backdrop-blur-xl"
          >
            <div className="flex flex-col items-center">
              {countdownPhase === "countdown" && countdownNumber > 0 && (
                <motion.div
                  key={countdownNumber}
                  initial={{ scale: 3, opacity: 0, y: 50 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.5, opacity: 0, y: -50 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 20,
                    duration: 0.5,
                  }}
                  className="relative"
                >
                  {/* ✅ Glowing circle behind number */}
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 2.5, opacity: 0.3 }}
                    transition={{ duration: 0.8 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-56 h-56 rounded-full bg-gradient-to-r from-purple-500/30 via-yellow-400/20 to-purple-500/30 blur-3xl" />
                  </motion.div>

                  {/* ✅ Pulsing ring */}
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-72 h-72 rounded-full border border-purple-500/10" />
                  </motion.div>

                  {/* ✅ Large number with gradient */}
                  <div className="relative text-[220px] sm:text-[300px] font-black leading-none tracking-tighter">
                    <span className="bg-gradient-to-r from-purple-300 via-yellow-300 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_60px_rgba(124,58,237,0.2)]">
                      {countdownNumber}
                    </span>
                  </div>

                  {/* ✅ Subtle number shadow */}
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-3/4 h-6 bg-gradient-to-r from-transparent via-purple-500/20 to-transparent blur-xl" />
                </motion.div>
              )}

              {countdownPhase === "go" && (
                <motion.div
                  initial={{ scale: 2, opacity: 0, rotate: -10 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 15,
                    duration: 0.6,
                  }}
                  className="flex flex-col items-center"
                >
                  {/* ✅ Glowing ring */}
                  <div className="relative">
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <div className="w-72 h-72 rounded-full border-4 border-green-400/20 blur-2xl" />
                    </motion.div>

                    <div className="text-[180px] sm:text-[240px] font-black leading-none tracking-tighter">
                      <span className="bg-gradient-to-r from-green-300 via-emerald-400 to-green-300 bg-clip-text text-transparent drop-shadow-[0_0_80px_rgba(52,211,153,0.2)]">
                        GO!
                      </span>
                    </div>
                  </div>

                  {/* ✅ Pulsing "Waiting" text */}
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="mt-6 text-sm text-gray-400 font-medium tracking-[0.2em] uppercase"
                  >
                    ⏳ Game Starting...
                  </motion.div>
                </motion.div>
              )}

              {/* ✅ Animated progress bar */}
              {countdownPhase === "countdown" && (
                <motion.div
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: 1.8, ease: "linear" }}
                  className="mt-12 h-1.5 bg-gradient-to-r from-purple-500 via-yellow-400 to-purple-500 rounded-full max-w-[300px] w-full shadow-[0_0_30px_rgba(124,58,237,0.3)]"
                />
              )}

              {/* ✅ Particle effects (small dots) */}
              {countdownPhase === "countdown" && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  {[...Array(30)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{
                        x: Math.random() * window.innerWidth,
                        y: Math.random() * window.innerHeight,
                        scale: 0,
                        opacity: 0,
                      }}
                      animate={{
                        x: Math.random() * window.innerWidth,
                        y: Math.random() * window.innerHeight,
                        scale: [0, 1.5, 0],
                        opacity: [0, 0.4, 0],
                      }}
                      transition={{
                        duration: 2 + Math.random() * 3,
                        repeat: Infinity,
                        delay: Math.random() * 3,
                      }}
                      className="absolute w-1.5 h-1.5 rounded-full bg-gradient-to-r from-purple-400 to-yellow-400"
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ Top bar - Enhanced with Glow */}
      {isLobby && (
        <div className="flex items-center justify-between px-4 py-3 sticky top-0 bg-[#0a0a0f]/95 backdrop-blur-xl z-10 border-b border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-500/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
              <span className="text-white text-xl font-black relative z-10">
                🎯
              </span>
            </div>

            <div>
              <motion.span
                animate={{
                  backgroundPosition: ["0%", "100%", "0%"],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="
                  font-bold text-xl sm:text-2xl leading-tight
                  bg-gradient-to-r from-purple-400 via-yellow-300 via-pink-400 to-purple-400
                  bg-clip-text text-transparent
                  bg-[length:200%]
                  tracking-wide
                  drop-shadow-[0_0_40px_rgba(124,58,237,0.1)]
                "
                style={{ backgroundSize: "200%" }}
              >
                WINWINBINGO
              </motion.span>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[10px] text-gray-500 font-medium tracking-wider">
                  LOBBY
                </span>
                <span className="text-[10px] text-gray-600">•</span>
                <span className="text-[10px] text-gray-500">
                  {players || 0} players
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleSoundToggle}
            className="text-gray-400 hover:text-white transition-all duration-300 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10"
          >
            {isSoundOn ? (
              <Volume2 size={18} className="text-purple-400" />
            ) : (
              <VolumeX size={18} className="text-gray-500" />
            )}
          </button>
        </div>
      )}

      {isLobby && <GameHeader />}

      <AnimatePresence mode="wait">
        {isLobby && (
          <motion.div
            key="lobby"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="h-[calc(100vh-180px)] flex flex-col"
          >
            <div className="h-[55%] overflow-hidden">
              <CardGrid send={send} />
            </div>

            <div className="h-[45%] overflow-y-auto px-3 pb-4">
              {myCards.length > 0 ? (
                <>
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="text-xs text-gray-400 font-medium">
                      Your Cards ({myCards.length}/{4})
                    </span>
                    <span className="text-xs text-purple-400 font-medium bg-purple-500/10 px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {myCards.map((card) => (
                      <BingoCard key={card.id} card={card} size="xs" />
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-2">
                  <Gamepad2 size={32} className="text-gray-600" />
                  <p className="text-sm font-medium">No cards reserved</p>
                  <p className="text-xs text-gray-600">
                    Tap a card above to play
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {isGameActive && (
          <motion.div
            key="game"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {/* ✅ Game Stats Bar - Enhanced */}
            <div className="flex items-center gap-2 px-3 py-2.5 bg-gradient-to-r from-[#151725]/80 to-[#1a1535]/80 mx-3 mt-3 rounded-2xl border border-white/5 backdrop-blur-sm shadow-lg">
              <div className="flex-1 grid grid-cols-4 gap-1">
                <div className="text-center">
                  <div className="text-[9px] text-gray-500 font-medium uppercase tracking-wider">
                    Prize
                  </div>
                  <div className="text-sm font-bold text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.1)]">
                    {pool > 0 ? `${pool.toFixed(0)} ETB` : "—"}
                  </div>
                </div>
                <div className="text-center border-l border-white/5">
                  <div className="text-[9px] text-gray-500 font-medium uppercase tracking-wider">
                    Players
                  </div>
                  <div className="text-sm font-bold text-white flex items-center justify-center gap-1">
                    <Users size={12} className="text-gray-400" />
                    {boardCount || 0}
                  </div>
                </div>
                <div className="text-center border-l border-white/5">
                  <div className="text-[9px] text-gray-500 font-medium uppercase tracking-wider">
                    Stake
                  </div>
                  <div className="text-sm font-bold text-white">
                    {stake} ETB
                  </div>
                </div>
                <div className="text-center border-l border-white/5">
                  <div className="text-[9px] text-gray-500 font-medium uppercase tracking-wider">
                    Called
                  </div>
                  <div className="text-sm font-bold text-purple-400">
                    {called ? `${called.length}/75` : "0/75"}
                  </div>
                </div>
              </div>

              <button
                onClick={handleSoundToggle}
                className="flex-shrink-0 text-gray-400 hover:text-white transition-all duration-300 p-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 hover:border-white/10"
                title={isSoundOn ? "Mute" : "Unmute"}
              >
                {isSoundOn ? (
                  <Volume2 size={16} className="text-purple-400" />
                ) : (
                  <VolumeX size={16} className="text-gray-500" />
                )}
              </button>
            </div>

            <div className="flex gap-2.5 px-3 mt-3">
              <div className="w-[42%]">
                <BingoBoard />
              </div>

              <div className="flex-1 flex flex-col gap-3">
                <LastCalled />

                {myCards.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <button
                        onClick={toggleAutoMark}
                        className="flex items-center gap-1.5 text-[10px] font-medium transition-all duration-300 text-gray-400 hover:text-white group"
                      >
                        {autoMarkEnabled ? (
                          <ToggleRight
                            size={18}
                            className="text-green-400 group-hover:scale-110 transition-transform"
                          />
                        ) : (
                          <ToggleLeft
                            size={18}
                            className="text-gray-500 group-hover:scale-110 transition-transform"
                          />
                        )}
                        <span
                          className={
                            autoMarkEnabled ? "text-green-400" : "text-gray-500"
                          }
                        >
                          Auto Mark
                        </span>
                      </button>
                      <span className="text-[9px] text-gray-600">
                        {myCards.length} card{myCards.length > 1 ? "s" : ""}
                      </span>
                    </div>

                    {myCards.map((card) => (
                      <BingoCard
                        key={card.id}
                        card={card}
                        calledNumbers={calledNumbers}
                        size="sm"
                        autoMarkEnabled={autoMarkEnabled}
                      />
                    ))}

                    <button
                      onClick={handleClaimBingo}
                      className="w-full bg-gradient-to-r from-purple-600 via-purple-500 to-purple-600 hover:from-purple-500 hover:via-purple-400 hover:to-purple-500 active:scale-[0.97] text-white font-black py-3 rounded-xl text-sm tracking-wider transition-all duration-300 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
                      disabled={myCards.length === 0}
                    >
                      <span className="relative z-10 flex items-center justify-center gap-2">
                        <Trophy size={16} />
                        BINGO!
                      </span>
                      {myCards.length > 0 && (
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                      )}
                    </button>
                  </div>
                )}

                {myCards.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-2">
                    <Coins size={24} className="text-gray-700" />
                    <p className="text-sm font-medium">No cards in game</p>
                    <p className="text-xs text-gray-700">Wait for next round</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {status === "finished" && !winner && (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-gray-600"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="w-14 h-14 border-2 border-purple-500/20 border-t-purple-500 rounded-full mb-5 shadow-[0_0_40px_rgba(124,58,237,0.1)]"
            />
            <p className="text-lg font-bold text-white/60 tracking-wider">
              NEXT GAME
            </p>
            <p className="text-sm text-gray-500 mt-1 font-medium">
              Get ready to play!
            </p>
            {nextGameTimer > 0 && (
              <motion.div
                key={nextGameTimer}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-3 text-3xl font-black text-transparent bg-gradient-to-r from-purple-400 to-yellow-400 bg-clip-text"
              >
                {nextGameTimer}s
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <WinnerModal />
    </main>
  );
}
