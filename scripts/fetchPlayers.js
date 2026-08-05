require('dotenv').config();
const fs   = require('fs');
const path = require('path');

const API_KEY           = process.env.API_FOOTBALL_KEY;
const BASE_URL          = 'https://v3.football.api-sports.io';
const SEASON            = 2023;
const PREMIER_LEAGUE_ID = 39;

// Top Premier League teams — API-Football team IDs
const TEAMS = [
  { id: 50, name: 'Manchester City'    },
  { id: 33, name: 'Manchester United'  },
  { id: 40, name: 'Liverpool'          },
  { id: 42, name: 'Arsenal'            },
  { id: 49, name: 'Chelsea'            },
  { id: 47, name: 'Tottenham'          },
];

const DELAY_MS = 600; // > 500 ms to stay within free-plan rate limits

// ─── helpers ────────────────────────────────────────────────────────────────

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPlayersForTeam(team) {
  const url      = `${BASE_URL}/players?team=${team.id}&season=${SEASON}`;
  const response = await fetch(url, {
    headers: { 'x-apisports-key': API_KEY },
  });

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status} while fetching ${team.name}: ${response.statusText}`
    );
  }

  const json = await response.json();

  if (json.errors && Object.keys(json.errors).length > 0) {
    throw new Error(
      `API error for ${team.name}: ${JSON.stringify(json.errors)}`
    );
  }

  return json.response ?? [];
}

/**
 * Extract the fields we care about from a single API response entry.
 * Returns null if the entry has no Premier League stats or no rating.
 */
function extractPlayer(entry) {
  const { player, statistics } = entry;

  if (!statistics || statistics.length === 0) return null;

  // Each player's stats array covers multiple comps — find the PL entry
  const plStats = statistics.find(
    (s) => s.league && s.league.id === PREMIER_LEAGUE_ID
  );
  if (!plStats) return null;

  // Height: "183 cm" → 183
  const heightRaw = player.height ?? '';
  const heightNum = parseInt(heightRaw.replace(/\D/g, ''), 10);

  // Rating is a string like "7.279310" → float (null if absent)
  const ratingRaw = plStats.games?.rating ?? null;
  const rating    = ratingRaw !== null ? parseFloat(ratingRaw) : null;

  return {
    name:        player.name,
    photo:       player.photo,
    position:    plStats.games?.position   ?? null,
    age:         player.age,
    citizenship: player.nationality,
    height:      isNaN(heightNum) ? null : heightNum,
    club:        plStats.team?.name        ?? null,
    rating,
  };
}

// ─── main ───────────────────────────────────────────────────────────────────

async function main() {
  if (!API_KEY || API_KEY === 'your_api_key_here') {
    console.error(
      'Error: API_FOOTBALL_KEY is not set.\n' +
      'Open .env and replace "your_api_key_here" with your real key from API-Football.'
    );
    process.exit(1);
  }

  // Ensure src/data exists
  const dataDir = path.join(__dirname, '..', 'src', 'data');
  fs.mkdirSync(dataDir, { recursive: true });

  const allPlayers = [];

  for (const team of TEAMS) {
    console.log(`Fetching ${team.name} (id=${team.id}, season=${SEASON})…`);
    try {
      const entries   = await fetchPlayersForTeam(team);
      const extracted = entries.map(extractPlayer).filter(Boolean);
      console.log(`  → ${extracted.length} players with Premier League stats`);
      allPlayers.push(...extracted);
    } catch (err) {
      console.error(`  ✗ ${err.message}`);
    }
    await delay(DELAY_MS);
  }

  console.log(`\nTotal players fetched (with duplicates): ${allPlayers.length}`);

  // Deduplicate by name — first occurrence wins
  const seen          = new Set();
  const uniquePlayers = allPlayers.filter(({ name }) => {
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  });

  console.log(`Players after deduplication:             ${uniquePlayers.length}`);

  const outputPath = path.join(dataDir, 'players.json');
  fs.writeFileSync(outputPath, JSON.stringify(uniquePlayers, null, 2), 'utf8');
  console.log(`\n✓ Saved ${uniquePlayers.length} players → ${outputPath}`);
}

main().catch((err) => {
  console.error(`\nUnexpected error: ${err.message}`);
  process.exit(1);
});
