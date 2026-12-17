# CrownGrid — Daily Logic Puzzle

A mobile-first, browser-based interactive logic puzzle game inspired by **LinkedIn Daily Puzzles (Queens)**, built with **React.js** and **Styled Components** as the capstone project for the **Software Development Engineer (SDE) Internship at Bluestock Fintech** (under the guidance of **Mr. Yash Kale**, Project Manager).

---

## Key Highlights & Engineering

- **120 Uniquely Solvable Puzzle Configurations**: Pre-verified across four difficulty tiers (**Easy 5×5**, **Medium 6×6**, **Hard 7×7**, and **Expert 8×8**), each guaranteed by our solver (`scripts/generatePuzzles.mjs`) to have a single unique solution.
- **Mobile-First Responsive UI**: Designed from the ground up with `styled-components` theme tokens, dual Light/Dark modes, and touch-friendly pointer-drag interactions (`Empty → × → 👑` cycle, drag-to-mark `×`, right-click direct crown toggle).
- **Performance & Bundle Optimization**: Secondary modals (`ArchiveModal`, `StatsModal`, `VictoryModal`, `HowToPlayModal`) are code-split via `React.lazy` and `Suspense`, and region border geometry is memoized per puzzle—significantly reducing initial page load payload and render overhead.
- **Smart Game-Flow Mechanics**:
  - Real-time conflict detection with visual hatched overlays and rule explanations.
  - Optional **Auto-X** mode that automatically marks invalidated cells when placing a crown.
  - Atomic **Undo** history stack, **Smart Hint** system, and **Daily Challenge** deterministic date mapping.
  - Persistent statistics, streaks, best solve times in `localStorage`, and one-click emoji **Share Result** grid.

---

## Tech Stack

- **Frontend:** React 19, Styled Components 6, Lucide React
- **Build & Tooling:** Vite 8, Oxlint
- **Puzzle Engine:** Custom constraint solver & deterministic region-refinement generator

---

## Project Structure

```text
├── scripts/
│   └── generatePuzzles.mjs   # Deterministic generator & uniqueness verifier (120 levels)
├── src/
│   ├── components/           # Reusable Styled Components UI (Board, Header, Modals, Controls)
│   ├── data/
│   │   └── puzzles.js        # 120 verified CrownGrid puzzle configurations
│   ├── engine/
│   │   └── puzzleLogic.js    # Rule evaluator, Auto-X, Smart Hints, Daily mapper, Share grid
│   ├── hooks/
│   │   └── useLocalStorage.js
│   ├── styles/
│   │   ├── GlobalStyles.js
│   │   └── theme.js          # Light & dark editorial color palettes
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

## Rules of CrownGrid

1. Place exactly **one crown (`👑`)** in every **row** and **column**.
2. Place exactly **one crown (`👑`)** inside every **colored region**.
3. No two crowns may **touch each other**, either orthogonally or diagonally.
