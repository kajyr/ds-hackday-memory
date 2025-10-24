# Memory Game CLI Client

A terminal-based client for the Memory Game with ncurses-like interface using blessed.

## Features

- 🖥️ Terminal-based UI with blessed (ncurses-like)
- ⌨️ Keyboard navigation with arrow keys
- 🎮 Real-time multiplayer gameplay
- 🎨 ASCII art cards with emoji symbols
- 📊 Live player list and scores
- 🎯 Visual turn indicator
- 📜 Message log with timestamps

## Installation

Dependencies are already installed with the main project:

```bash
npm install
```

## Usage

### Start the server first:

```bash
# In one terminal
npm run start:4x4
# or
npm run start:6x6
# or
npm run start:8x8
```

### Then start the CLI client:

```bash
# In another terminal
npm run cli
```

## Controls

- **Arrow Keys** (`←` `↑` `→` `↓`) - Navigate the grid
- **Space** - Flip the selected card
- **R** - Reset the game
- **ESC** or **Ctrl+C** - Quit

## Interface Layout

```
┌─────────────────────────────────┬──────────────┐
│          Game Board             │   Players    │
│                                 ├──────────────┤
│   ┌────┐ ┌────┐ ┌────┐ ┌────┐  │   Status     │
│   │ ?? │ │ 🎃 │ │ ?? │ │ ?? │  │              │
│   └────┘ └────┘ └────┘ └────┘  │              │
│                                 │              │
├─────────────────────────────────┴──────────────┤
│              Messages                          │
└────────────────────────────────────────────────┘
```

### Sections:

1. **Game Board**: Shows the card grid with your current selection highlighted in cyan
2. **Players**: Lists all connected players with their scores
   - `(You)` indicator for your player
   - `→` indicator for current turn
   - Green highlight when it's someone's turn
3. **Status**: Shows turn status, progress, and controls reminder
4. **Messages**: Scrollable log of game events with timestamps

## Card States

- `??` - Face down (covered)
- `🎃` `👻` `🦇` etc. - Face up (revealed) with emoji
- `✓✓` - Matched pairs (in green)

## Selection

The currently selected card is highlighted with a cyan border:

```
╔════╗
║ ?? ║
╚════╝
```

## Tips

- Navigate with arrow keys to move around the board
- Press Space when hovering over a card to flip it
- Watch the turn indicator to see whose turn it is
- The status box shows your current turn status
- All game events appear in the message log at the bottom

## Multiplayer

You can run multiple CLI clients simultaneously! Each client:

- Connects as a separate player
- Can see all other players' actions in real-time
- Takes turns flipping cards
- Sees live score updates

Try opening multiple terminals and running `npm run cli` in each!

## Troubleshooting

### Terminal size too small

If the interface looks broken, try:

1. Maximizing your terminal window
2. Using a terminal with at least 80x24 characters
3. Reducing font size

### Connection issues

Make sure the server is running on port 3000:

```bash
npm start
```

### Emoji not displaying

Some terminals don't support emoji well. The client will still work, but you might see:

- Question marks instead of emoji
- Boxes or other placeholder characters
- Just the first two letters of the card name (e.g., "BA" for bat)

## Development

The CLI client is located in `src/cli/`:

- `client.ts` - Main CLI application with blessed UI
- `types.ts` - TypeScript interfaces shared with the game

To modify the client:

1. Edit `src/cli/client.ts`
2. Restart with `npm run cli` (no build needed, uses ts-node)

## Technical Details

- Built with `blessed` for terminal UI
- Uses `socket.io-client` for real-time communication
- Written in TypeScript
- Runs with `ts-node` for instant execution
