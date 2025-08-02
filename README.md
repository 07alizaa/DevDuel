# DevDuel

DevDuel is a browser-based game built with Vanilla JavaScript.  
Two developers are randomly selected from a predefined list and compete based on skill statistics.  
The winner is determined using a weighted scoring system with a small random factor for unpredictability.

## Features
- Dark theme for modern, accessible design
- Random player selection from a roster of eight developers
- Weighted scoring system:
  - Experience: 30%
  - Rating: 40%
  - Speed: 30%
  - Random variation: ±5 points
- Win/Loss statistics updated dynamically
- Match history showing the last five duels
- Replay option and copy result to clipboard
- Responsive layout for mobile and desktop
- Smooth animations for winner and loser cards
- Keyboard shortcuts for quick actions (Start, Duel, Reset)

## Project Structure
devduel/
├── index.html # Main HTML structure
├── styles.css # Styling and responsive layout
├── js/
 ├── data.js # Player data
 ├── dom.js # UI updates
 ├── game.js # Core logic
 └── main.js # Event handlers

## Quick Start
1. Clone repo: `git clone https://github.com/yourusername/devduel.git`
2. Open `index.html` in any browser

No dependencies or build steps required.
