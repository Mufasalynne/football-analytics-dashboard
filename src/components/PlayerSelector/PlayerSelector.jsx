import React, { useState } from 'react';
import { Select, SelectItem } from '@carbon/react';
import './PlayerSelector.scss';

function PlayerSelector({ players }) {
  const [selectedName, setSelectedName] = useState('');

  function handleChange(e) {
    setSelectedName(e.target.value);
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

      {selectedName && (
        <p className="player-selector__confirmation">
          Selected: <strong>{selectedName}</strong>
        </p>
      )}
    </div>
  );
}

export default PlayerSelector;
