# CrownGrid & PathLink — Daily Logic Puzzles

**Live Demo:** https://drj-ydv.github.io/bluestock-daily-puzzle/

A mobile-first, browser-based interactive puzzle suite inspired by **LinkedIn Daily Puzzles (Queens & Zip)**, built with **React.js** and **Styled Components** as the capstone project for the **Software Development Engineer (SDE) Internship at Bluestock Fintech** (under the guidance of **Mr. Yash Kale**, Project Manager).

---

## Key Highlights & Engineering

- **Two Full Puzzle Modes (220 Verified Configurations)**:
  - **CrownGrid (120 levels)**: Queens-inspired logic grid across **Easy (5×5)**, **Medium (6×6)**, **Hard (7×7)**, and **Expert (8×8)** tiers—every board verified to have a single unique solution.
  - **PathLink (100 levels)**: Zip-inspired continuous Hamiltonian path puzzle with numbered checkpoints and wall barriers across **5×5** to **8×8** grids—every level verified for a unique path solution.
- **Mobile-First Responsive UI**: Designed with `styled-components` theme tokens, dual Light/Dark modes, and touch-friendly pointer-drag interactions (drag-to-paint `×` in CrownGrid; drag-to-connect & tap-to-backtrack in PathLink).
- **Performance & Bundle Optimization**: Secondary modals (`ArchiveModal`, `StatsModal`, `VictoryModal`, `HowToPlayModal`) are code-split via `React.lazy` and `Suspense`, and grid geometry is memoized per puzzle—reducing initial bundle weight and render overhead.
- **Smart Game-Flow Mechanics**:
  - Real-time conflict & rule feedback (`Auto-X` mode in CrownGrid, wall & checkpoint order enforcement in PathLink).
  - Atomic **Undo** history stack, **Smart Hints**, and deterministic **Daily Challenge** date mapping for both games.
  - Per-game persistent statistics, streaks, best solve times in `localStorage`, and one-click emoji **Share Result** grids.

---

## Tech Stack

- **Frontend:** React 19, Styled Components 6, Lucide React
- **Build & Tooling:** Vite 8, Oxlint
- **Puzzle Engines:** Custom constraint solvers & deterministic generators (`scripts/generatePuzzles.mjs`, `scripts/generatePathLinkPuzzles.mjs`)

---

## Project Structure

```text
├── scripts/
│   ├── generatePuzzles.mjs           # CrownGrid generator & uniqueness verifier (120 levels)
│   └── generatePathLinkPuzzles.mjs   # PathLink generator & uniqueness verifier (100 levels)
├── src/
│   ├── components/                   # Reusable Styled Components UI (Boards, Header, Modals)
│   ├── data/
│   │   ├── puzzles.js                # 120 verified CrownGrid configurations
│   │   └── pathlinkPuzzles.js        # 100 verified PathLink configurations
│   ├── engine/
│   │   ├── puzzleLogic.js            # CrownGrid rules, Auto-X, Smart Hints, Daily mapper
│   │   └── pathlinkLogic.js          # PathLink rules, backtracking, Smart Hints, Share grid
│   ├── hooks/
│   │   └── useLocalStorage.js
│   ├── styles/
│   │   ├── GlobalStyles.js
│   │   └── theme.js                  # Light & dark editorial color palettes
│   ├── App.jsx
│   └── main.jsx
└── index.html
```

---

## Local Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run linter & production build
npm run lint
npm run build
```

---

## How to Play

### 👑 CrownGrid
1. Place exactly **one crown (`👑`)** in every **row** and **column**.
2. Place exactly **one crown (`👑`)** inside every **colored region**.
3. No two crowns may **touch each other**, either orthogonally or diagonally.

### 🔗 PathLink
1. Draw one continuous path starting at **1** and visiting every numbered checkpoint **in order**.
2. Visit **every cell** on the board exactly once, finishing at the final checkpoint.
3. Do not cross **thick dark wall barriers** between cells.
