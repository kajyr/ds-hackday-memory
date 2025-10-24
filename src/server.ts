import express, { Request, Response } from "express";
import path from "path";
import { createServer } from "http";
import { Server, Socket } from "socket.io";

const app = express();
const server = createServer(app);
const io = new Server(server);
const PORT = 3000;

// Type definitions
interface Card {
  suit: string;
  value: string;
  id: string;
  pairId: number;
  imageUrl: string;
  position: number;
  isFlipped: boolean;
  isMatched: boolean;
}

interface Player {
  id: string;
  name: string;
  score: number;
}

interface GameState {
  players: Record<string, Player>;
  board: Card[];
  flippedCards: number[];
  matchedCards: number[];
  currentTurn: string | null;
  boardSize: number;
}

interface FlipCardData {
  position: number;
}

// Serve static files from the 'public' directory
app.use(express.static("public"));

// Route for the home page
app.get("/", (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

// Validate and set board size (must be a perfect square and even for pairs)
function getValidBoardSize(size: number): number {
  const sqrt = Math.sqrt(size);
  if (!Number.isInteger(sqrt)) {
    throw new Error(
      "Board size must be a perfect square (4, 16, 36, 64, etc.)"
    );
  }
  if (size % 2 !== 0) {
    throw new Error("Board size must be even to create pairs");
  }
  return size;
}

// Get board side length from command line argument or use default
// Usage: npm start -- 4 (for 4x4 grid)
//        npm start -- 6 (for 6x6 grid)
//        npm start -- 8 (for 8x8 grid)
const args = process.argv.slice(2);
const sideLength = args.length > 0 ? parseInt(args[0], 10) : 4; // Default to 4x4
const boardSize = sideLength * sideLength;

console.log(
  `Starting game with ${sideLength}x${sideLength} board (${boardSize} cards, ${
    boardSize / 2
  } pairs)`
);

// Game state
const gameState: GameState = {
  players: {},
  board: [],
  flippedCards: [],
  matchedCards: [],
  currentTurn: null,
  boardSize: getValidBoardSize(boardSize),
};

// Initialize board with pairs of cards
function initializeBoard(): void {
  const imageNames = [
    "bat",
    "broom",
    "cat",
    "caulderon",
    "ghost",
    "hat",
    "house",
    "moon",
    "owl",
    "pumpkin",
    "spider",
    "sweet",
    "tomb",
    "web",
    "witch",
    "zombie",
  ];
  const cards: Omit<Card, "position" | "isFlipped" | "isMatched">[] = [];
  const pairsNeeded = gameState.boardSize / 2;

  console.log(
    `Creating ${pairsNeeded} pairs from ${imageNames.length} available images`
  );

  // Create pairs of cards, reusing images if we need more pairs than available images
  for (let i = 0; i < pairsNeeded; i++) {
    // Use modulo to cycle through images if we need more pairs than available
    const imageIndex = i % imageNames.length;
    const imageName = imageNames[imageIndex];
    const imageUrl = `/images/${imageName}.png`;
    const cardId = `card-${i}`;

    // Add two cards with the same value (pair)
    cards.push({
      suit: imageName,
      value: imageName,
      id: cardId,
      pairId: i,
      imageUrl,
    });
    cards.push({
      suit: imageName,
      value: imageName,
      id: cardId,
      pairId: i,
      imageUrl,
    });
  }

  // Shuffle cards
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  // Assign position indices
  gameState.board = cards.map((card, index) => ({
    ...card,
    position: index,
    isFlipped: false,
    isMatched: false,
  }));

  gameState.flippedCards = [];
  gameState.matchedCards = [];
}

initializeBoard();

// WebSocket connection handling
io.on("connection", (socket: Socket) => {
  console.log(`Player connected: ${socket.id}`);

  // Add player to game
  gameState.players[socket.id] = {
    id: socket.id,
    name: `Player ${Object.keys(gameState.players).length + 1}`,
    score: 0,
  };

  // Set current turn if not set
  if (!gameState.currentTurn) {
    gameState.currentTurn = socket.id;
  }

  // Send current game state to the new player
  socket.emit("gameState", {
    playerId: socket.id,
    board: gameState.board,
    currentTurn: gameState.currentTurn,
  });

  // Broadcast player list to all clients
  io.emit("playerUpdate", {
    players: Object.values(gameState.players).map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
    })),
    currentTurn: gameState.currentTurn,
  });

  // Handle card flip
  socket.on("flipCard", (data: FlipCardData) => {
    const { position } = data;

    // Validate it's the player's turn
    if (gameState.currentTurn !== socket.id) {
      socket.emit("error", { message: "It's not your turn!" });
      return;
    }

    // Validate card position
    if (position < 0 || position >= gameState.board.length) {
      return;
    }

    const card = gameState.board[position];

    // Check if card is already flipped or matched
    if (card.isFlipped || card.isMatched) {
      return;
    }

    // Check if already two cards are flipped
    if (gameState.flippedCards.length >= 2) {
      return;
    }

    // Flip the card
    card.isFlipped = true;
    gameState.flippedCards.push(position);

    // Broadcast card flip to all players
    io.emit("cardFlipped", {
      position,
      card: { suit: card.suit, value: card.value, id: card.id },
    });

    // Check for match if two cards are flipped
    if (gameState.flippedCards.length === 2) {
      const [pos1, pos2] = gameState.flippedCards;
      const card1 = gameState.board[pos1];
      const card2 = gameState.board[pos2];

      // Match if the images are the same (suit/value), not just pairId
      // This allows reused images to match even if they have different pairIds
      if (card1.suit === card2.suit && card1.value === card2.value) {
        // Match found!
        setTimeout(() => {
          card1.isMatched = true;
          card2.isMatched = true;
          gameState.matchedCards.push(pos1, pos2);
          gameState.flippedCards = [];

          // Award point to current player
          if (gameState.players[socket.id]) {
            gameState.players[socket.id].score++;
          }

          io.emit("matchFound", {
            positions: [pos1, pos2],
            playerId: socket.id,
          });

          // Broadcast updated scores
          io.emit("playerUpdate", {
            players: Object.values(gameState.players).map((p) => ({
              id: p.id,
              name: p.name,
              score: p.score,
            })),
            currentTurn: gameState.currentTurn,
          });

          // Check if game is complete
          if (gameState.matchedCards.length === gameState.board.length) {
            const winner = Object.values(gameState.players).reduce((max, p) =>
              p.score > max.score ? p : max
            );
            io.emit("gameComplete", { winner });
          }
        }, 1000);
      } else {
        // No match - flip cards back after delay
        setTimeout(() => {
          card1.isFlipped = false;
          card2.isFlipped = false;

          io.emit("noMatch", {
            positions: [pos1, pos2],
          });

          gameState.flippedCards = [];

          // Switch turn to next player
          const playerIds = Object.keys(gameState.players);
          const currentIndex = playerIds.indexOf(gameState.currentTurn!);
          const nextIndex = (currentIndex + 1) % playerIds.length;
          gameState.currentTurn = playerIds[nextIndex];

          console.log("no match", gameState);

          io.emit("turnChange", {
            currentTurn: gameState.currentTurn,
          });
        }, 1500);
      }
    }
  });

  // Handle reset game
  socket.on("resetGame", () => {
    initializeBoard();

    // Reset all player scores
    Object.keys(gameState.players).forEach((playerId) => {
      gameState.players[playerId].score = 0;
    });

    // Reset turn to first player
    const playerIds = Object.keys(gameState.players);
    gameState.currentTurn = playerIds.length > 0 ? playerIds[0] : null;

    // Broadcast reset to all players
    io.emit("gameReset", {
      board: gameState.board,
      currentTurn: gameState.currentTurn,
    });

    io.emit("playerUpdate", {
      players: Object.values(gameState.players).map((p) => ({
        id: p.id,
        name: p.name,
        score: p.score,
      })),
      currentTurn: gameState.currentTurn,
    });
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log(`Player disconnected: ${socket.id}`);
    delete gameState.players[socket.id];

    // Update turn if disconnected player was current
    if (gameState.currentTurn === socket.id) {
      const playerIds = Object.keys(gameState.players);
      gameState.currentTurn = playerIds.length > 0 ? playerIds[0] : null;
    }

    // Broadcast updated player list
    io.emit("playerUpdate", {
      players: Object.values(gameState.players).map((p) => ({
        id: p.id,
        name: p.name,
        score: p.score,
      })),
      currentTurn: gameState.currentTurn,
    });
  });
});

// Start the server
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
