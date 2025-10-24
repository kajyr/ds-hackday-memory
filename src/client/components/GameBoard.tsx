import React from "react";
import { Card as CardType } from "../types";
import { Card } from "./Card";

interface GameBoardProps {
  board: CardType[];
  canFlip: boolean;
  isCurrentPlayerTurn: boolean;
  onFlip: (position: number) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  canFlip,
  isCurrentPlayerTurn,
  onFlip,
}) => {
  return (
    <div
      className="grid grid-cols-4 gap-4 max-w-[600px] mx-auto"
      id="gameBoard"
    >
      {board.map((card) => (
        <Card
          key={card.position}
          card={card}
          canFlip={canFlip}
          isCurrentPlayerTurn={isCurrentPlayerTurn}
          onFlip={onFlip}
        />
      ))}
    </div>
  );
};
