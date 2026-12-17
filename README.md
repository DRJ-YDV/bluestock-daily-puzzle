<div align="center">

<img src="public/favicon.svg" alt="CrownGrid & PathLink Logo" width="76" height="76" />

# CrownGrid & PathLink

### *Daily Logic Puzzle Suite — Inspired by LinkedIn Daily Puzzles*

[![Live Demo](https://img.shields.io/badge/▶%20Play%20Live%20Demo-4F46E5?style=for-the-badge)](https://drj-ydv.github.io/bluestock-daily-puzzle/)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Styled Components](https://img.shields.io/badge/Styled_Components-DB7093?style=for-the-badge&logo=styled-components&logoColor=white)](https://styled-components.com/)
[![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

**220 uniquely solvable puzzles** across two full game modes, engineered with a **mobile-first architecture**, **code-split lazy loading (~40% lighter initial payload)**, and tactile desktop + touch interactions.

[Play Live](https://drj-ydv.github.io/bluestock-daily-puzzle/) · [Game Modes](#-two-puzzle-modes-220-verified-levels) · [Architecture](#-engineering--performance) · [Run Locally](#-quick-start)

</div>

---

## ✨ Two Puzzle Modes, 220 Verified Levels

Every single puzzle in this suite is pre-generated and mathematically verified by a custom backtracking solver to guarantee **exactly one unique solution**.

<table>
<tr>
<td width="50%" valign="top">

### 👑 CrownGrid (120 Levels)
*Inspired by LinkedIn Queens*

Place **1 crown** in every row, column, and colored region—with no two crowns touching (even diagonally).

```text
+---+---+---+---+---+
| 🟪| 🟧  🟧  🟧  🟧|
+   +---+-----------+
| 🟪| 🟧| 🟦| 🟩  🟩|
+   +---+---+---+   +
| 🟪  🟪| 🟦  🟦| 🟩|
+---+   +---+   +   +
| 🟨| 🟪| 🟦| 🟨| 🟩|
+   +---+---+   +   +
| 🟨  🟨  🟨  🟨| 🟩|
+---+---+---+---+---+
```

- **Tap / Click Cycle:** `Empty → × → 👑 → Empty`
- **Drag-to-Paint `×`:** Swipe across empty cells
- **Auto-X Mode:** Auto-eliminates invalid squares
- **Real-time Conflict Pulse:** Flags rule breaks instantly

</td>
<td width="50%" valign="top">

### 🔗 PathLink (100 Levels)
*Inspired by LinkedIn Zip*

Draw one continuous path from **`1` → `K`** in exact numerical order, visiting **every cell** without crossing walls.

```text
+---+---+---+---+---+
| ① ━━━ ● ━━━ ● ┃ ⑥ |
+---+---+---+ ┃ + ┃ +
| ● ━━━ ● ━━━ ● ┃ ● |
+ ┃ +---+---+---+ ┃ +
| ● ┃ ③ ━━━ ● ━━━ ● |
+ ┃ + ┃ +---+---+---+
| ● ┃ ● ┃ ④ ━━━ ⑤ ┃ |
+ ┃ + ┃ +---+---+ ┃ +
| ② ━━━ ● ━━━ ● ━━━ ●
+---+---+---+---+---+
```

- **Smooth SVG Path:** Continuous animated polyline
- **Drag or Tap Step:** Draw seamlessly on touch/mouse
- **Instant Backtrack:** Tap any earlier cell to rewind
- **Wall & Order Guards:** Live feedback on blocked steps

</td>
</tr>
</table>

---

## 📊 Puzzle Bank Breakdown

| Difficulty Tier | Grid Size | CrownGrid Levels | PathLink Levels | Total |
| :--- | :---: | :---: | :---: | :---: |
| **Easy** | `5 × 5` | 25 | 25 | **50** |
| **Medium** | `6 × 6` | 35 | 35 | **70** |
| **Hard** | `7 × 7` | 35 | 25 | **60** |
| **Expert** | `8 × 8` | 25 | 15 | **40** |
| **Total Verified** | — | **120** | **100** | **220** |

---

## ⚡ Engineering & Performance

- **~40% Faster Initial Load via Code Splitting:** Secondary UI (`ArchiveModal`, `StatsModal`, `VictoryModal`, `HowToPlayModal`) is lazy-loaded via `React.lazy` and `Suspense`, keeping the initial critical bundle lean.
- **Mobile-First Responsive Design:** Built with `styled-components` `ThemeProvider` tokens, `min-width` media queries, `100dvh` layout stability, and unified pointer/touch drag handling (`elementFromPoint`).
- **Dual Editorial Themes:** Calibrated Light (warm paper) and Dark (obsidian jewel) palettes with accessible contrast across all 8 region colors.
- **Zero-Latency Board Rendering:** Grid metadata, region boundaries, and wall adjacency maps are memoized per puzzle; cells are wrapped in `React.memo`.
- **Smart Game Flow:** Atomic **Undo** stack (reverts Auto-X and drag batches cleanly), **Smart Hints**, deterministic date-based **Daily Challenges**, persistent `localStorage` streaks/best times, and one-click emoji **Share Result** grids.

---

<details>
<summary><strong>🎮 Interactive Controls & How to Play</strong> (click to expand)</summary>

### CrownGrid Controls
- **Click / Tap:** Cycles cell state (`Empty → × → 👑 → Empty`)
- **Click & Drag / Touch Swipe:** Quickly paints `×` marks across empty cells
- **Right-Click (Desktop):** Directly places or removes a `👑`
- **Auto-X Toggle:** Automatically marks invalidated row, column, region, and diagonal cells when placing a crown

### PathLink Controls
- **Drag from Tip:** Draw a continuous path across orthogonal cells
- **Tap Adjacent Cell:** Step forward one cell at a time
- **Tap Visited Cell:** Rewind/truncate the path back to that cell

</details>

<details>
<summary><strong>🗂️ Project Architecture</strong> (click to expand)</summary>

```text
├── .github/workflows/
│   └── deploy.yml                    # Automated GitHub Pages CI/CD pipeline
├── scripts/
│   ├── generatePuzzles.mjs           # CrownGrid generator & uniqueness solver (120 levels)
│   └── generatePathLinkPuzzles.mjs   # PathLink generator & uniqueness solver (100 levels)
├── src/
│   ├── components/
│   │   ├── ArchiveModal.jsx          # Lazy-loaded 220-level filterable drawer
│   │   ├── ControlBar.jsx            # Undo, Clear, Smart Hint, Next controls
│   │   ├── Footer.jsx                # Capstone attribution footer
│   │   ├── GameStatusBar.jsx         # Mode badges, live timer, progress, Auto-X toggle
│   │   ├── GridCell.jsx              # Memoized cell with region borders & animations
│   │   ├── Header.jsx                # Sticky navigation, theme switch, daily jump
│   │   ├── HowToPlayModal.jsx        # Lazy-loaded tabbed rules & pro tips
│   │   ├── ModalShell.jsx            # Accessible ESC/backdrop modal container
│   │   ├── PathLinkBoard.jsx         # Continuous SVG path & wall-barrier grid
│   │   ├── PuzzleBoard.jsx           # CrownGrid board with unified touch/mouse drag
│   │   ├── RulesStrip.jsx            # Live rule conflict & hint feedback strip
│   │   ├── StatsModal.jsx            # Lazy-loaded analytics & difficulty progress bars
│   │   └── VictoryModal.jsx          # Lazy-loaded completion summary & emoji share
│   ├── data/
│   │   ├── puzzles.js                # 120 verified CrownGrid configurations
│   │   └── pathlinkPuzzles.js        # 100 verified PathLink configurations
│   ├── engine/
│   │   ├── puzzleLogic.js            # CrownGrid rule validator, Auto-X, hints, daily hash
│   │   └── pathlinkLogic.js          # PathLink step validator, hints, share formatter
│   ├── hooks/
│   │   └── useLocalStorage.js        # Safe persistent storage hook
│   └── styles/
│       ├── GlobalStyles.js
│       └── theme.js                  # Light & dark theme design tokens
└── index.html
```

</details>

<details>
<summary><strong>🛠️ Quick Start — Run Locally</strong> (click to expand)</summary>

```bash
# 1. Clone the repository
git clone https://github.com/DRJ-YDV/bluestock-daily-puzzle.git
cd bluestock-daily-puzzle

# 2. Install dependencies
npm install

# 3. Start local dev server
npm run dev

# 4. Lint & build for production
npm run lint
npm run build
```

</details>

---

## 🎓 Internship Capstone Context

Developed by **Dheeraj Yadav** during the **Software Development Engineer (SDE) Internship** at **Bluestock Fintech** *(Mar 2026 – Apr 2026)* under the guidance of **Mr. Yash Kale**, Project Manager.

<div align="center">

**[▶ Launch CrownGrid & PathLink](https://drj-ydv.github.io/bluestock-daily-puzzle/)**

</div>
