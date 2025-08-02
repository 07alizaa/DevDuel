// Main entry point for DevDuel game
import { 
  renderPlayerCards, 
  showResult, 
  toggleDuelButton, 
  toggleQuickRematchButton,
  toggleShareResultButton,
  updateStartButton, 
  resetUI, 
  showLoadingState, 
  clearResult,
  applyDuelAnimations,
  updateGameHistory,
  showCopySuccess,
  updatePlayerStats
} from './dom.js';

import { 
  selectRandomPlayers, 
  determineDuelWinner, 
  getCurrentPlayers, 
  getUpdatedPlayer,
  resetGame, 
  canStartDuel,
  getGameStats,
  getGameHistory,
  getLastDuelResultText,
  getRandomQuote 
} from './game.js';

// DOM element references
const startDuelBtn = document.getElementById('start-duel');
const duelBtn = document.getElementById('duelBtn');
const quickRematchBtn = document.getElementById('quick-rematch');
const shareResultBtn = document.getElementById('share-result');

// Game state
let currentDuel = {
  players: [],
  isActive: false
};

/**
 * Initializes the game when DOM is loaded
 */
const initGame = () => {
  console.log('🎮 DevDuel initialized!');
  
  // Set up event listeners
  startDuelBtn.addEventListener('click', handleStartDuel);
  duelBtn.addEventListener('click', handleDuelNow);
  quickRematchBtn.addEventListener('click', handleQuickRematch);
  shareResultBtn.addEventListener('click', handleShareResult);
  
  // Initial UI state
  resetUI();
  updateGameHistory([]);
  
  // Show a welcome quote
  console.log('💡 Quote of the session:', getRandomQuote());
};

/**
 * Handles the "Start a Duel" button click
 */
const handleStartDuel = async () => {
  try {
    // Reset previous game state
    resetGame();
    clearResult();
    
    // Show loading state
    showLoadingState();
    
    // Simulate selection delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Select random players
    const players = selectRandomPlayers();
    currentDuel.players = players;
    currentDuel.isActive = true;
    
    // Update UI
    renderPlayerCards(players[0], players[1]);
    toggleDuelButton(true);
    toggleQuickRematchButton(true);
    updateStartButton('🎲 New Duel');
    
    console.log(`🥊 Duel ready: ${players[0].name} vs ${players[1].name}`);
    
  } catch (error) {
    console.error('Error starting duel:', error);
    updateStartButton('❌ Error - Try Again');
    setTimeout(() => updateStartButton('🎮 Start a Duel'), 2000);
  }
};

/**
 * Handles the "Duel Now" button click
 */
const handleDuelNow = async () => {
  if (!canStartDuel()) {
    console.warn('Cannot start duel - no active players');
    return;
  }
  
  try {
    // Disable button during duel
    toggleDuelButton(false);
    duelBtn.textContent = '⚔️ Dueling...';
    
    // Get current players
    const players = getCurrentPlayers();
    
    // Simulate duel duration for dramatic effect
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Determine winner
    const result = determineDuelWinner(players[0], players[1]);
    
    // Show result
    showResult(result);
    
    // Apply winner/loser animations
    applyDuelAnimations(result.winner, result.loser);
    
    // Update player stats in UI
    const updatedWinner = getUpdatedPlayer(result.winner.id);
    const updatedLoser = getUpdatedPlayer(result.loser.id);
    updatePlayerStats(updatedWinner);
    updatePlayerStats(updatedLoser);
    
    // Update game history display
    updateGameHistory(getGameHistory());
    
    // Log result
    console.log(`🏆 ${result.winner.name} wins! Score: ${result.winnerScore} vs ${result.loserScore}`);
    
    // Update button to allow new duel
    setTimeout(() => {
      duelBtn.textContent = '🎮 Start New Duel';
      duelBtn.onclick = () => {
        resetGame();
        currentDuel.isActive = false;
        handleStartDuel();
      };
      toggleDuelButton(true);
    }, 1500);
    
    // Show game stats in console
    logGameStats();
    
  } catch (error) {
    console.error('Error during duel:', error);
    toggleDuelButton(true);
  }
};

/**
 * Handles the "Quick Rematch" button click
 */
const handleQuickRematch = async () => {
  try {
    // Reset animations and clear result
    clearResult();
    
    // Show loading state
    quickRematchBtn.textContent = '🔄 Finding new opponents...';
    quickRematchBtn.disabled = true;
    
    // Small delay for UX
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // Start new duel automatically
    await handleStartDuel();
    
    // Reset button
    quickRematchBtn.textContent = '🔄 Quick Rematch';
    quickRematchBtn.disabled = false;
    
  } catch (error) {
    console.error('Error in quick rematch:', error);
    quickRematchBtn.textContent = '🔄 Quick Rematch';
    quickRematchBtn.disabled = false;
  }
};

/**
 * Handles the "Share Result" button click
 */
const handleShareResult = async () => {
  try {
    const resultText = getLastDuelResultText();
    
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(resultText);
      showCopySuccess();
      console.log('📋 Result copied to clipboard!');
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = resultText;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        document.execCommand('copy');
        showCopySuccess();
        console.log('📋 Result copied to clipboard!');
      } catch (err) {
        console.error('Failed to copy result:', err);
        alert('Copy failed. Please copy manually:\n\n' + resultText);
      }
      
      document.body.removeChild(textArea);
    }
    
  } catch (error) {
    console.error('Error copying result:', error);
    alert('Failed to copy result to clipboard.');
  }
};

/**
 * Logs current game statistics to console
 */
const logGameStats = () => {
  const stats = getGameStats();
  if (stats.totalGames > 0) {
    console.log('📊 Game Statistics:');
    console.log(`   Total Games: ${stats.totalGames}`);
    console.log(`   Average Margin: ${stats.averageMargin} points`);
    if (stats.mostWins) {
      console.log(`   Most Wins: ${stats.mostWins.name} (${stats.winCount} wins)`);
    }
  }
};

/**
 * Handles keyboard shortcuts
 */
const handleKeyboardShortcuts = (event) => {
  // Prevent shortcuts if user is typing in an input
  if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
    return;
  }
  
  switch (event.key.toLowerCase()) {
    case 's':
      if (!currentDuel.isActive) {
        handleStartDuel();
      }
      break;
    case 'd':
      if (currentDuel.isActive && canStartDuel() && !duelBtn.disabled) {
        handleDuelNow();
      }
      break;
    case 'r':
      if (!quickRematchBtn.disabled) {
        handleQuickRematch();
      }
      break;
    case 'c':
      if (!shareResultBtn.classList.contains('hidden')) {
        handleShareResult();
      }
      break;
    case 'escape':
      resetUI();
      resetGame();
      currentDuel.isActive = false;
      updateGameHistory(getGameHistory());
      console.log('🔄 Game reset');
      break;
  }
};

/**
 * Shows help information in console
 */
const showHelpInfo = () => {
  console.log('🎮 DevDuel - Keyboard Shortcuts:');
  console.log('   S - Start new duel');
  console.log('   D - Execute duel');
  console.log('   R - Quick rematch');
  console.log('   C - Copy result');
  console.log('   ESC - Reset game');
};

// Event listeners
document.addEventListener('DOMContentLoaded', initGame);
document.addEventListener('keydown', handleKeyboardShortcuts);

// Show help on load
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(showHelpInfo, 1000);
});

// Export for potential external use
export { currentDuel, handleStartDuel, handleDuelNow, handleQuickRematch, handleShareResult };
