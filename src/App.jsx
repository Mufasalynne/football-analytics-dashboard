import React, { useState } from 'react';
import players from './data/players.json';
import PlayerSelector from './components/PlayerSelector';
import PlayerCard from './components/PlayerCard';
import './App.scss';

function App() {
  const [selectedName, setSelectedName] = useState('');

  const selectedPlayer = players.find((p) => p.name === selectedName) ?? null;

  return (
    <div className="app">
      <header className="app-header">
        <h1>Player Dashboard</h1>
      </header>
      <main>
        <PlayerSelector players={players} onSelect={setSelectedName} />
        <PlayerCard player={selectedPlayer} />
      </main>
    </div>
  );
}

export default App;
