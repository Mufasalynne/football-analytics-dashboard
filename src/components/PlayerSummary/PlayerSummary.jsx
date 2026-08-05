import React from 'react';
import { Tile } from '@carbon/react';
import './PlayerSummary.scss';

function formDescription(rating) {
  if (rating == null) return null;
  if (rating >= 8.0) return 'in strong form';
  if (rating >= 6.0) return 'showing consistent form';
  return 'building form';
}

function buildSummary(player) {
  const parts = [];

  // Opening: name + position
  if (player.position) {
    parts.push(`${player.name} is a ${player.position}.`);
  } else {
    parts.push(`${player.name} is a professional footballer.`);
  }

  // Age
  if (player.age != null) {
    parts.push(`They are ${player.age} years old.`);
  }

  // Nationality
  if (player.citizenship) {
    parts.push(`Their nationality is ${player.citizenship}.`);
  }

  // Club
  if (player.club) {
    parts.push(`They currently play for ${player.club}.`);
  }

  // Form rating
  const form = formDescription(player.rating);
  if (form) {
    parts.push(`Based on their form rating of ${player.rating.toFixed(1)}, they are ${form}.`);
  }

  parts.push('This profile is based on the available dataset only.');

  return parts.join(' ');
}

function PlayerSummary({ player }) {
  if (!player) return null;

  return (
    <Tile className="player-summary">
      <p className="player-summary__label">Player Summary</p>
      <p className="player-summary__text">{buildSummary(player)}</p>
      <p className="player-summary__source">
        This summary is based only on the loaded dataset.
      </p>
    </Tile>
  );
}

export default PlayerSummary;
