#!/usr/bin/env node

import blessed from "blessed";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import { Card, Player, GameState, PlayerUpdate } from "./types";

class MemoryGameCLI {
  private screen: blessed.Widgets.Screen;
  private socket: Socket;
  private board: Card[] = [];
  private players: Player[] = [];
  private playerId: string | null = null;
  private currentTurn: string | null = null;
  private selectedPosition: number = 0;
  private gridSize: number = 4;
  private gameBox: blessed.Widgets.BoxElement;
  private playersBox: blessed.Widgets.BoxElement;
  private statusBox: blessed.Widgets.BoxElement;
  private messageBox: blessed.Widgets.BoxElement;

  constructor() {
    // Create screen
    this.screen = blessed.screen({
      smartCSR: true,
      title: "🎃 Memory Game 👻",
    });

    // Create game board box
    this.gameBox = blessed.box({
      top: 0,
      left: 0,
      width: "75%",
      height: "80%",
      label: " Game Board ",
      border: {
        type: "line",
      },
      tags: true,
      style: {
        border: {
          fg: "cyan",
        },
      },
    });

    // Create players box
    this.playersBox = blessed.box({
      top: 0,
      left: "75%",
      width: "25%",
      height: "50%",
      label: " Players ",
      border: {
        type: "line",
      },
      tags: true,
      style: {
        border: {
          fg: "yellow",
        },
      },
      scrollable: true,
    });

    // Create status box
    this.statusBox = blessed.box({
      top: "50%",
      left: "75%",
      width: "25%",
      height: "30%",
      label: " Status ",
      border: {
        type: "line",
      },
      tags: true,
      style: {
        border: {
          fg: "green",
        },
      },
    });

    // Create message box
    this.messageBox = blessed.box({
      top: "80%",
      left: 0,
      width: "100%",
      height: "20%",
      label: " Messages ",
      border: {
        type: "line",
      },
      tags: true,
      style: {
        border: {
          fg: "magenta",
        },
      },
      scrollable: true,
      alwaysScroll: true,
      scrollbar: {
        ch: " ",
      },
    });

    this.screen.append(this.gameBox);
    this.screen.append(this.playersBox);
    this.screen.append(this.statusBox);
    this.screen.append(this.messageBox);

    // Setup keyboard controls
    this.setupControls();

    // Connect to server
    this.socket = io("http://localhost:3000");
    this.setupSocketHandlers();

    this.showMessage("Connecting to server...", "cyan");
  }

  private setupControls(): void {
    // Arrow keys for navigation
    this.screen.key(["left"], () => {
      if (this.selectedPosition % this.gridSize > 0) {
        this.selectedPosition--;
        this.render();
      }
    });

    this.screen.key(["right"], () => {
      if (this.selectedPosition % this.gridSize < this.gridSize - 1) {
        this.selectedPosition++;
        this.render();
      }
    });

    this.screen.key(["up"], () => {
      if (this.selectedPosition >= this.gridSize) {
        this.selectedPosition -= this.gridSize;
        this.render();
      }
    });

    this.screen.key(["down"], () => {
      if (this.selectedPosition + this.gridSize < this.board.length) {
        this.selectedPosition += this.gridSize;
        this.render();
      }
    });

    // Space to flip card
    this.screen.key(["space"], () => {
      this.flipCard();
    });

    // R to reset game
    this.screen.key(["r"], () => {
      this.socket.emit("resetGame");
      this.showMessage("Game reset requested", "yellow");
    });

    // ESC or Ctrl-C to quit
    this.screen.key(["escape", "C-c"], () => {
      this.cleanup();
    });

    this.screen.render();
  }

  private setupSocketHandlers(): void {
    this.socket.on("connect", () => {
      this.showMessage("✓ Connected to server!", "green");
    });

    this.socket.on("disconnect", () => {
      this.showMessage("✗ Disconnected from server", "red");
    });

    this.socket.on("gameState", (data: GameState) => {
      this.playerId = data.playerId;
      this.board = data.board;
      this.currentTurn = data.currentTurn;
      this.gridSize = Math.sqrt(data.board.length);
      this.showMessage(
        `Game loaded: ${this.gridSize}x${this.gridSize} board`,
        "cyan"
      );
      this.render();
    });

    this.socket.on("playerUpdate", (data: PlayerUpdate) => {
      this.players = data.players;
      this.currentTurn = data.currentTurn;
      this.render();
    });

    this.socket.on("cardFlipped", (data: { position: number }) => {
      const card = this.board.find((c) => c.position === data.position);
      if (card) {
        card.isFlipped = true;
        this.render();
      }
    });

    this.socket.on(
      "matchFound",
      (data: { positions: number[]; playerId: string }) => {
        data.positions.forEach((pos) => {
          const card = this.board.find((c) => c.position === pos);
          if (card) {
            card.isMatched = true;
          }
        });
        if (data.playerId === this.playerId) {
          this.showMessage("🎉 You found a match!", "green");
        } else {
          this.showMessage("Match found!", "yellow");
        }
        this.render();
      }
    );

    this.socket.on("noMatch", (data: { positions: number[] }) => {
      setTimeout(() => {
        data.positions.forEach((pos) => {
          const card = this.board.find((c) => c.position === pos);
          if (card) {
            card.isFlipped = false;
          }
        });
        this.render();
      }, 1500);
    });

    this.socket.on("turnChange", (data: { currentTurn: string }) => {
      this.currentTurn = data.currentTurn;
      if (data.currentTurn === this.playerId) {
        this.showMessage("→ It's your turn!", "green");
      }
      this.render();
    });

    this.socket.on(
      "gameComplete",
      (data: { winner: { name: string; score: number } }) => {
        this.showMessage(
          `🏆 ${data.winner.name} wins with ${data.winner.score} points!`,
          "green"
        );
      }
    );

    this.socket.on(
      "gameReset",
      (data: { board: Card[]; currentTurn: string | null }) => {
        this.board = data.board;
        this.currentTurn = data.currentTurn;
        this.gridSize = Math.sqrt(data.board.length);
        this.selectedPosition = 0;
        this.showMessage("Game has been reset!", "yellow");
        this.render();
      }
    );

    this.socket.on("error", (data: { message: string }) => {
      this.showMessage(`⚠ ${data.message}`, "red");
    });
  }

  private flipCard(): void {
    if (this.currentTurn !== this.playerId) {
      this.showMessage("⚠ It's not your turn!", "red");
      return;
    }

    const card = this.board[this.selectedPosition];
    if (!card) return;

    if (card.isFlipped || card.isMatched) {
      this.showMessage("⚠ Card already flipped or matched!", "red");
      return;
    }

    this.socket.emit("flipCard", { position: this.selectedPosition });
  }

  private getCardSymbol(card: Card): string {
    if (card.isMatched) {
      return "XX";
    }
    if (card.isFlipped) {
      // Use 2-character ASCII representation of the card
      const symbols: Record<string, string> = {
        bat: "BA",
        broom: "BR",
        cat: "CA",
        cauldron: "CU",
        ghost: "GH",
        hat: "HA",
        house: "HO",
        moon: "MO",
        owl: "OW",
        pumpkin: "PU",
        spider: "SP",
        sweet: "SW",
        tomb: "TO",
        web: "WE",
        witch: "WI",
        zombie: "ZO",
      };
      return symbols[card.suit] || card.suit.toUpperCase();
    }
    return "??";
  }

  private render(): void {
    // Render game board
    let boardContent = "";
    const cardWidth = 6;
    const cardHeight = 3;

    for (let row = 0; row < this.gridSize; row++) {
      // Top border of cards
      for (let col = 0; col < this.gridSize; col++) {
        const pos = row * this.gridSize + col;
        const isSelected = pos === this.selectedPosition;
        boardContent += isSelected ? "{cyan-fg}╔════╗{/}" : "┌────┐";
        boardContent += " ";
      }
      boardContent += "\n";

      // Middle line with card content
      for (let col = 0; col < this.gridSize; col++) {
        const pos = row * this.gridSize + col;
        const card = this.board[pos];
        const isSelected = pos === this.selectedPosition;
        const symbol = card ? this.getCardSymbol(card) : "  ";

        let cardColor = "white";
        if (card?.isMatched) {
          cardColor = "green";
        } else if (card?.isFlipped) {
          cardColor = "yellow";
        }

        if (isSelected) {
          boardContent += `{cyan-fg}║{/}{${cardColor}-fg} ${symbol} {/}{cyan-fg}║{/} `;
        } else {
          boardContent += `│{${cardColor}-fg} ${symbol} {/}│ `;
        }
      }
      boardContent += "\n";

      // Bottom border of cards
      for (let col = 0; col < this.gridSize; col++) {
        const pos = row * this.gridSize + col;
        const isSelected = pos === this.selectedPosition;
        boardContent += isSelected ? "{cyan-fg}╚════╝{/}" : "└────┘";
        boardContent += " ";
      }
      boardContent += "\n";
    }

    this.gameBox.setContent(boardContent);

    // Render players
    let playersContent = "";
    this.players.forEach((player) => {
      const isYou = player.id === this.playerId;
      const isCurrentTurn = player.id === this.currentTurn;
      const prefix = isYou ? "(You) " : "";
      const turnIndicator = isCurrentTurn ? "→ " : "  ";
      const color = isCurrentTurn ? "green" : "white";

      playersContent += `{${color}-fg}${turnIndicator}${prefix}${player.name}: ${player.score}{/}\n`;
    });
    this.playersBox.setContent(playersContent);

    // Render status
    const isYourTurn = this.currentTurn === this.playerId;
    const turnStatus = isYourTurn
      ? "{green-fg}YOUR TURN{/}"
      : "{yellow-fg}Waiting...{/}";
    const matchedCards = this.board.filter((c) => c.isMatched).length;
    const totalCards = this.board.length;
    const progress =
      totalCards > 0 ? Math.floor((matchedCards / totalCards) * 100) : 0;

    this.statusBox.setContent(
      `Turn: ${turnStatus}\n\n` +
        `Progress: ${matchedCards}/${totalCards}\n` +
        `[${progress}%]\n\n` +
        `Controls:\n` +
        `  Arrows: Move\n` +
        `  Space: Flip\n` +
        `  R: Reset\n` +
        `  ESC: Quit`
    );

    this.screen.render();
  }

  private showMessage(message: string, color: string = "white"): void {
    const timestamp = new Date().toLocaleTimeString();
    const currentContent = this.messageBox.getContent();
    const newContent =
      currentContent + `{${color}-fg}[${timestamp}] ${message}{/}\n`;
    this.messageBox.setContent(newContent);
    this.messageBox.setScrollPerc(100);
    this.screen.render();
  }

  private cleanup(): void {
    this.socket.close();
    this.screen.destroy();
    process.exit(0);
  }

  public start(): void {
    this.showMessage("Memory Game CLI Client Started", "cyan");
    this.showMessage(
      "Use arrow keys to navigate, Space to flip cards",
      "white"
    );
  }
}

// Start the CLI client
const client = new MemoryGameCLI();
client.start();
