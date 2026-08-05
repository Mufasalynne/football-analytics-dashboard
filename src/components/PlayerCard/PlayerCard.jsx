import React from 'react';
import { Tile } from '@carbon/react';
import './PlayerCard.scss';

const MISSING = '—';

function stat(label, value) {
  return (
    <li className="player-card__stat">
      <span className="player-card__label">{label}</span>
      <span className="player-card__value">{value ?? MISSING}</span>
    </li>
  );
}

function PlayerCard({ player }) {
  if (!player) return null;

  const rating = player.rating != null
    ? `${player.rating.toFixed(1)} / 10`
    : MISSING;

  return (
    <Tile className="player-card">
      {player.photo && (
        <div className="player-card__photo-wrap">
          <img
            className="player-card__photo"
            src={player.photo}
            alt={player.name}
          />
        </div>
      )}

      <h2 className="player-card__name">{player.name}</h2>

      <ul className="player-card__stats">
        {stat('Position',    player.position)}
        {stat('Age',         player.age)}
        {stat('Nationality', player.citizenship)}
        {stat('Club',        player.club)}
        {stat('Form rating', rating)}
      </ul>
    </Tile>
  );
}

export default PlayerCard;
