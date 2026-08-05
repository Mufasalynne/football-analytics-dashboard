import React from 'react';
import { Select, SelectItem } from '@carbon/react';
import './PlayerSelector.scss';

function PlayerSelector({ players, onSelect }) {
  function handleChange(e) {
    onSelect(e.target.value);
  }

  return (
    <div className="player-selector">
      <Select
        id="player-select"
        labelText="Choose a player"
        defaultValue=""
        onChange={handleChange}
      >
        <SelectItem value="" text="Select a player..." />
        {players.map((player) => (
          <SelectItem
            key={player.name}
            value={player.name}
            text={`${player.name} — ${player.club}`}
          />
        ))}
      </Select>
    </div>
  );
}

export default PlayerSelector;
