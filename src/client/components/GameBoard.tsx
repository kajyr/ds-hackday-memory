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
  // Calculate grid size dynamically based on board length
  const gridSize = Math.sqrt(board.length);
  const isValidSquare = Number.isInteger(gridSize);

  if (!isValidSquare) {
    console.error("Board size must be a perfect square!");
    return (
      <div className="text-red-500">Error: Invalid board configuration</div>
    );
  }

  return (
    <div
      className="grid gap-4 max-w-[600px] mx-auto"
      style={{
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
      }}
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
