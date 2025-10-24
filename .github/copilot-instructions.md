# GitHub Copilot Instructions for Multiplayer Memory Game Project

## Project Overview

This is a real-time multiplayer memory matching game built with Node.js, Express, and Socket.IO. Players take turns flipping cards to find matching pairs, competing for the highest score in real-time.

## Technology Stack

- **Backend**: Node.js with Express 5.x and TypeScript
- **Real-time Communication**: Socket.IO for WebSocket connections
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Server**: HTTP server with Socket.IO integration
- **Styling**: Tailwind CSS v4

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

### Frontend

- Use vanilla JavaScript (no frameworks)
- Handle all WebSocket events with proper error handling
- Provide user feedback for all actions (notifications, visual updates)

### CSS

- Use Tailwind CSS utility classes for all styling
- Use Tailwind's built-in responsive classes (sm:, md:, lg:, xl:)
- Leverage Tailwind's color palette and spacing system
- Use flexbox/grid utility classes for layouts (grid grid-cols-4 for card board)
- Add smooth transitions with Tailwind transition classes
- Use Tailwind's backdrop-blur and opacity utilities for glassmorphism effects
- Custom animations can be added in a `<style>` block when needed
- Build CSS with `npm run build:css` or watch with `npm run watch:css`

## Game Logic

### Memory Game Rules

- 4x4 grid with 16 cards (8 matching pairs)
- Players take turns flipping two cards
- If cards match, player scores a point and continues their turn
- If cards don't match, they flip back and turn passes to next player
- Game ends when all pairs are found
- Player with most matches wins

### Card Management

- 8 unique cards with 2 of each (pairs)
- Cards identified by suit (hearts, diamonds, clubs, spades) and value (A, 2-8)
- Each card has a `pairId` to identify matching cards
- Track card states: `isFlipped`, `isMatched`, `position`
- Shuffle board on initialization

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
- `server.js` - Legacy JavaScript version (kept for backwards compatibility)
- `public/index.html` - Single-page application HTML
- `public/game.js` - Client-side game logic
- `public/style.css` - Compiled Tailwind CSS
- `src/style.css` - Tailwind CSS source file
- `tsconfig.json` - TypeScript configuration
- `tailwind.config.js` - Tailwind CSS configuration
- `package.json` - Dependencies and scripts
- `.github/copilot-instructions.md` - This file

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

1. Add event handler in `server.js` with `socket.on('eventName', ...)`
2. Validate player turn and game state
3. Update game state as needed
4. Emit response to client(s) with `io.emit()` or `socket.emit()`
5. Add event listener in client JavaScript
6. Update UI to reflect the action with animations

### Modifying Board Size

1. Update `gameState.boardSize` (must be even number)
2. Adjust card pairs generation logic
3. Update CSS grid-template-columns in `.board`
4. Test with new board dimensions

### Adding Power-ups or Special Cards

1. Add new card types to board initialization
2. Update card flip logic in server to handle special effects
3. Add visual styling for special cards
4. Emit special events for power-up usage
5. Update scoring/turn logic as needed

### Modifying Turn Logic

1. Update turn validation in `flipCard` handler
2. Modify turn rotation logic in no-match scenario
3. Consider bonus turns for matches (already implemented)
4. Update `turnChange` event broadcasting
5. Update client turn display logic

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

## Technology Stack

- **Backend**: Node.js with Express 5.x
- **Real-time Communication**: Socket.IO for WebSocket connections
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Server**: HTTP server with Socket.IO integration

## Code Style and Conventions

### JavaScript

- Use modern ES6+ syntax (const/let, arrow functions, template literals)
- Use async/await for asynchronous operations
- Prefer descriptive variable names (e.g., `cardsRemaining`, `playerHand`)
- Use camelCase for variables and functions
- Add comments for complex game logic

### Node.js/Express

- Use `require()` for module imports (CommonJS)
- Separate concerns: routes, game logic, and WebSocket handlers
- Always handle errors in WebSocket event handlers
- Use meaningful event names for Socket.IO (e.g., `drawCard`, `gameReset`)

### Frontend

- Keep JavaScript in inline `<script>` tags for simplicity
- Use vanilla JavaScript (no frameworks)
- Handle all WebSocket events with proper error handling
- Provide user feedback for all actions (notifications, visual updates)

### CSS

- Use CSS custom properties for theming when beneficial
- Implement responsive design with media queries
- Use flexbox/grid for layouts
- Add smooth transitions and animations for better UX
- Use rgba colors with backdrop-filter for glassmorphism effects
- Use Tailwind CSS utility classes for rapid styling

## Game Logic

### Deck Management

- Standard 52-card deck (4 suits: hearts, diamonds, clubs, spades)
- 13 values per suit: A, 2-10, J, Q, K
- Shuffle deck on initialization and reset
- Track cards drawn to prevent exceeding deck size

### Player Management

- Auto-assign player names on connection (Player 1, Player 2, etc.)
- Track each player's hand (array of card objects)
- Broadcast player updates to all connected clients
- Clean up player data on disconnect

### WebSocket Events

**Server emits:**

- `gameState` - Initial state when player connects
- `playerUpdate` - When player list changes
- `cardDrawn` - When a card is successfully drawn
- `deckEmpty` - When no cards remain
- `gameReset` - When game is reset

**Client emits:**

- `drawCard` - Request to draw a card
- `resetGame` - Request to reset the game

## Architecture Patterns

- Use a centralized `gameState` object to manage game data
- Emit events to specific clients (`socket.emit`) or broadcast (`io.emit`)
- Initialize game state on server start
- Maintain synchronization between server state and client UI

## Best Practices

- Always validate game state before processing player actions
- Prevent drawing cards when deck is empty
- Provide clear visual feedback for all user interactions
- Handle edge cases (disconnections, rapid clicking, etc.)
- Keep the UI responsive and animated
- Test multiplayer functionality with multiple browser windows

## File Structure

- `server.js` - Main server file with Express and Socket.IO setup
- `public/index.html` - Single-page application with embedded CSS and JS
- `package.json` - Dependencies and scripts

## When Adding Features

- Consider multiplayer implications (synchronize state across clients)
- Add appropriate WebSocket events for new actions
- Update both server and client code
- Provide visual feedback in the UI
- Test with multiple connected clients
- Document any new game rules or mechanics

## Common Tasks

### Adding a New Card Action

1. Add event handler in `server.js` with `socket.on('eventName', ...)`
2. Update game state as needed
3. Emit response to client(s)
4. Add event listener in client JavaScript
5. Update UI to reflect the action

### Adding a New UI Element

1. Add HTML structure
2. Style with CSS (maintain consistent design language)
3. Wire up JavaScript event handlers
4. Connect to WebSocket events if needed

### Modifying Game Rules

1. Update `gameState` structure if needed
2. Modify server logic in event handlers
3. Update client-side rendering logic
4. Ensure all clients receive updates via `io.emit()`

## Performance Considerations

- Minimize data sent over WebSocket (only send necessary information)
- Avoid storing full card history if not needed
- Use efficient data structures for player lookup
- Throttle rapid user actions if necessary

## Security Notes

- Validate all client inputs on the server
- Don't trust client-side game state
- Server is the source of truth for game state
- Consider adding rate limiting for actions in production
