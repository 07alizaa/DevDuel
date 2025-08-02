// Core game logic for DevDuel
import { developers, gameConfig } from './data.js';

// Game state
let gameState = {
  currentPlayers: [],
  gameHistory: [],
  isGameActive: false
};

/**
 * Randomly selects two different players from the developers array
 * @returns {Array} - Array containing two player objects
 */
export const selectRandomPlayers = () => {
  if (developers.length < 2) {
    throw new Error('Not enough developers for a duel');
  }
  
  const shuffled = [...developers].sort(() => Math.random() - 0.5);
  const selectedPlayers = [shuffled[0], shuffled[1]];
  
  gameState.currentPlayers = selectedPlayers;
  gameState.isGameActive = true;
  
  return selectedPlayers;
};

/**
 * Calculates the total score for a player based on their stats
 * @param {Object} player - Player object
 * @returns {number} - Total calculated score
 */
const calculatePlayerScore = (player) => {
  // Weighted calculation: experience (30%), rating (40%), speed (30%)
  const experienceScore = (player.experience / gameConfig.maxExperience) * 30;
  const ratingScore = (player.rating / gameConfig.maxRating) * 40;
  const speedScore = (player.speed / gameConfig.maxSpeed) * 30;
  
  return Math.round(experienceScore + ratingScore + speedScore);
};

/**
 * Determines the winner of a duel between two players
 * @param {Object} player1 - First player
 * @param {Object} player2 - Second player
 * @returns {Object} - Duel result object
 */
export const determineDuelWinner = (player1, player2) => {
  if (!gameState.isGameActive) {
    throw new Error('No active game');
  }
  
  const player1Score = calculatePlayerScore(player1);
  const player2Score = calculatePlayerScore(player2);
  
  // Add small random factor (±5 points) to make duels more interesting
  const randomFactor1 = Math.floor(Math.random() * 11) - 5; // -5 to +5
  const randomFactor2 = Math.floor(Math.random() * 11) - 5;
  
  const finalScore1 = Math.max(0, player1Score + randomFactor1);
  const finalScore2 = Math.max(0, player2Score + randomFactor2);
  
  let winner, loser, winnerScore, loserScore;
  
  if (finalScore1 > finalScore2) {
    winner = player1;
    loser = player2;
    winnerScore = finalScore1;
    loserScore = finalScore2;
  } else if (finalScore2 > finalScore1) {
    winner = player2;
    loser = player1;
    winnerScore = finalScore2;
    loserScore = finalScore1;
  } else {
    // Handle tie - randomly select winner
    const randomWinner = Math.random() < 0.5 ? player1 : player2;
    winner = randomWinner;
    loser = randomWinner === player1 ? player2 : player1;
    winnerScore = finalScore1;
    loserScore = finalScore2;
  }
  
  const result = {
    winner,
    loser,
    winnerScore,
    loserScore,
    margin: Math.abs(winnerScore - loserScore),
    isDraw: winnerScore === loserScore
  };
  
  // Update player ratings
  updatePlayerRatings(result);
  
  // Add to game history
  gameState.gameHistory.push({
    timestamp: new Date(),
    ...result
  });
  
  return result;
};

/**
 * Updates player ratings based on duel result
 * @param {Object} result - Duel result object
 */
const updatePlayerRatings = (result) => {
  const { winner, loser } = result;
  
  // Find players in the original array and update their ratings and records
  const winnerIndex = developers.findIndex(dev => dev.id === winner.id);
  const loserIndex = developers.findIndex(dev => dev.id === loser.id);
  
  if (winnerIndex !== -1) {
    developers[winnerIndex].rating = Math.min(
      gameConfig.maxRating,
      developers[winnerIndex].rating + gameConfig.winScoreIncrease
    );
    developers[winnerIndex].wins += 1;
  }
  
  if (loserIndex !== -1) {
    developers[loserIndex].rating = Math.max(
      0,
      developers[loserIndex].rating - gameConfig.loseScoreDecrease
    );
    developers[loserIndex].losses += 1;
  }
};

/**
 * Gets the current players in the game
 * @returns {Array} - Current players array
 */
export const getCurrentPlayers = () => {
  return [...gameState.currentPlayers];
};

/**
 * Gets updated player data by ID
 * @param {number} playerId - Player ID
 * @returns {Object} - Updated player object
 */
export const getUpdatedPlayer = (playerId) => {
  return developers.find(dev => dev.id === playerId);
};

/**
 * Resets the game state
 */
export const resetGame = () => {
  gameState.currentPlayers = [];
  gameState.isGameActive = false;
};

/**
 * Gets game statistics
 * @returns {Object} - Game statistics
 */
export const getGameStats = () => {
  const history = gameState.gameHistory;
  const totalGames = history.length;
  
  if (totalGames === 0) {
    return {
      totalGames: 0,
      averageMargin: 0,
      mostWins: null,
      recentGames: []
    };
  }
  
  const averageMargin = history.reduce((sum, game) => sum + game.margin, 0) / totalGames;
  
  // Count wins per player
  const winCounts = {};
  history.forEach(game => {
    const winnerId = game.winner.id;
    winCounts[winnerId] = (winCounts[winnerId] || 0) + 1;
  });
  
  const mostWinsId = Object.keys(winCounts).reduce((a, b) => 
    winCounts[a] > winCounts[b] ? a : b
  );
  
  const mostWinsPlayer = developers.find(dev => dev.id == mostWinsId);
  
  return {
    totalGames,
    averageMargin: Math.round(averageMargin * 10) / 10,
    mostWins: mostWinsPlayer,
    winCount: winCounts[mostWinsId],
    recentGames: history.slice(-5).reverse()
  };
};

/**
 * Validates if a duel can be started
 * @returns {boolean} - Whether duel can start
 */
export const canStartDuel = () => {
  return gameState.isGameActive && gameState.currentPlayers.length === 2;
};

/**
 * Gets a random developer quote for flavor
 * @returns {string} - Random quote
 */
export const getRandomQuote = () => {
  const quotes = [
    "Code is poetry written in logic.",
    "Debugging is like being a detective in a crime where you are also the murderer.",
    "First, solve the problem. Then, write the code.",
    "Clean code always looks like it was written by someone who cares.",
    "The best error message is the one that never shows up.",
    "Programming isn't about what you know; it's about what you can figure out.",
    "Talk is cheap. Show me the code.",
    "The most important skill for a programmer is the ability to learn."
  ];
  
  return quotes[Math.floor(Math.random() * quotes.length)];
};

/**
 * Gets the complete game history
 * @returns {Array} - Complete game history
 */
export const getGameHistory = () => {
  return [...gameState.gameHistory];
};

/**
 * Formats the last duel result for sharing
 * @returns {string} - Formatted result text
 */
export const getLastDuelResultText = () => {
  const lastDuel = gameState.gameHistory[gameState.gameHistory.length - 1];
  if (!lastDuel) return "No duels played yet!";
  
  const { winner, loser, winnerScore, loserScore, margin } = lastDuel;
  return `🏆 DevDuel Result 🏆\n${winner.name} (${winnerScore}) defeated ${loser.name} (${loserScore}) by ${margin} points!\n\nPlay DevDuel and test your coding skills!`;
};
