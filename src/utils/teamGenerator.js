/**
 * @typedef {Object} Player
 * @property {string}      name
 * @property {string}      [photo]
 * @property {string}      [position]
 * @property {number}      [age]
 * @property {string}      [citizenship]
 * @property {number}      [height]
 * @property {string}      [club]
 * @property {number|null} [rating]
 */

/**
 * Returns 11 randomly selected players from the provided list.
 * Uses a Fisher-Yates shuffle so every permutation is equally likely.
 *
 * @param {Player[]} players - Full pool of available players
 * @returns {Player[]}       - Array of exactly 11 players (or fewer if the pool is smaller)
 */
export function generateRandomTeam(players) {
  // Copy so we don't mutate the original array
  const shuffled = [...players];

  // Fisher-Yates in-place shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, 11);
}
