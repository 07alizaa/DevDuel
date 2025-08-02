// DOM manipulation functions for DevDuel

// DOM element references
const cardContainer = document.getElementById('card-container');
const resultContainer = document.getElementById('result');
const duelButton = document.getElementById('duelBtn');
const startButton = document.getElementById('start-duel');
const quickRematchButton = document.getElementById('quick-rematch');
const shareResultButton = document.getElementById('share-result');
const historyList = document.getElementById('history-list');

/**
 * Renders two player cards in the card container
 * @param {Object} player1 - First player object
 * @param {Object} player2 - Second player object
 */
export const renderPlayerCards = (player1, player2) => {
  cardContainer.innerHTML = '';
  
  const player1Card = createPlayerCard(player1);
  const player2Card = createPlayerCard(player2);
  
  cardContainer.appendChild(player1Card);
  cardContainer.appendChild(player2Card);
  
  // Add fade-in animation
  cardContainer.classList.add('fade-in');
  setTimeout(() => cardContainer.classList.remove('fade-in'), 500);
};

/**
 * Creates a player card DOM element
 * @param {Object} player - Player object
 * @returns {HTMLElement} - Player card element
 */
const createPlayerCard = (player) => {
  const card = document.createElement('div');
  card.className = 'player-card';
  card.setAttribute('data-player-id', player.id);
  card.innerHTML = `
    <img src="${player.avatar}" alt="${player.name}" class="player-avatar">
    <div class="player-name">${player.name}</div>
    <div class="player-language">${player.language}</div>
    <div class="player-record">
      <span class="record-label">Record:</span>
      <span class="record-value">
        <span class="wins">${player.wins}W</span> - 
        <span class="losses">${player.losses}L</span>
      </span>
    </div>
    <div class="player-stats">
      <div class="stat-item experience">
        <div class="stat-label">Experience</div>
        <div class="stat-value">${player.experience} years</div>
      </div>
      <div class="stat-item rating">
        <div class="stat-label">Rating</div>
        <div class="stat-value">${player.rating}/100</div>
      </div>
      <div class="stat-item speed">
        <div class="stat-label">Speed</div>
        <div class="stat-value">${player.speed}</div>
      </div>
      <div class="stat-item">
        <div class="stat-label">Power</div>
        <div class="stat-value">${calculatePower(player)}</div>
      </div>
    </div>
    <div class="special-skill">
      <div class="skill-label">Special Skill</div>
      <div class="skill-value">${player.specialSkill}</div>
    </div>
  `;
  return card;
};

/**
 * Calculates a player's overall power score
 * @param {Object} player - Player object
 * @returns {number} - Power score
 */
const calculatePower = (player) => {
  return Math.round((player.experience * 10 + player.rating + player.speed) / 3);
};

/**
 * Shows the duel result in the result container
 * @param {Object} result - Result object with winner, loser, and details
 */
export const showResult = (result) => {
  const { winner, loser, winnerScore, loserScore, margin } = result;
  
  resultContainer.innerHTML = `
    <div class="result-message winner">
      🏆 ${winner.name} wins the duel!
    </div>
    <div class="result-details">
      ${winner.name} (${winnerScore}) defeated ${loser.name} (${loserScore}) by ${margin} points
    </div>
    <div class="score-update">
      ${winner.name}'s rating increased by 5 points!
    </div>
  `;
  
  // Add fade-in animation
  resultContainer.classList.add('result-fade-in');
  setTimeout(() => resultContainer.classList.remove('result-fade-in'), 800);
  
  // Show share result button
  shareResultButton.classList.remove('hidden');
};

/**
 * Enables or disables the duel button
 * @param {boolean} enable - Whether to enable the button
 */
export const toggleDuelButton = (enable) => {
  duelButton.disabled = !enable;
  if (enable) {
    duelButton.textContent = '🔥 Duel Now';
  } else {
    duelButton.textContent = '🔥 Select Players First';
  }
};

/**
 * Shows or hides the quick rematch button
 * @param {boolean} show - Whether to show the button
 */
export const toggleQuickRematchButton = (show) => {
  if (show) {
    quickRematchButton.classList.remove('hidden');
  } else {
    quickRematchButton.classList.add('hidden');
  }
};

/**
 * Shows or hides the share result button
 * @param {boolean} show - Whether to show the button
 */
export const toggleShareResultButton = (show) => {
  if (show) {
    shareResultButton.classList.remove('hidden');
  } else {
    shareResultButton.classList.add('hidden');
  }
};

/**
 * Updates the start button text and state
 * @param {string} text - Button text
 * @param {boolean} disabled - Whether button is disabled
 */
export const updateStartButton = (text, disabled = false) => {
  startButton.textContent = text;
  startButton.disabled = disabled;
};

/**
 * Resets the UI to initial state
 */
export const resetUI = () => {
  cardContainer.innerHTML = '';
  resultContainer.innerHTML = '';
  toggleDuelButton(false);
  toggleQuickRematchButton(false);
  toggleShareResultButton(false);
  updateStartButton('🎮 Start a Duel');
  clearAnimations();
};

/**
 * Shows a loading state for the start button
 */
export const showLoadingState = () => {
  startButton.innerHTML = '🎲 Selecting Players... <span class="loading"></span>';
  startButton.disabled = true;
};

/**
 * Clears any existing result display
 */
export const clearResult = () => {
  resultContainer.innerHTML = '';
  toggleShareResultButton(false);
};

/**
 * Applies winner and loser animations to player cards
 * @param {Object} winner - Winner player object
 * @param {Object} loser - Loser player object
 */
export const applyDuelAnimations = (winner, loser) => {
  const cards = cardContainer.querySelectorAll('.player-card');
  
  cards.forEach(card => {
    const playerId = card.getAttribute('data-player-id');
    
    if (playerId == winner.id) {
      // Winner glow animation
      card.classList.add('winner-glow');
      setTimeout(() => {
        card.classList.remove('winner-glow');
      }, 2000);
    } else if (playerId == loser.id) {
      // Loser shake animation
      card.classList.add('loser-shake');
      setTimeout(() => {
        card.classList.remove('loser-shake');
      }, 600);
    }
  });
};

/**
 * Clears all animations from player cards
 */
export const clearAnimations = () => {
  const cards = cardContainer.querySelectorAll('.player-card');
  cards.forEach(card => {
    card.classList.remove('winner-glow', 'loser-shake');
    card.style.borderColor = '';
    card.style.boxShadow = '';
    card.style.transform = '';
    card.style.opacity = '';
  });
};

/**
 * Updates the game history display
 * @param {Array} history - Array of game history objects
 */
export const updateGameHistory = (history) => {
  if (history.length === 0) {
    historyList.innerHTML = '<p class="no-history">No duels played yet. Start your first duel!</p>';
    return;
  }
  
  historyList.innerHTML = '';
  
  // Show last 5 duels, newest first
  const recentHistory = history.slice(-5).reverse();
  
  recentHistory.forEach((duel, index) => {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.innerHTML = `
      <div class="history-duel">
        <span class="history-winner">${duel.winner.name}</span>
        <span class="history-vs">vs</span>
        <span class="history-loser">${duel.loser.name}</span>
      </div>
      <div class="history-result">${duel.winnerScore} - ${duel.loserScore}</div>
    `;
    
    // Add fade-in animation with delay
    historyItem.style.animationDelay = `${index * 0.1}s`;
    historyItem.classList.add('fade-in');
    
    historyList.appendChild(historyItem);
  });
};

/**
 * Shows a copy success message
 */
export const showCopySuccess = () => {
  const originalText = shareResultButton.textContent;
  shareResultButton.textContent = '✅ Copied!';
  shareResultButton.style.background = 'linear-gradient(45deg, #4caf50, #388e3c)';
  
  setTimeout(() => {
    shareResultButton.textContent = originalText;
    shareResultButton.style.background = 'linear-gradient(45deg, #9c27b0, #7b1fa2)';
  }, 2000);
};

/**
 * Updates player stats in existing cards
 * @param {Object} player - Updated player object
 */
export const updatePlayerStats = (player) => {
  const cards = cardContainer.querySelectorAll('.player-card');
  cards.forEach(card => {
    const playerId = card.getAttribute('data-player-id');
    if (playerId == player.id) {
      const recordValue = card.querySelector('.record-value');
      if (recordValue) {
        recordValue.innerHTML = `
          <span class="wins">${player.wins}W</span> - 
          <span class="losses">${player.losses}L</span>
        `;
      }
      const ratingValue = card.querySelector('.rating .stat-value');
      if (ratingValue) {
        ratingValue.textContent = `${player.rating}/100`;
      }
    }
  });
};
