require('dotenv').config();
const fs = require('fs');
const path = require('path');

const API_KEY = process.env.API_FOOTBALL_KEY;
const BASE_URL = 'https://v3.football.api-sports.io';
const SEASON = 2023;
const PREMIER_LEAGUE_ID = 39;

// Top Premier League teams with their API-Football team IDs
const TEAMS = [
  { id: 50,  name: 'Manchester City' },
  { id: 33,  name: 'Manchester United' },
  { id: 40,  name: 'Liverpool' },
  { id: 42,  name: 'Arsenal' },
  { id: 49,  name: 'Chelsea' },
  { id: 47,  name: 'Tottenham' },
];

const DELAY_MS = 600; // stay comfortably under rate limits

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPlayersForTeam(team) {
  const url = `${BASE_URL}/players?team=${team.id}&season=${SEASON}`;
  const response = await fetch(url, {
    headers: { 'x-apisports-key': API_KEY },
  });

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status} fetching players for ${team.name}: ${response.statusText}`
    );
  }

  const json = await response.json();

  if (json.errors && Object.keys(json.errors).length > 0) {
    const errMsg = JSON.stringify(json.errors);
    throw new Error(`API error for ${team.name}: ${errMsg}`);
  }

  return json.response ?? [];
}

function extractPlayer(entry) {
  const { player, statistics } = entry;

  // Guard: must have statistics
  if (!statistics || statistics.length === 0) return null;

  // Find the Premier League statistics entry specifically
  const plStats = statistics.find(
    (s) => s.league && s.league.id === PREMIER_LEAGUE_ID
  );
  if (!plStats) return null;

  // Parse height — keep only digits (e.g. "183 cm" → 183)
  const heightRaw = player.height ?? '';
  const heightNum = parseInt(heightRaw.replace(/\D/g, ''), 10);

  // Rating is a string like "7.279310" — convert to float
  const ratingRaw = plStats.games?.rating;
  const rating = ratingRaw ? parseFloat(ratingRaw) : null;

  return {
    name:        player.name,
    photo:       player.photo,
    position:    plStats.games?.position ?? null,
    age:         player.age,
    citizenship: player.nationality,
    height:      isNaN(heightNum) ? null : heightNum,
    club:        plStats.team?.name ?? null,
    rating,
  };
}

async function main() {
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    console.error(
      'Error: API_FOOTBALL_KEY is not set. ' +
      'Open .env and replace "your_api_key_here" with your real key.'
    );
    process.exit(1);
  }

  // Ensure output directory exists
  const dataDir = path.join(__dirname, '..', 'src', 'data');
  fs.mkdirSync(dataDir, { recursive: true });

  const allPlayers = [];

  for (const team of TEAMS) {
    console.log(`Fetching players for ${team.name} (team ${team.id}, season ${SEASON})…`);
    try {
      const entries = await fetchPlayersForTeam(team);
      const extracted = entries.map(extractPlayer).filter(Boolean);
      console.log(`  → ${extracted.length} players with Premier League stats`);
      allPlayers.push(...extracted);
    } catch (err) {
      console.error(`  ✗ Failed to fetch ${team.name}: ${err.message}`);
    }

    await delay(DELAY_MS);
  }

  console.log(`\nTotal players fetched (before dedup): ${allPlayers.length}`);

  // Deduplicate by player name — keep first occurrence
  const seen = new Set();
  const uniquePlayers = allPlayers.filter(({ name }) => {
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  });

  console.log(`Players after removing duplicates:    ${uniquePlayers.length}`);

  const outputPath = path.join(dataDir, 'players.json');
  fs.writeFileSync(outputPath, JSON.stringify(uniquePlayers, null, 2));
  console.log(`\n✓ Saved ${uniquePlayers.length} players to ${outputPath}`);
}

main().catch((err) => {
  console.error(`\nUnexpected error: ${err.message}`);
  process.exit(1);
});
