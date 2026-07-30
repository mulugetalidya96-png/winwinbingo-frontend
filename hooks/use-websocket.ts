"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { useGameStore } from "./use-game-store";
import type { WSResponse } from "@/types/game";
import { toast } from "sonner";

// ✅ Use the Render backend URL
const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || "wss://winwinbingo-backend.onrender.com/ws";

// ✅ Log the URL being used (for debugging)
console.log("🔌 WebSocket URL:", WS_URL);
console.log("🔌 Environment:", process.env.NODE_ENV);

export function useWebSocket(userId: number | undefined) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const {
    setGameState,
    addMyCard,
    removeMyCard,
    markCalled,
    setWinner,
    setWinners,
    setMyCards,
    setReservedCardsList,
    addReservedCard,
    removeReservedCard,
    reserveCard,
    unReserveCard,
    resetForNewGame,
    deselectCard,
    setBalance,
  } = useGameStore();

  const connect = useCallback(() => {
    if (!userId) {
      console.log("⚠️ No userId provided, waiting...");
      return;
    }

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      console.log("✅ WebSocket already connected");
      return;
    }

    // ✅ Log connection attempt
    const wsUrl = `${WS_URL}?user_id=${userId}`;
    console.log(`🔄 Connecting to WebSocket: ${wsUrl}`);

    try {
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log("✅ WebSocket Connected!");
        setIsConnected(true);
        setConnectionError(null);
        reconnectAttempts.current = 0;

        // Request initial game state
        ws.send(JSON.stringify({ type: "game.state" }));
      };

      ws.onmessage = (event) => {
        try {
          const data: WSResponse = JSON.parse(event.data);
          console.log("[WS] Message:", data.type, data);

          switch (data.type) {
            case "game.new":
              resetForNewGame();
              if (userId) {
                send({ type: "game.state" });
              }
              setGameState({
                gameId: data.game_id || null,
                status: "waiting",
                timer: data.timer ?? 0,
                players: 0,
                boardCount: 0,
                pool: 0,
                stake: data.stake ?? 20,
                reservedCards: [],
              });
              break;

            case "timer.tick":
              setGameState({
                gameId: data.game_id || null,
                status: data.status === "waiting" ? "waiting" : "idle",
                timer: data.timer ?? 0,
                players: data.players ?? 0,
                boardCount: data.board_count ?? 0,
                pool: data.pool ?? 0,
                stake: data.stake ?? 20,
              });
              break;

            case "game.state":
              if (data.state) {
                setGameState({
                  gameId: data.state.game_id,
                  status:
                    data.state.status === "waiting"
                      ? "waiting"
                      : data.state.status === "calling"
                        ? "calling"
                        : "finished",
                  timer: data.state.timer,
                  players: data.state.players,
                  boardCount: data.state.board_count,
                  pool: data.state.pool,
                  stake: data.state.stake,
                  called: data.state.called,
                  maxCards: data.state.max_cards,
                  balance: data.state.balance || 0,
                });
                if (data.state.my_cards) {
                  setMyCards(data.state.my_cards);
                }
                setReservedCardsList(data.state.reserved_cards ?? []);
              }
              break;

            case "card.reserved":
              if (data.user_id === userId) {
                console.log(`[WS] Card ${data.card_number} reserved by you`);

                const handlers = (window as any).__cardGridHandlers;
                if (handlers?.onReservationSuccess) {
                  handlers.onReservationSuccess();
                }

                if (data.card_number !== undefined) {
                  reserveCard(data.card_number);
                }
                if (data.card) {
                  addMyCard(data.card);
                }
              } else {
                console.log(
                  `[WS] Card ${data.card_number} reserved by user ${data.user_id}`,
                );
                if (data.card_number !== undefined) {
                  addReservedCard(data.card_number);
                }
              }
              break;

            case "card.cancelled":
              if (data.user_id === userId) {
                console.log(`[WS] Card ${data.card_number} cancelled by you`);
                if (data.card_number !== undefined) {
                  removeMyCard(data.card_number);
                  unReserveCard(data.card_number);
                }
              } else {
                if (data.card_number !== undefined) {
                  removeReservedCard(data.card_number);
                }
              }
              break;

            case "balance.update":
              if (data.user_id === userId && data.balance !== undefined) {
                console.log(`💰 Balance updated: ${data.balance} ETB`);
                setBalance(data.balance);
              }
              break;

            case "game.started":
              setGameState({
                status: "calling",
                timer: 0,
                players: data.players ?? 0,
                boardCount: data.board_count ?? 0,
                pool: data.pool ?? 0,
              });
              break;

            case "number.called":
              if (data.call_display) {
                markCalled(data.call_display);
              }
              break;

            case "cards.selected":
              if (data.cards) {
                data.cards.forEach((card) => addMyCard(card));
                setGameState({ selectedCards: [] });
              }
              break;

            case "game.winner":
              if (data.winner) {
                console.log(
                  `🎉 Winner: ${data.winner.name} - $${data.winner.prize}`,
                );
                setWinner(data.winner);
                setGameState({
                  status: "finished",
                  nextGameTimer: 10,
                });
              }
              break;

            case "game.winners_summary":
              if (data.winners && data.winners.length > 0) {
                console.log(`🎉 ${data.winners.length} winners!`);
                setWinner(data.winners[0]);
                setWinners(data.winners);
                setGameState({
                  status: "finished",
                  nextGameTimer: 10,
                  pool: data.pool ?? 0,
                });
              }
              break;

            case "game.ended":
              setGameState({
                status: "finished",
                nextGameTimer: 10,
              });
              break;

            case "error":
              console.error("[WS] Error:", data.message);
              const handlers = (window as any).__cardGridHandlers;

              if (data.message) {
                const msg = data.message.toLowerCase();

                if (
                  msg.includes("insufficient balance") ||
                  msg.includes("card already reserved") ||
                  msg.includes("maximum") ||
                  msg.includes("card data not found") ||
                  msg.includes("failed saving card") ||
                  msg.includes("user not found")
                ) {
                  if (handlers?.onReservationError) {
                    handlers.onReservationError(data.message);
                  } else {
                    const state = useGameStore.getState();
                    const lastSelected =
                      state.selectedCards[state.selectedCards.length - 1];
                    if (lastSelected !== undefined) {
                      deselectCard(lastSelected);
                    }
                    toast.error(data.message);
                  }
                } else {
                  const state = useGameStore.getState();
                  if (state.selectedCards.length > 0) {
                    const lastSelected =
                      state.selectedCards[state.selectedCards.length - 1];
                    if (lastSelected !== undefined) {
                      deselectCard(lastSelected);
                    }
                  }
                  toast.error(data.message || "An error occurred");
                }
              }
              break;

            case "pong":
              console.log("🏓 Pong received");
              break;

            default:
              console.log("[WS] Unknown message type:", data.type);
          }
        } catch (err) {
          console.error("[WS] Parse error:", err);
        }
      };

      ws.onclose = (event) => {
        console.log(`❌ WebSocket disconnected (code: ${event.code})`);
        setIsConnected(false);

        // Don't reconnect if closed intentionally
        if (event.code === 1000 || event.code === 1001) {
          console.log("✅ Normal closure, not reconnecting");
          return;
        }

        // ✅ Exponential backoff for reconnection
        const delay = Math.min(
          3000 * Math.pow(2, reconnectAttempts.current),
          30000,
        );
        reconnectAttempts.current++;

        console.log(
          `🔄 Reconnecting in ${delay}ms... (attempt ${reconnectAttempts.current})`,
        );

        reconnectTimeout.current = setTimeout(() => {
          connect();
        }, delay);
      };

      ws.onerror = (err) => {
        console.error("❌ WebSocket error:", err);
        setConnectionError("Failed to connect to server");
        // The onclose will handle reconnection
      };

      wsRef.current = ws;
    } catch (error) {
      console.error("❌ Failed to create WebSocket:", error);
      setConnectionError("Failed to create WebSocket connection");
    }
  }, [
    userId,
    setGameState,
    addMyCard,
    removeMyCard,
    markCalled,
    setWinner,
    setWinners,
    setMyCards,
    setReservedCardsList,
    addReservedCard,
    removeReservedCard,
    reserveCard,
    unReserveCard,
    resetForNewGame,
    deselectCard,
    setBalance,
  ]);

  const disconnect = useCallback(() => {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
      reconnectTimeout.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close(1000, "Intentional disconnect");
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const send = useCallback((data: object) => {
    console.log("[WS SEND]", data);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    } else {
      console.warn("⚠️ WebSocket not open, message not sent");
    }
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    send,
    ws: wsRef,
    isConnected,
    connectionError,
    reconnectAttempts: reconnectAttempts.current,
  };
}
