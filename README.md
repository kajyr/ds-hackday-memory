# 🎃 Memory Game 👻

A real-time multiplayer memory matching game built with Node.js, Express, Socket.IO, React, and TypeScript.

## Features

- 🎮 Real-time multiplayer gameplay
- 🃏 Configurable board sizes (4x4, 6x6, 8x8, or custom)
- 🎨 Halloween-themed cards
- 🏆 Score tracking
- 🔄 Turn-based gameplay
- ⚡ Built with React + TypeScript + Vite
- 🖥️ **NEW**: Terminal CLI client with ncurses-like interface

![demo](./docs/demo.gif)

## Installation

```bash
npm install
```

## Building

Build both the client (React) and server (TypeScript):

```bash
npm run build
```

## Running the Server

### With predefined board sizes:

```bash
# 4x4 board (16 cards, 8 pairs) - Default
npm run start:4x4

# 6x6 board (36 cards, 18 pairs)
npm run start:6x6

# 8x8 board (64 cards, 32 pairs)
npm run start:8x8
```

### With custom board size:

```bash
# Custom NxN board (e.g., 5x5)
npm start -- 5

# Example: 10x10 board (100 cards, 50 pairs)
npm start -- 10
```

The board size must be:

- A perfect square (4x4, 6x6, 8x8, etc.)
- Even number of total cards (for pairs)

## Game Rules

1. Players take turns flipping two cards
2. If the cards match, the player scores a point and continues their turn
3. If the cards don't match, they flip back and the turn passes to the next player
4. The game ends when all pairs are found
5. The player with the most matches wins

## Technology Stack

- **Backend**: Node.js, Express 5.x, TypeScript
- **Real-time**: Socket.IO
- **Frontend (Web)**: React 19, TypeScript
- **Frontend (CLI)**: Blessed (ncurses-like terminal UI)
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS v4

## Development

Start development server:

```bash
npm run dev
```

Watch mode for client changes:

```bash
npm run watch
```

## Project Structure

```
hackday/
├── src/
│   ├── server.ts              # TypeScript server with Socket.IO
│   ├── cli/                   # Terminal CLI client
│   │   ├── client.ts          # Blessed-based CLI interface
│   │   ├── types.ts           # TypeScript interfaces
│   │   └── README.md          # CLI documentation
│   └── client/
│       ├── App.tsx            # Main React component
│       ├── main.tsx           # React entry point
│       ├── index.html         # HTML template
│       ├── style.css          # Tailwind CSS
│       ├── types/
│       │   └── index.ts       # TypeScript interfaces
│       └── components/
│           ├── Card.tsx       # Card component
│           ├── GameBoard.tsx  # Board grid component
│           ├── PlayerList.tsx # Players and scores
│           └── Message.tsx    # Toast notifications
├── public/
│   ├── index.html             # Built HTML
│   ├── images/                # Halloween card images
│   └── assets/                # Built JS & CSS
├── dist/
│   └── server.js              # Compiled server
└── package.json
```

## Available Images

The game includes 16 Halloween-themed images:

- bat, broom, cat, cauldron, ghost, hat, house, moon
- owl, pumpkin, spider, sweet, tomb, web, witch, zombie

**Note**: The game automatically reuses images if the board size requires more pairs than available images. For example:

- 4x4 board (8 pairs) uses 8 different images
- 6x6 board (18 pairs) uses all 16 images + reuses 2 images
- 8x8 board (32 pairs) uses each image twice
- 10x10 board (50 pairs) uses each image 3+ times

**Important**: Cards match based on their image, not on pair IDs. This means that any two cards showing the same image will match, even if they were generated from different pairs. This makes the game work seamlessly with any board size!

## Matching Logic

The game matches cards based on their visual appearance (the image/suit), not on internal pair IDs. This means:

- ✅ Two "bat" cards will always match, regardless of when they were generated
- ✅ Works perfectly with image reuse for large boards
- ✅ Intuitive gameplay: if it looks the same, it matches!

## License

ISC

## Palette

https://coolors.co/palette/606c38-283618-fefae0-dda15e-bc6c25
