import React, { useState, useEffect, useCallback, useRef } from "react";
import io from "socket.io-client";
import type { Socket } from "socket.io-client";
import { GameBoard } from "./components/GameBoard";
import { PlayerList } from "./components/PlayerList";
import { Message } from "./components/Message";
import { Card, Player, MessageType } from "./types";

interface MessageData {
  text: string;
  type: MessageType;
  id: number;
}

export const App: React.FC = () => {
  const socketRef = useRef<any | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [currentTurn, setCurrentTurn] = useState<string | null>(null);
  const [board, setBoard] = useState<Card[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [canFlip, setCanFlip] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<MessageData[]>([]);

  const removeMessage = useCallback((id: number) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== id));
  }, []);

  useEffect(() => {
    // Create socket connection only once
    const socket = io();
    socketRef.current = socket;

    // Helper function to show messages inside useEffect
    const showMessage = (text: string, type: MessageType = "success") => {
      const id = Date.now();
      setMessages((prev) => [...prev, { text, type, id }]);
    };

    socket.on("connect", () => {
      setIsConnected(true);
      showMessage("Connected to server!");
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on(
      "gameState",
      (data: {
        playerId: string;
        board: Card[];
        currentTurn: string | null;
      }) => {
        setPlayerId(data.playerId);
        setBoard(data.board);
        setCurrentTurn(data.currentTurn);
      }
    );

    socket.on(
      "playerUpdate",
      (data: { players: Player[]; currentTurn: string | null }) => {
        setPlayers(data.players);
        setCurrentTurn(data.currentTurn);
      }
    );

    socket.on("cardFlipped", (data: { position: number }) => {
      setBoard((prevBoard) => {
        const newBoard = [...prevBoard];
        const card = newBoard.find((c) => c.position === data.position);
        if (card) {
          card.isFlipped = true;
        }
        return newBoard;
      });
    });

    socket.on(
      "matchFound",
      (data: { positions: number[]; playerId: string }) => {
        setCanFlip(true);
        setBoard((prevBoard) => {
          const newBoard = [...prevBoard];
          data.positions.forEach((pos) => {
            const card = newBoard.find((c) => c.position === pos);
            if (card) {
              card.isMatched = true;
            }
          });
          return newBoard;
        });

        // Use ref to get current playerId value
        if (data.playerId === socketRef.current?.id) {
          showMessage("🎉 You found a match!", "success");
        } else {
          showMessage("Match found!", "info");
        }
      }
    );

    socket.on("noMatch", (data: { positions: number[] }) => {
      setTimeout(() => {
        setCanFlip(true);
        setBoard((prevBoard) => {
          const newBoard = [...prevBoard];
          data.positions.forEach((pos) => {
            const card = newBoard.find((c) => c.position === pos);
            if (card) {
              card.isFlipped = false;
            }
          });
          return newBoard;
        });
      }, 100);
    });

    socket.on("turnChange", (data: { currentTurn: string }) => {
      setCurrentTurn(data.currentTurn);
    });

    socket.on("gameComplete", (data: { winner: Player }) => {
      showMessage(
        `🏆 ${data.winner.name} wins with ${data.winner.score} points!`,
        "success"
      );
    });

    socket.on(
      "gameReset",
      (data: { board: Card[]; currentTurn: string | null }) => {
        setBoard(data.board);
        setCurrentTurn(data.currentTurn);
        setCanFlip(true);
        showMessage("Game has been reset!", "info");
      }
    );

    socket.on("error", (data: { message: string }) => {
      showMessage(data.message, "warning");
    });

    // Cleanup: disconnect socket on unmount
    return () => {
      socket.close();
    };
  }, []); // Empty dependencies - run only once on mount

  const handleFlip = useCallback(
    (position: number) => {
      if (socketRef.current && canFlip) {
        socketRef.current.emit("flipCard", { position });
        setCanFlip(false);
        setTimeout(() => {
          setCanFlip(true);
        }, 600);
      }
    },
    [canFlip]
  );

  const handleReset = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit("resetGame");
    }
  }, []);

  const isCurrentPlayerTurn = playerId === currentTurn;

  return (
    <div className="bg-cream min-h-screen p-5 text-white font-sans">
      <header className="max-w-7xl mx-auto mb-4 text-forest">
        <div className="text-4xl mb-2 inline">
          Memory! 🧠
          <span
            className={`connection-status ${
              isConnected ? "connected" : "disconnected"
            }`}
          >
            {isConnected ? "" : "🔴"}
          </span>
        </div>
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-[1fr_300px] gap-5">
        <div className="p-8">
          <GameBoard
            board={board}
            canFlip={canFlip}
            isCurrentPlayerTurn={isCurrentPlayerTurn}
            onFlip={handleFlip}
          />
        </div>

        <div className="rounded-md p-5 backdrop-blur-[10px] shadow-md bg-caramel">
          <PlayerList
            players={players}
            playerId={playerId || ""}
            currentTurn={currentTurn}
          />

          <div className="mt-5">
            <button
              onClick={handleReset}
              className="w-full px-4 py-4 mb-2.5 border-0 rounded-lg text-lg font-bold cursor-pointer transition-all uppercase bg-dark-caramel hover:-translate-y-0.5 hover:shadow-lg text-white"
            >
              Reset Game
            </button>
          </div>
        </div>
      </div>

      {messages.map((msg) => (
        <Message
          key={msg.id}
          text={msg.text}
          type={msg.type}
          onClose={() => removeMessage(msg.id)}
        />
      ))}
    </div>
  );
};
