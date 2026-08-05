import React from 'react';
import players from './data/players.json';
import PlayerSelector from './components/PlayerSelector';
import './App.scss';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Player Dashboard</h1>
      </header>
      <main>
        <PlayerSelector players={players} />
      </main>
    </div>
  );
}

export default App;
