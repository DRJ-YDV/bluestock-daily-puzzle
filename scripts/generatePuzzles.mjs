/**
 * Fast deterministic generator for uniquely solvable CrownGrid (Queens-style) puzzles.
 * Uses seeded region growth + targeted uniqueness refinement to produce 120 verified
 * puzzles (25 Easy 5x5, 35 Medium 6x6, 35 Hard 7x7, 25 Expert 8x8) in seconds.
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

function findValidPlacements(n) {
  const results = [];
  const cols = new Array(n).fill(-1);
  const usedCols = new Array(n).fill(false);

  function backtrack(row) {
    if (row === n) {
      results.push([...cols]);
      return;
    }
    for (let col = 0; col < n; col++) {
      if (usedCols[col]) continue;
      if (row > 0 && Math.abs(cols[row - 1] - col) <= 1) continue;
      cols[row] = col;
      usedCols[col] = true;
      backtrack(row + 1);
      usedCols[col] = false;
    }
  }
  backtrack(0);
  return results;
}

// Returns up to 2 valid solutions for the given region board
function findUpToTwoSolutions(n, regions, validPlacements) {
  const found = [];
  for (let i = 0; i < validPlacements.length; i++) {
    const sol = validPlacements[i];
    let seenMask = 0;
    let ok = true;
    for (let r = 0; r < n; r++) {
      const reg = regions[r * n + sol[r]];
      const bit = 1 << reg;
      if (seenMask & bit) {
        ok = false;
        break;
      }
      seenMask |= bit;
    }
    if (ok) {
      found.push(sol);
      if (found.length >= 2) return found;
    }
  }
  return found;
}

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

// Check if all cells of a specific region remain orthogonally connected
function isRegionConnected(n, regions, targetReg) {
  let start = -1;
  let total = 0;
  for (let i = 0; i < regions.length; i++) {
    if (regions[i] === targetReg) {
      if (start === -1) start = i;
      total++;
    }
  }
  if (total === 0) return false;
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    const curr = queue.pop();
    const r = Math.floor(curr / n);
    const c = curr % n;
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
        const next = nr * n + nc;
        if (regions[next] === targetReg && !visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
  }
  return visited.size === total;
}

function buildRegionsFromSolution(n, sol, rng) {
  const total = n * n;
  const regions = new Array(total).fill(-1);
  const frontiers = Array.from({ length: n }, () => []);
  const sizes = new Array(n).fill(1);

  for (let r = 0; r < n; r++) {
    const idx = r * n + sol[r];
    regions[idx] = r;
    frontiers[r].push(idx);
  }

  let assigned = n;
  while (assigned < total) {
    const candidates = [];
    for (let reg = 0; reg < n; reg++) {
      if (frontiers[reg].length > 0) candidates.push(reg);
    }
    if (candidates.length === 0) break;

    candidates.sort((a, b) => sizes[a] - sizes[b]);
    const pickIdx = Math.floor(Math.pow(rng(), 1.6) * candidates.length);
    const reg = candidates[pickIdx];

    const frontier = frontiers[reg];
    const cellIdx = frontier[Math.floor(rng() * frontier.length)];
    const r = Math.floor(cellIdx / n);
    const c = cellIdx % n;

    const emptyNeighbors = [];
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
        const nIdx = nr * n + nc;
        if (regions[nIdx] === -1) emptyNeighbors.push(nIdx);
      }
    }

    if (emptyNeighbors.length === 0) {
      frontier.splice(frontier.indexOf(cellIdx), 1);
      continue;
    }

    const chosen = emptyNeighbors[Math.floor(rng() * emptyNeighbors.length)];
    regions[chosen] = reg;
    frontier.push(chosen);
    sizes[reg]++;
    assigned++;
  }

  return assigned === total ? regions : null;
}

function canonicalize(regions, n) {
  const remap = new Array(n).fill(-1);
  let nextId = 0;
  return regions.map((id) => {
    if (remap[id] === -1) remap[id] = nextId++;
    return remap[id];
  });
}

// Refine regions by reassigning cells along alternative solutions until unique
function refineToUnique(n, regions, targetSol, validPlacements, rng) {
  const targetCells = new Set(targetSol.map((c, r) => r * n + c));

  for (let step = 0; step < 60; step++) {
    const sols = findUpToTwoSolutions(n, regions, validPlacements);
    if (sols.length === 1) return regions;
    if (sols.length === 0) return null;

    // Pick the competing solution that isn't targetSol
    const altSol = sols[0].every((c, r) => c === targetSol[r]) ? sols[1] : sols[0];

    // Collect cells in altSol that are NOT in targetSol (moving one of these to another region can break altSol)
    const diffIndices = [];
    for (let r = 0; r < n; r++) {
      const idx = r * n + altSol[r];
      if (!targetCells.has(idx)) diffIndices.push(idx);
    }

    let mutated = false;
    // Shuffle diffIndices
    for (let i = diffIndices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [diffIndices[i], diffIndices[j]] = [diffIndices[j], diffIndices[i]];
    }

    for (const idx of diffIndices) {
      const oldReg = regions[idx];
      const r = Math.floor(idx / n);
      const c = idx % n;
      const neighborRegs = [];
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
          const nReg = regions[nr * n + nc];
          if (nReg !== oldReg && !neighborRegs.includes(nReg)) {
            neighborRegs.push(nReg);
          }
        }
      }
      if (neighborRegs.length === 0) continue;

      for (const newReg of neighborRegs) {
        regions[idx] = newReg;
        if (isRegionConnected(n, regions, oldReg)) {
          mutated = true;
          break;
        }
        regions[idx] = oldReg;
      }
      if (mutated) break;
    }

    if (!mutated) return null;
  }
  return null;
}

const TARGETS = [
  { size: 5, difficulty: 'Easy', count: 25 },
  { size: 6, difficulty: 'Medium', count: 35 },
  { size: 7, difficulty: 'Hard', count: 35 },
  { size: 8, difficulty: 'Expert', count: 25 },
];

const allPuzzles = [];
const seenLayouts = new Set();
let globalId = 1;

for (const tier of TARGETS) {
  const { size, difficulty, count } = tier;
  const validPlacements = findValidPlacements(size);
  const rng = mulberry32(size * 104729 + 42);
  let generated = 0;
  let attempts = 0;

  while (generated < count && attempts < 20000) {
    attempts++;
    const sol = validPlacements[Math.floor(rng() * validPlacements.length)];
    const rawRegions = buildRegionsFromSolution(size, sol, rng);
    if (!rawRegions) continue;

    const refined = refineToUnique(size, rawRegions, sol, validPlacements, rng);
    if (!refined) continue;

    const canonical = canonicalize(refined, size);
    const layoutKey = `${size}:${canonical.join('')}`;
    if (seenLayouts.has(layoutKey)) continue;

    // Double-check uniqueness after canonicalization
    const verify = findUpToTwoSolutions(size, canonical, validPlacements);
    if (verify.length !== 1) continue;

    seenLayouts.add(layoutKey);
    allPuzzles.push({
      id: globalId++,
      size,
      difficulty,
      regions: canonical.join(''),
      solution: sol,
    });
    generated++;
  }
  console.log(`Size ${size} (${difficulty}): generated ${generated}/${count} in ${attempts} attempts`);
}

const outContent = `/**
 * Verified CrownGrid puzzle bank (${allPuzzles.length} unique, uniquely-solvable configurations).
 * Each puzzle encodes a contiguous N-region board string and its unique crown column solution per row.
 */
export const PUZZLES = ${JSON.stringify(allPuzzles, null, 2)};\n`;

const outPath = path.resolve('src/data/puzzles.js');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, outContent, 'utf8');
console.log(`Wrote ${allPuzzles.length} puzzles to ${outPath}`);
