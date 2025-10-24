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

export type MessageType = "success" | "warning" | "info";
