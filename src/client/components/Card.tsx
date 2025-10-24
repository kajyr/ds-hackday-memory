import React from "react";
import { Card as CardType } from "../types";

interface CardProps {
  card: CardType;
  canFlip: boolean;
  isCurrentPlayerTurn: boolean;
  onFlip: (position: number) => void;
}

export const Card: React.FC<CardProps> = ({
  card,
  canFlip,
  isCurrentPlayerTurn,
  onFlip,
}) => {
  const handleClick = () => {
    if (canFlip && isCurrentPlayerTurn && !card.isFlipped && !card.isMatched) {
      onFlip(card.position);
    }
  };

  const cardClasses = `card rounded-xl ${card.isFlipped ? "flipped" : ""} ${
    card.isMatched ? "matched" : ""
  }`;

  return (
    <div className={cardClasses} onClick={handleClick}>
      <div className="card-back rounded">🂠</div>
      <div className="card-front rounded">
        <img src={card.imageUrl} alt={card.value} />
      </div>
    </div>
  );
};
