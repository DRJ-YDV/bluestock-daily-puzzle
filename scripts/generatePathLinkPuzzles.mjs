/**
 * Deterministic generator for uniquely solvable PathLink (Zip-style) puzzles.
 * Generates 100 verified puzzles across 5x5, 6x6, 7x7, and 8x8 grids.
 * Each puzzle has numbered checkpoints (1..K) and optional wall barriers such that
 * exactly ONE Hamiltonian path visits 1..K in order and covers every cell.
 */
import fs from 'node:fs';
import path from 'node:path';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function getNeighbors(n, idx) {
  const r = Math.floor(idx / n);
  const c = idx % n;
  const out = [];
  for (const [dr, dc] of DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
      out.push(nr * n + nc);
    }
  }
  return out;
}

function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

// Generate a random Hamiltonian path on an n x n grid using Warnsdorff heuristic + randomness
function generateHamiltonianPath(n, rng) {
  const total = n * n;
  const start = Math.floor(rng() * total);
  const visited = new Array(total).fill(false);
  const path = [start];
  visited[start] = true;

  let steps = 0;
  function dfs(curr) {
    if (path.length === total) return true;
    if (++steps > 8000) return false;

    const neighbors = getNeighbors(n, curr).filter((nb) => !visited[nb]);
    // Sort by Warnsdorff degree with small random jitter
    neighbors.sort((a, b) => {
      const degA = getNeighbors(n, a).filter((x) => !visited[x]).length;
      const degB = getNeighbors(n, b).filter((x) => !visited[x]).length;
      return degA - degB + (rng() - 0.5) * 0.9;
    });

    for (const next of neighbors) {
      visited[next] = true;
      path.push(next);
      if (dfs(next)) return true;
      path.pop();
      visited[next] = false;
    }
    return false;
  }

  return dfs(start) ? path : null;
}

// Count valid Hamiltonian paths matching checkpoints and walls (stops early at 2)
function countSolutions(n, checkpoints, wallSet, maxNodes = 60000) {
  const total = n * n;
  const checkpointMap = new Map();
  checkpoints.forEach((cellIdx, i) => checkpointMap.set(cellIdx, i + 1));
  const totalCheckpoints = checkpoints.length;

  const visited = new Array(total).fill(false);
  const start = checkpoints[0];
  visited[start] = true;
  let solutions = 0;
  let nodes = 0;
  let aborted = false;

  function dfs(curr, nextCpNum, depth) {
    if (aborted) return;
    if (++nodes > maxNodes) {
      aborted = true;
      return;
    }

    if (depth === total) {
      if (curr === checkpoints[totalCheckpoints - 1] && nextCpNum > totalCheckpoints) {
        solutions++;
      }
      return;
    }

    const r = Math.floor(curr / n);
    const c = curr % n;

    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
      const next = nr * n + nc;
      if (visited[next]) continue;
      if (wallSet.has(edgeKey(curr, next))) continue;

      const cp = checkpointMap.get(next);
      if (cp !== undefined && cp !== nextCpNum) continue;

      // Pruning: cannot reach end checkpoint early unless it's the final cell
      if (cp === totalCheckpoints && depth + 1 !== total) continue;

      visited[next] = true;
      dfs(next, cp !== undefined ? nextCpNum + 1 : nextCpNum, depth + 1);
      visited[next] = false;

      if (solutions >= 2 || aborted) return;
    }
  }

  dfs(start, 2, 1);
  if (aborted) return -1;
  return solutions;
}

const TARGETS = [
  { size: 5, difficulty: 'Easy', count: 25, cpCount: 6, wallRatio: 0.15 },
  { size: 6, difficulty: 'Medium', count: 35, cpCount: 8, wallRatio: 0.25 },
  { size: 7, difficulty: 'Hard', count: 25, cpCount: 10, wallRatio: 0.34 },
  { size: 8, difficulty: 'Expert', count: 15, cpCount: 13, wallRatio: 0.42 },
];

const allPuzzles = [];
const seenKeys = new Set();
let globalId = 1;

for (const tier of TARGETS) {
  const { size, difficulty, count, cpCount, wallRatio } = tier;
  const total = size * size;
  const rng = mulberry32(size * 99991 + 77);
  let generated = 0;
  let attempts = 0;

  while (generated < count && attempts < 15000) {
    attempts++;
    const solPath = generateHamiltonianPath(size, rng);
    if (!solPath) continue;

    // Pick evenly spaced checkpoints along solPath + slight jitter
    const cpIndices = [0];
    const step = (total - 1) / (cpCount - 1);
    for (let k = 1; k < cpCount - 1; k++) {
      const base = Math.round(k * step);
      const jitter = Math.floor(rng() * 3) - 1;
      const idx = Math.max(cpIndices[cpIndices.length - 1] + 2, Math.min(total - 2, base + jitter));
      if (idx < total - 1 && !cpIndices.includes(idx)) {
        cpIndices.push(idx);
      }
    }
    if (cpIndices[cpIndices.length - 1] !== total - 1) {
      cpIndices.push(total - 1);
    }
    const checkpoints = cpIndices.map((pIdx) => solPath[pIdx]);

    // Collect non-solution orthogonal edges that can serve as walls
    const solEdges = new Set();
    for (let i = 0; i < solPath.length - 1; i++) {
      solEdges.add(edgeKey(solPath[i], solPath[i + 1]));
    }

    const candidateWalls = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const a = r * size + c;
        if (c + 1 < size) {
          const b = a + 1;
          const ek = edgeKey(a, b);
          if (!solEdges.has(ek)) candidateWalls.push(ek);
        }
        if (r + 1 < size) {
          const b = a + size;
          const ek = edgeKey(a, b);
          if (!solEdges.has(ek)) candidateWalls.push(ek);
        }
      }
    }

    // Shuffle candidate walls and pick a subset
    for (let i = candidateWalls.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [candidateWalls[i], candidateWalls[j]] = [candidateWalls[j], candidateWalls[i]];
    }
    const wallCount = Math.floor(candidateWalls.length * wallRatio);
    const walls = candidateWalls.slice(0, wallCount).sort();
    const wallSet = new Set(walls);

    const solCount = countSolutions(size, checkpoints, wallSet);
    if (solCount !== 1) continue;

    const key = `${size}:${checkpoints.join(',')}:${walls.join(',')}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    allPuzzles.push({
      id: globalId++,
      size,
      difficulty,
      checkpoints,
      walls,
      solution: solPath,
    });
    generated++;
  }

  console.log(`PathLink ${size}x${size} (${difficulty}): generated ${generated}/${count} in ${attempts} attempts`);
}

const outContent = `/**
 * Verified PathLink (Zip-style) puzzle bank (${allPuzzles.length} unique, uniquely-solvable configurations).
 * Each puzzle encodes numbered checkpoints, optional edge walls, and the unique Hamiltonian path solution.
 */
export const PATHLINK_PUZZLES = ${JSON.stringify(allPuzzles, null, 2)};\n`;

const outPath = path.resolve('src/data/pathlinkPuzzles.js');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, outContent, 'utf8');
console.log(`Wrote ${allPuzzles.length} PathLink puzzles to ${outPath}`);
