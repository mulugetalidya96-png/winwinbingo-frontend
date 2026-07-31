"use client";

import { motion } from "framer-motion";
import { useGameStore } from "@/hooks/use-game-store";
import {
  Wallet,
  Users,
  Grid3X3,
  Timer,
  Trophy,
  TrendingUp,
  Sparkles,
} from "lucide-react";

export function GameHeader() {
  const { stake, boardCount, timer, pool, balance, players } = useGameStore();

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const stats = [
    {
      icon: Wallet,
      label: "BALANCE",
      value: `${balance.toFixed(0)} ETB`,
      color: "text-yellow-400",
      bg: "bg-gradient-to-br from-yellow-500/20 to-yellow-600/10",
      border: "border-yellow-400/20",
      glow: "shadow-yellow-400/10",
    },
    {
      icon: Grid3X3,
      label: "STAKE",
      value: `${stake} ETB`,
      color: "text-blue-400",
      bg: "bg-gradient-to-br from-blue-500/20 to-blue-600/10",
      border: "border-blue-400/20",
      glow: "shadow-blue-400/10",
    },
    {
      icon: Users,
      label: "BOARD",
      value: `${boardCount}/400`,
      color: "text-purple-400",
      bg: "bg-gradient-to-br from-purple-500/20 to-purple-600/10",
      border: "border-purple-400/20",
      glow: "shadow-purple-400/10",
    },
    {
      icon: Timer,
      label: "TIMER",
      value: formatTime(timer),
      color: timer <= 10 ? "text-red-400" : "text-cyan-400",
      bg:
        timer <= 10
          ? "bg-gradient-to-br from-red-500/20 to-red-600/10"
          : "bg-gradient-to-br from-cyan-500/20 to-cyan-600/10",
      border: timer <= 10 ? "border-red-400/20" : "border-cyan-400/20",
      glow: timer <= 10 ? "shadow-red-400/10" : "shadow-cyan-400/10",
    },
    {
      icon: Trophy,
      label: "PRIZE",
      value: `${pool.toFixed(0)} ETB`,
      color: "text-emerald-400",
      bg: "bg-gradient-to-br from-emerald-500/20 to-emerald-600/10",
      border: "border-emerald-400/20",
      glow: "shadow-emerald-400/10",
    },
  ];

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative"
    >
      {/* ✅ Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-purple-500/5 rounded-2xl" />

      <div
        className="
          grid grid-cols-5 gap-1.5 sm:gap-2 
          px-2 py-3 sm:py-4 
          bg-gradient-to-r from-[#0f0f1a]/95 via-[#151725]/95 to-[#0f0f1a]/95 
          backdrop-blur-xl 
          rounded-2xl 
          mx-2 mt-2 
          border border-white/5 
          shadow-[0_8px_40px_rgba(0,0,0,0.4)]
          relative
          overflow-hidden
        "
      >
        {/* ✅ Animated gradient overlay */}
        <motion.div
          animate={{
            x: ["-100%", "100%"],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none"
        />

        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0.8, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{
              delay: i * 0.08,
              type: "spring",
              stiffness: 300,
              damping: 25,
            }}
            whileHover={{
              scale: 1.05,
              y: -2,
              transition: { duration: 0.2 },
            }}
            className={`
              flex flex-col items-center gap-0.5 sm:gap-1
              px-1 py-1.5 sm:py-2 
              rounded-xl
              ${stat.bg}
              border ${stat.border}
              shadow-lg ${stat.glow}
              transition-all duration-300
              relative
              group
            `}
          >
            {/* ✅ Hover glow effect */}
            <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-white/5 to-transparent" />

            <div className="flex items-center gap-1 text-[9px] sm:text-[10px] text-gray-400 font-medium uppercase tracking-wider relative z-10">
              <stat.icon
                size={12}
                className="opacity-60 group-hover:opacity-100 transition-opacity duration-300"
              />
              <span>{stat.label}</span>
            </div>

            <span
              className={`
                text-sm sm:text-base font-bold tracking-wide
                ${stat.color}
                ${stat.label === "TIMER" && timer <= 10 ? "animate-pulse" : ""}
                relative z-10
                drop-shadow-[0_0_10px_rgba(0,0,0,0.2)]
                group-hover:scale-105 transition-transform duration-300
              `}
            >
              {stat.value}

              {/* ✅ Timer warning indicator */}
              {stat.label === "TIMER" && timer <= 5 && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                />
              )}
            </span>

            {/* ✅ Prize sparkle effect */}
            {stat.label === "PRIZE" && pool > 0 && (
              <div className="absolute -top-1 -right-1">
                <Sparkles size={10} className="text-yellow-400 animate-pulse" />
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
