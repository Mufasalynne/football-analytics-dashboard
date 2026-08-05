import React, { useState } from 'react';
import {
  Header,
  HeaderName,
  HeaderNavigation,
  HeaderMenuItem,
  Content,
  Button,
} from '@carbon/react';
import players from './data/players.json';
import PlayerSelector from './components/PlayerSelector';
import PlayerCard from './components/PlayerCard';
import PlayerSummary from './components/PlayerSummary';
import FormationBoard from './components/FormationBoard';
import { generateRandomTeam } from './utils/teamGenerator';
import './App.scss';

const PAGES = { BROWSER: 'browser', FORMATION: 'formation' };

function App() {
  const [page,          setPage]          = useState(PAGES.BROWSER);
  const [selectedName,  setSelectedName]  = useState('');
  const [team,          setTeam]          = useState([]);

  const selectedPlayer = players.find((p) => p.name === selectedName) ?? null;

  return (
    <>
      <Header aria-label="Player Dashboard">
        <HeaderName prefix="">&nbsp;Player Dashboard</HeaderName>
        <HeaderNavigation aria-label="Main navigation">
          <HeaderMenuItem
            isCurrentPage={page === PAGES.BROWSER}
            onClick={() => setPage(PAGES.BROWSER)}
          >
            Player Browser
          </HeaderMenuItem>
          <HeaderMenuItem
            isCurrentPage={page === PAGES.FORMATION}
            onClick={() => setPage(PAGES.FORMATION)}
          >
            Team Formation
          </HeaderMenuItem>
        </HeaderNavigation>
      </Header>

      <Content className="app-content">
        {page === PAGES.BROWSER && (
          <div className="app-page">
            <PlayerSelector players={players} onSelect={setSelectedName} />
            <PlayerCard player={selectedPlayer} />
            <PlayerSummary player={selectedPlayer} />
          </div>
        )}

        {page === PAGES.FORMATION && (
          <div className="app-page app-page--formation">
            <h2 className="app-page__heading">Team Formation Visualizer</h2>
            <Button
              kind="primary"
              onClick={() => setTeam(generateRandomTeam(players))}
            >
              Generate Random Team
            </Button>
            <div className="app-formation-board">
              <FormationBoard players={team} />
            </div>
          </div>
        )}
      </Content>
    </>
  );
}

export default App;
