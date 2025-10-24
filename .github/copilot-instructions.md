# GitHub Copilot Instructions for Multiplayer Memory Game Project

## Project Overview

This is a real-time multiplayer memory matching game built with Node.js, Express, Socket.IO, React, and TypeScript. Players take turns flipping cards to find matching pairs, competing for the highest score in real-time.

## Technology Stack

- **Backend**: Node.js with Express 5.x and TypeScript 5.9.3
- **Real-time Communication**: Socket.IO 4.8.1 for WebSocket connections
- **Frontend**: React 19.2.0 with TypeScript
- **Build Tool**: Vite 7.1.12 with @vitejs/plugin-react 5.1.0
- **Styling**: Tailwind CSS v4.1.16 with @tailwindcss/vite plugin
- **Server**: HTTP server with Socket.IO integration

## Code Style and Conventions

### TypeScript (Server)

- Use TypeScript for all server-side code
- Define interfaces for all data structures (Card, Player, GameState, etc.)
- Use strict type checking
- Use modern ES6+ syntax (const/let, arrow functions, template literals)
- Use async/await for asynchronous operations
- Prefer descriptive variable names (e.g., `flippedCards`, `matchedCards`, `currentTurn`)
- Use camelCase for variables and functions
- Add comments for complex game logic
- Compile TypeScript with `npm run build` before running

### Node.js/Express

- Use `require()` for module imports (CommonJS)
- Separate concerns: routes, game logic, and WebSocket handlers
- Always handle errors in WebSocket event handlers
- Use meaningful event names for Socket.IO (e.g., `flipCard`, `matchFound`, `turnChange`)

### Frontend (React + TypeScript)

- Use React functional components with hooks
- Use TypeScript for all client-side code
- Define interfaces for props and state
- Use `useState`, `useEffect`, `useCallback`, `useRef` hooks appropriately
- Avoid putting socket or callback dependencies in useEffect unless necessary
- Use refs for values that shouldn't trigger re-renders (like socket instances)
- Handle all WebSocket events with proper error handling
- Provide user feedback for all actions (notifications, visual updates)
- Keep components modular and reusable

### CSS

- Use Tailwind CSS utility classes for all styling
- Use Tailwind's built-in responsive classes (sm:, md:, lg:, xl:)
- Leverage Tailwind's custom theme colors: cream (#FEFAE0), caramel (#DDA15E), dark-caramel (#BC6C25), olive (#606C38), forest (#283618)
- Use flexbox/grid utility classes for layouts
- Use dynamic grid columns with inline styles when needed (e.g., `style={{ gridTemplateColumns: 'repeat(N, 1fr)' }}`)
- Add smooth transitions with Tailwind transition classes
- Use Tailwind's backdrop-blur and opacity utilities for glassmorphism effects
- Custom animations defined in `src/client/style.css` (flipCard, matchPulse, turnPulse, slideIn)
- Cards use `aspect-ratio: 1` to maintain square shape
- Build CSS automatically with Vite's @tailwindcss/vite plugin

## Game Logic

### Memory Game Rules

- Configurable NxN grid (4x4, 6x6, 8x8, or any perfect square)
- Board size passed as command-line argument: `npm start -- N` or use predefined scripts
- Players take turns flipping two cards
- If cards match (same image), player scores a point and continues their turn
- If cards don't match, they flip back and turn passes to next player
- Game ends when all pairs are found
- Player with most matches wins

### Card Management

- 16 unique Halloween-themed images (bat, broom, cat, cauldron, ghost, hat, house, moon, owl, pumpkin, spider, sweet, tomb, web, witch, zombie)
- Cards automatically reuse images if board requires more pairs than available images
- **Matching logic**: Cards match based on their image (suit/value), NOT on pairId
- This allows any two cards with the same image to match, even if from different pair generations
- Each card has: `suit`, `value`, `id`, `pairId`, `imageUrl`, `position`, `isFlipped`, `isMatched`
- Track card states: `isFlipped`, `isMatched`, `position`
- Shuffle board on initialization using Fisher-Yates algorithm

### Board Size Configuration

- Board size must be a perfect square (4, 16, 36, 64, 100, etc.)
- Board size must be even (to create pairs)
- Validation function `getValidBoardSize()` enforces these rules
- Command-line usage: `npm start -- 4` for 4x4, `npm start -- 6` for 6x6, etc.
- Predefined scripts: `npm run start:4x4`, `npm run start:6x6`, `npm run start:8x8`
- Grid columns calculated dynamically: `gridSize = Math.sqrt(board.length)`

### Player Management

- Auto-assign player names on connection (Player 1, Player 2, etc.)
- Track each player's score (number of matches found)
- Turn-based gameplay with `currentTurn` tracking
- Automatically rotate turns after non-matching flips
- Clean up player data on disconnect and reassign turn if needed

### WebSocket Events

**Server emits:**

- `gameState` - Initial board state when player connects
- `playerUpdate` - When player list or scores change
- `cardFlipped` - When a card is flipped (broadcast to all)
- `matchFound` - When two cards match
- `noMatch` - When two cards don't match (flip back)
- `turnChange` - When turn passes to next player
- `gameComplete` - When all pairs are found (announce winner)
- `gameReset` - When game is reset
- `error` - When player attempts invalid action

**Client emits:**

- `flipCard` - Request to flip a card (includes position)
- `resetGame` - Request to reset the game

## Architecture Patterns

- Use a centralized `gameState` object to manage game data
- Emit events to specific clients (`socket.emit`) or broadcast (`io.emit`)
- Server validates all game actions (turn checking, card state)
- Maintain synchronization between server state and client UI
- Use timeouts for card flip animations (1s for match, 1.5s for no match)

## Best Practices

- Validate it's player's turn before allowing card flips
- Prevent flipping already flipped or matched cards
- Limit to 2 flipped cards at a time
- Use visual indicators for current turn (pulsing animation)
- Provide clear feedback for matches, mismatches, and turn changes
- Handle edge cases (disconnections, rapid clicking)
- Keep the UI responsive with smooth animations
- Test multiplayer functionality with multiple browser windows

## File Structure

- `src/server.ts` - Main server file with Express and Socket.IO setup (TypeScript)
- `dist/server.js` - Compiled JavaScript from TypeScript
- `src/client/` - React application source
  - `App.tsx` - Main React component with Socket.IO connection
  - `main.tsx` - React entry point (no StrictMode to prevent double socket connections)
  - `index.html` - HTML template for Vite
  - `style.css` - Tailwind CSS source with custom animations
  - `types/index.ts` - TypeScript interfaces (Card, Player, MessageType)
  - `components/` - React components
    - `Card.tsx` - Individual card component
    - `GameBoard.tsx` - Board grid with dynamic columns
    - `PlayerList.tsx` - Players list with scores and turn indicator
    - `Message.tsx` - Toast notification component
- `public/` - Built static files served by Express
  - `index.html` - Built HTML
  - `images/` - Halloween card images (16 PNGs)
  - `assets/` - Built JS & CSS from Vite
- `tsconfig.json` - TypeScript config for server (excludes src/client)
- `tsconfig.client.json` - TypeScript config for React client
- `tsconfig.node.json` - TypeScript config for Vite
- `vite.config.ts` - Vite configuration with React and Tailwind plugins
- `package.json` - Dependencies and scripts
- `.github/copilot-instructions.md` - This file
- `README.md` - Project documentation

## When Adding Features

- Consider turn-based implications (only current player can act)
- Ensure state synchronization across all clients
- Add appropriate WebSocket events for new actions
- Update both server and client code
- Provide visual feedback in the UI
- Test with multiple connected clients
- Document any new game rules or mechanics

## Common Tasks

### Adding a New Card Action

1. Add event handler in `src/server.ts` with `socket.on('eventName', ...)`
2. Validate player turn and game state
3. Update game state as needed
4. Emit response to client(s) with `io.emit()` or `socket.emit()`
5. Add event listener in `src/client/App.tsx` inside the useEffect
6. Update UI to reflect the action with animations
7. Rebuild with `npm run build`

### Modifying Board Size

1. Change default in `src/server.ts` or pass command-line argument
2. Board size validation happens automatically via `getValidBoardSize()`
3. Images are reused automatically if needed (modulo operation)
4. Grid columns calculated automatically in `GameBoard.tsx`
5. Cards maintain square aspect ratio via CSS `aspect-ratio: 1`

### Adding New Images

1. Add PNG files to `public/images/` directory
2. Add image names to `imageNames` array in `initializeBoard()` function
3. Images will be used in order, cycling if board needs more pairs

### Fixing Socket.IO Connection Issues

1. Ensure useEffect in `App.tsx` has minimal dependencies (ideally empty array `[]`)
2. Remove `React.StrictMode` in `main.tsx` to prevent double mounting
3. Use `socketRef.current` instead of state for values that shouldn't trigger re-renders
4. Always include cleanup function: `return () => socket.close();`
5. Check server logs for repeated connect/disconnect patterns

### Adding Power-ups or Special Cards

1. Add new card types to board initialization
2. Update card flip logic in server to handle special effects
3. Add visual styling for special cards
4. Emit special events for power-up usage
5. Update scoring/turn logic as needed

## Build and Development

### Building the Project

```bash
# Build both TypeScript server and React client
npm run build

# Start server with default 4x4 board
npm start

# Start with specific board size
npm start -- 6          # 6x6 board
npm run start:4x4       # 4x4 board
npm run start:6x6       # 6x6 board
npm run start:8x8       # 8x8 board
```

### Development Workflow

1. Make changes to `src/server.ts` or `src/client/**`
2. Run `npm run build` to compile TypeScript and build React app
3. Server: TypeScript compiles to `dist/server.js`
4. Client: Vite builds to `public/index.html` and `public/assets/`
5. Start server with `npm start` or `npm run start:NxN`
6. Access game at http://localhost:3000

### Key npm Scripts

- `npm run build` - Build both server (tsc) and client (vite)
- `npm start` - Run TypeScript server with ts-node
- `npm run start:4x4` - Start with 4x4 board
- `npm run start:6x6` - Start with 6x6 board
- `npm run start:8x8` - Start with 8x8 board
- `npm run watch` - Vite dev server for client hot reload

## Performance Considerations

- Minimize data sent over WebSocket (only send necessary card data)
- Use efficient data structures for board lookup (array with position index)
- Throttle rapid card clicks on client side (`canFlip` flag)
- Clean up timers and animations properly
- Optimize re-renders of board (only update changed cards if needed)

## Security Notes

- Validate all client inputs on the server
- Verify player turn before processing flip actions
- Don't trust client-side game state
- Server is the source of truth for all game state
- Consider adding rate limiting for actions in production
- Validate card positions to prevent out-of-bounds access

## UI/UX Guidelines

- Use card flip animations (CSS transform rotateY)
- Pulse animation for active player's turn
- Color coding: Green for current player, highlight for active turn
- Show clear turn indicators
- Toast notifications for all major events
- Smooth transitions for all state changes
- Responsive design for mobile and desktop
- Accessibility: Ensure keyboard navigation works

## Performance Considerations
