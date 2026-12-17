export const CELL_STATE = {
  EMPTY: 0,
  MARKED_X: 1,
  CROWN: 2,
};

/**
 * Returns the numeric region index (0 .. size - 1) for a cell.
 */
export function getRegionAt(puzzle, row, col) {
  return Number(puzzle.regions[row * puzzle.size + col]);
}

/**
 * Determines which borders of (row, col) separate distinct regions or form the outer frame.
 */
export function getRegionBorders(puzzle, row, col) {
  const { size } = puzzle;
  const reg = getRegionAt(puzzle, row, col);
  return {
    top: row === 0 || getRegionAt(puzzle, row - 1, col) !== reg,
    bottom: row === size - 1 || getRegionAt(puzzle, row + 1, col) !== reg,
    left: col === 0 || getRegionAt(puzzle, row, col - 1) !== reg,
    right: col === size - 1 || getRegionAt(puzzle, row, col + 1) !== reg,
  };
}

/**
 * Evaluates all placed crowns for rule violations and victory status.
 */
export function evaluateBoard(puzzle, board) {
  const { size } = puzzle;
  const crowns = [];

  for (let i = 0; i < board.length; i++) {
    if (board[i] === CELL_STATE.CROWN) {
      crowns.push({
        idx: i,
        row: Math.floor(i / size),
        col: i % size,
        region: getRegionAt(puzzle, Math.floor(i / size), i % size),
      });
    }
  }

  const conflicts = new Set();
  const reasonSet = new Set();

  for (let i = 0; i < crowns.length; i++) {
    for (let j = i + 1; j < crowns.length; j++) {
      const a = crowns[i];
      const b = crowns[j];

      if (a.row === b.row) {
        conflicts.add(a.idx);
        conflicts.add(b.idx);
        reasonSet.add('Two crowns share the same row');
      }
      if (a.col === b.col) {
        conflicts.add(a.idx);
        conflicts.add(b.idx);
        reasonSet.add('Two crowns share the same column');
      }
      if (a.region === b.region) {
        conflicts.add(a.idx);
        conflicts.add(b.idx);
        reasonSet.add('Two crowns share the same colored region');
      }
      if (Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1) {
        conflicts.add(a.idx);
        conflicts.add(b.idx);
        reasonSet.add('Crowns cannot touch orthogonally or diagonally');
      }
    }
  }

  const isSolved = crowns.length === size && conflicts.size === 0;

  return {
    crownsCount: crowns.length,
    conflicts,
    conflictReasons: Array.from(reasonSet),
    isSolved,
  };
}

/**
 * Finds empty cells invalidated by placing a crown at (row, col) for Auto-X mode.
 */
export function getAutoXIndices(puzzle, board, row, col) {
  const { size } = puzzle;
  const targetRegion = getRegionAt(puzzle, row, col);
  const indices = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (r === row && c === col) continue;
      const idx = r * size + c;
      if (board[idx] !== CELL_STATE.EMPTY) continue;

      const sameRow = r === row;
      const sameCol = c === col;
      const sameReg = getRegionAt(puzzle, r, c) === targetRegion;
      const touching = Math.abs(r - row) <= 1 && Math.abs(c - col) <= 1;

      if (sameRow || sameCol || sameReg || touching) {
        indices.push(idx);
      }
    }
  }
  return indices;
}

/**
 * Provides an intelligent next-step hint: flags an incorrect crown or places a valid one.
 */
export function getSmartHint(puzzle, board) {
  const { size, solution } = puzzle;

  // Check if any placed crown contradicts the unique solution
  for (let i = 0; i < board.length; i++) {
    if (board[i] === CELL_STATE.CROWN) {
      const r = Math.floor(i / size);
      const c = i % size;
      if (solution[r] !== c) {
        return {
          type: 'remove',
          idx: i,
          row: r,
          col: c,
          message: `Hint: The crown at Row ${r + 1}, Col ${c + 1} blocks a valid completion. Removed it for you.`,
        };
      }
    }
  }

  // Otherwise place the crown for the first incomplete row (preferring smaller regions)
  const regionSizes = new Array(size).fill(0);
  for (let i = 0; i < puzzle.regions.length; i++) {
    regionSizes[Number(puzzle.regions[i])]++;
  }

  let bestRow = -1;
  let smallestRegionSize = Infinity;

  for (let r = 0; r < size; r++) {
    const solIdx = r * size + solution[r];
    if (board[solIdx] !== CELL_STATE.CROWN) {
      const reg = getRegionAt(puzzle, r, solution[r]);
      if (regionSizes[reg] < smallestRegionSize) {
        smallestRegionSize = regionSizes[reg];
        bestRow = r;
      }
    }
  }

  if (bestRow === -1) return null;

  const col = solution[bestRow];
  const idx = bestRow * size + col;
  return {
    type: 'place',
    idx,
    row: bestRow,
    col,
    message: `Hint: Placed a guaranteed crown at Row ${bestRow + 1}, Col ${col + 1}.`,
  };
}

/**
 * Maps today's date deterministically to a puzzle index and daily number.
 */
export function getDailyPuzzleMeta(totalPuzzles) {
  const now = new Date();
  const epoch = new Date(2026, 2, 1); // Mar 1, 2026 launch epoch
  const diffDays = Math.max(
    1,
    Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - epoch) / 86400000) + 1
  );
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  // Deterministic scramble so daily puzzles rotate through all difficulties
  const index = ((diffDays * 37) + 13) % totalPuzzles;
  return {
    dailyNumber: diffDays,
    dateKey,
    puzzleIndex: index,
  };
}

export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const REGION_EMOJIS = ['🟪', '🟧', '🟦', '🟩', '🟨', '🟥', '🟫', '⬜'];

export function buildShareText(puzzle, elapsedSeconds, hintsUsed, label) {
  const { size, solution } = puzzle;
  const rows = [];
  for (let r = 0; r < size; r++) {
    let line = '';
    for (let c = 0; c < size; c++) {
      if (solution[r] === c) {
        line += '👑';
      } else {
        line += REGION_EMOJIS[getRegionAt(puzzle, r, c) % REGION_EMOJIS.length];
      }
    }
    rows.push(line);
  }
  const hintSuffix = hintsUsed > 0 ? ` • ${hintsUsed} hint${hintsUsed > 1 ? 's' : ''}` : ' • No hints';
  return `CrownGrid ${label} (${puzzle.difficulty} ${size}×${size})\n⏱️ ${formatTime(elapsedSeconds)}${hintSuffix}\n\n${rows.join('\n')}`;
}
