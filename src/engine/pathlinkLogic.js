export function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function areOrthogonalNeighbors(size, a, b) {
  const ra = Math.floor(a / size);
  const ca = a % size;
  const rb = Math.floor(b / size);
  const cb = b % size;
  return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
}

export function getCheckpointMap(puzzle) {
  const map = new Map();
  puzzle.checkpoints.forEach((cellIdx, i) => {
    map.set(cellIdx, i + 1);
  });
  return map;
}

export function getNextExpectedCheckpoint(puzzle, path) {
  const cpMap = getCheckpointMap(puzzle);
  let next = 1;
  for (const idx of path) {
    if (cpMap.get(idx) === next) {
      next++;
    }
  }
  return next;
}

export function canStepTo(puzzle, path, targetIdx, wallSet, cpMap) {
  const total = puzzle.size * puzzle.size;
  const tip = path[path.length - 1];

  if (!areOrthogonalNeighbors(puzzle.size, tip, targetIdx)) {
    return { allowed: false };
  }
  if (wallSet.has(edgeKey(tip, targetIdx))) {
    return { allowed: false, reason: 'Blocked by a wall barrier' };
  }
  if (path.includes(targetIdx)) {
    return { allowed: false };
  }

  const nextCp = getNextExpectedCheckpoint(puzzle, path);
  const targetCp = cpMap.get(targetIdx);
  const totalCps = puzzle.checkpoints.length;

  if (targetCp !== undefined) {
    if (targetCp !== nextCp) {
      return { allowed: false, reason: `Visit checkpoint ${nextCp} before ${targetCp}` };
    }
    if (targetCp === totalCps && path.length + 1 !== total) {
      return { allowed: false, reason: `Visit every cell before ending at ${totalCps}` };
    }
  }

  return { allowed: true };
}

export function evaluatePath(puzzle, path) {
  const totalCells = puzzle.size * puzzle.size;
  const nextCheckpoint = getNextExpectedCheckpoint(puzzle, path);
  const isSolved =
    path.length === totalCells && nextCheckpoint > puzzle.checkpoints.length;

  return {
    visitedCount: path.length,
    totalCells,
    nextCheckpoint,
    isSolved,
  };
}

/**
 * Finds the longest valid prefix matching the unique solution and advances up to 2 steps.
 */
export function getPathHint(puzzle, path) {
  const { solution } = puzzle;
  let matchLen = 0;

  while (matchLen < path.length && matchLen < solution.length && path[matchLen] === solution[matchLen]) {
    matchLen++;
  }

  const targetLen = Math.min(solution.length, matchLen + 2);
  const nextPath = solution.slice(0, targetLen);
  const hadDivergence = matchLen < path.length;

  return {
    nextPath,
    message: hadDivergence
      ? `Hint: Rewound off-track cells and extended path to step ${targetLen}.`
      : `Hint: Extended the path forward to step ${targetLen} of ${solution.length}.`,
  };
}

export function buildPathShareText(puzzle, elapsedSeconds, hintsUsed, label) {
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const hintSuffix = hintsUsed > 0 ? ` • ${hintsUsed} hint${hintsUsed > 1 ? 's' : ''}` : ' • No hints';
  const cpSet = new Set(puzzle.checkpoints);
  const rows = [];
  for (let r = 0; r < puzzle.size; r++) {
    let line = '';
    for (let c = 0; c < puzzle.size; c++) {
      const idx = r * puzzle.size + c;
      if (idx === puzzle.checkpoints[0]) line += '🟢';
      else if (idx === puzzle.checkpoints[puzzle.checkpoints.length - 1]) line += '🏁';
      else if (cpSet.has(idx)) line += '🔵';
      else line += '🟦';
    }
    rows.push(line);
  }
  return `PathLink ${label} (${puzzle.difficulty} ${puzzle.size}×${puzzle.size})\n⏱️ ${timeStr}${hintSuffix}\n\n${rows.join('\n')}`;
}
