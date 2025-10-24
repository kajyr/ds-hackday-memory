// Types for CLI client
export interface Card {
  suit: string;
  value: string;
  id: string;
  pairId: number;
  imageUrl: string;
  position: number;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface Player {
  id: string;
  name: string;
  score: number;
}

export interface GameState {
  playerId: string;
  board: Card[];
  currentTurn: string | null;
}

export interface PlayerUpdate {
  players: Player[];
  currentTurn: string | null;
}
