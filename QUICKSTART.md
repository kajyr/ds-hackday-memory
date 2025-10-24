# Quick Start Guide

## Running the Memory Game

### Option 1: Web Browser Client

1. **Start the server:**

   ```bash
   npm run start:4x4
   ```

2. **Open your browser:**
   - Go to http://localhost:3000
   - Open multiple tabs to play with multiple players!

### Option 2: Terminal CLI Client

1. **Start the server:**

   ```bash
   npm run start:4x4
   ```

2. **In a new terminal, start the CLI client:**

   ```bash
   npm run cli
   ```

3. **Play using keyboard:**
   - Arrow keys to navigate
   - Space to flip cards
   - R to reset
   - ESC to quit

### Option 3: Mixed (Web + CLI)

You can mix web and CLI clients! Try:

1. **Terminal 1:** Start server

   ```bash
   npm run start:6x6
   ```

2. **Terminal 2:** Start CLI client

   ```bash
   npm run cli
   ```

3. **Browser:** Open http://localhost:3000

All clients play together in real-time! 🎮

## Different Board Sizes

```bash
# Small game (4x4, 16 cards, 8 pairs)
npm run start:4x4

# Medium game (6x6, 36 cards, 18 pairs)
npm run start:6x6

# Large game (8x8, 64 cards, 32 pairs)
npm run start:8x8

# Custom size (e.g., 10x10)
npm start -- 10
```

## Demo Scenario

Want to test multiplayer? Try this:

1. **Terminal 1:**

   ```bash
   npm run start:4x4
   ```

2. **Terminal 2:**

   ```bash
   npm run cli
   ```

3. **Terminal 3:**

   ```bash
   npm run cli
   ```

4. **Browser:** Open http://localhost:3000

Now you have 3 CLI players and 1 web player all competing! 🏆

## CLI Client Features

- ✨ Beautiful ASCII art interface
- 🎮 Full keyboard navigation
- 🎨 Emoji cards (🎃 👻 🦇 etc.)
- 📊 Live player list and scores
- 📜 Scrollable message log
- 🎯 Visual turn indicator
- 🖥️ Works in any terminal

## Tips

- **CLI looks weird?** Try maximizing your terminal window
- **Can't see emoji?** Some terminals don't support them well - the game still works!
- **Server not responding?** Make sure port 3000 is free: `lsof -ti :3000 | xargs kill -9`
- **Want to reset?** Press R in CLI or click Reset in browser

## Have Fun! 🎃👻

Enjoy the spooky memory game!
