const socket = io();
let playerId = null;
let currentTurn = null;
let board = [];
let canFlip = true;

const connectionStatus = document.getElementById("connectionStatus");
const currentTurnDisplay = document.getElementById("currentTurnDisplay");
const gameBoardEl = document.getElementById("gameBoard");
const playersListEl = document.getElementById("playersList");
const playerCountEl = document.getElementById("playerCount");
const resetButton = document.getElementById("resetButton");

const suitSymbols = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

// Connection status
socket.on("connect", () => {
  connectionStatus.textContent = "Connected";
  connectionStatus.className = "connection-status connected";
  showMessage("Connected to server!");
});

socket.on("disconnect", () => {
  connectionStatus.textContent = "Disconnected";
  connectionStatus.className = "connection-status disconnected";
});

// Receive initial game state
socket.on("gameState", (data) => {
  playerId = data.playerId;
  board = data.board;
  currentTurn = data.currentTurn;
  renderBoard();
  updateTurnDisplay();
});

// Update player list
socket.on("playerUpdate", (data) => {
  playersListEl.innerHTML = "";
  playerCountEl.textContent = data.players.length;
  currentTurn = data.currentTurn;

  data.players.forEach((player) => {
    const playerDiv = document.createElement("div");
    const isCurrentPlayer = player.id === playerId;
    const isActiveTurn = player.id === currentTurn;

    playerDiv.className = "player";
    if (isCurrentPlayer) playerDiv.classList.add("current-player");
    if (isActiveTurn) playerDiv.classList.add("active-turn");

    playerDiv.innerHTML = `
            <div class="player-info">
                <span class="player-name">${player.name}${
      isCurrentPlayer ? " (You)" : ""
    }</span>
                <span class="player-score">⭐ ${player.score}</span>
            </div>
        `;
    playersListEl.appendChild(playerDiv);
  });

  updateTurnDisplay();
});

// Card flipped
socket.on("cardFlipped", (data) => {
  const card = board.find((c) => c.position === data.position);
  if (card) {
    card.isFlipped = true;
    renderBoard();
  }
});

// Match found
socket.on("matchFound", (data) => {
  canFlip = true;
  data.positions.forEach((pos) => {
    const card = board.find((c) => c.position === pos);
    if (card) {
      card.isMatched = true;
    }
  });
  renderBoard();

  if (data.playerId === playerId) {
    showMessage("🎉 You found a match!", "success");
  } else {
    showMessage("Match found!", "info");
  }
});

// No match
socket.on("noMatch", (data) => {
  setTimeout(() => {
    canFlip = true;
    data.positions.forEach((pos) => {
      const card = board.find((c) => c.position === pos);
      if (card) {
        card.isFlipped = false;
      }
    });
    renderBoard();
  }, 100);
});

// Turn change
socket.on("turnChange", (data) => {
  currentTurn = data.currentTurn;
  updateTurnDisplay();
});

// Game complete
socket.on("gameComplete", (data) => {
  showMessage(
    `🏆 ${data.winner.name} wins with ${data.winner.score} points!`,
    "success"
  );
});

// Game reset
socket.on("gameReset", (data) => {
  board = data.board;
  currentTurn = data.currentTurn;
  canFlip = true;
  renderBoard();
  updateTurnDisplay();
  showMessage("Game has been reset!", "info");
});

// Error handling
socket.on("error", (data) => {
  showMessage(data.message, "warning");
});

// Render game board
function renderBoard() {
  gameBoardEl.innerHTML = "";

  board.forEach((card) => {
    const cardEl = document.createElement("div");
    cardEl.className = `card ${card.suit}`;

    if (card.isFlipped) {
      cardEl.classList.add("flipped");
    }
    if (card.isMatched) {
      cardEl.classList.add("matched");
    }

    cardEl.innerHTML = `
            <div class="card-back">🂠</div>
            <div class="card-front">
                <div class="card-value">${card.value}</div>
                <div class="card-suit">${suitSymbols[card.suit]}</div>
            </div>
        `;

    cardEl.addEventListener("click", () => {
      if (
        canFlip &&
        currentTurn === playerId &&
        !card.isFlipped &&
        !card.isMatched
      ) {
        socket.emit("flipCard", { position: card.position });
        canFlip = false;
        setTimeout(() => {
          canFlip = true;
        }, 600);
      }
    });

    gameBoardEl.appendChild(cardEl);
  });
}

// Update turn display
function updateTurnDisplay() {
  if (!currentTurn) {
    currentTurnDisplay.textContent = "Waiting for players...";
    return;
  }

  if (currentTurn === playerId) {
    currentTurnDisplay.textContent = "🎯 Your Turn!";
    currentTurnDisplay.style.background = "rgba(76, 175, 80, 0.5)";
    currentTurnDisplay.classList.add("bg-olive");
    currentTurnDisplay.classList.remove("bg-cream");
  } else {
    const currentPlayer = Array.from(playersListEl.children).find((el) =>
      el.classList.contains("active-turn")
    );
    const playerName = currentPlayer
      ? currentPlayer.querySelector(".player-name").textContent
      : "Another player";
    currentTurnDisplay.textContent = `Waiting for ${playerName}...`;
    currentTurnDisplay.classList.remove("bg-olive");
    currentTurnDisplay.classList.add("bg-cream");
  }
}

// Reset game
resetButton.addEventListener("click", () => {
  socket.emit("resetGame");
});

// Show message notification
function showMessage(text, type = "success") {
  const message = document.createElement("div");
  message.className = "message";
  message.textContent = text;

  if (type === "warning") {
    message.style.background = "rgba(255, 152, 0, 0.9)";
  } else if (type === "info") {
    message.style.background = "rgba(33, 150, 243, 0.9)";
  }

  document.body.appendChild(message);

  setTimeout(() => {
    message.style.animation = "slideIn 0.3s ease-out reverse";
    setTimeout(() => message.remove(), 300);
  }, 3000);
}
