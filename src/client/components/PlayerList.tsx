import React from "react";
import { Player } from "../types";

interface PlayerListProps {
  players: Player[];
  playerId: string;
  currentTurn: string | null;
}

export const PlayerList: React.FC<PlayerListProps> = ({
  players,
  playerId,
  currentTurn,
}) => {
  return (
    <div className="mb-5">
      <h3 className="mb-4 text-xl">
        Players (<span id="playerCount">{players.length}</span>)
      </h3>
      <div id="playersList">
        {players.map((player) => {
          const isCurrentPlayer = player.id === playerId;
          const isActiveTurn = player.id === currentTurn;

          const playerClasses = `player ${
            isCurrentPlayer ? "current-player" : ""
          } ${isActiveTurn ? "active-turn" : ""}`;

          return (
            <div key={player.id} className={playerClasses}>
              <div className="player-info">
                <span className="player-name">
                  {player.name}
                  {isCurrentPlayer ? " (You)" : ""}
                </span>
                <span className="player-score">⭐ {player.score}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
