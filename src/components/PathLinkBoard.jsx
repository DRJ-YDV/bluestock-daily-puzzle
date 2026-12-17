import { useEffect, useMemo, useRef } from 'react';
import styled, { css, keyframes } from 'styled-components';
import {
  areOrthogonalNeighbors,
  canStepTo,
  edgeKey,
  getCheckpointMap,
} from '../engine/pathlinkLogic';

const pulseTip = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
`;

const BoardFrame = styled.div`
  width: 100%;
  max-width: 460px;
  aspect-ratio: 1 / 1;
  background: ${({ theme }) => theme.surface};
  padding: 6px;
  border-radius: 18px;
  box-shadow: ${({ theme }) => theme.shadowMd};
  border: 1px solid ${({ theme }) => theme.borderSubtle};
`;

const BoardInner = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid ${({ theme }) => theme.borderStrong};
  background: ${({ theme }) => theme.surfaceMuted};
  user-select: none;
  touch-action: none;
`;

const GridCells = styled.div`
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(${({ $size }) => $size}, 1fr);
  grid-template-rows: repeat(${({ $size }) => $size}, 1fr);
`;

const PathCell = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: ${({ theme, $visited }) =>
    $visited ? theme.accentSoft : theme.surface};
  border-top: ${({ theme, $walls }) =>
    $walls.top ? `3.5px solid ${theme.borderStrong}` : `1px solid ${theme.borderSubtle}`};
  border-right: ${({ theme, $walls }) =>
    $walls.right ? `3.5px solid ${theme.borderStrong}` : `1px solid ${theme.borderSubtle}`};
  border-bottom: ${({ theme, $walls }) =>
    $walls.bottom ? `3.5px solid ${theme.borderStrong}` : `1px solid ${theme.borderSubtle}`};
  border-left: ${({ theme, $walls }) =>
    $walls.left ? `3.5px solid ${theme.borderStrong}` : `1px solid ${theme.borderSubtle}`};
  transition: background-color 0.14s ease;
`;

const PathOverlaySvg = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  pointer-events: none;
`;

const PathPolyline = styled.polyline`
  fill: none;
  stroke: ${({ theme }) => theme.accent};
  opacity: 0.48;
  stroke-linecap: round;
  stroke-linejoin: round;
`;

const CheckpointBadge = styled.div`
  position: relative;
  z-index: 3;
  width: ${({ $size }) => ($size >= 8 ? '64%' : '60%')};
  height: ${({ $size }) => ($size >= 8 ? '64%' : '60%')};
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'JetBrains Mono', monospace;
  font-size: ${({ $size }) => ($size >= 8 ? '0.78rem' : $size === 7 ? '0.86rem' : '0.95rem')};
  font-weight: 800;
  pointer-events: none;
  transition: all 0.18s ease;

  background: ${({ theme, $visited, $isNext }) =>
    $visited
      ? theme.accent
      : $isNext
      ? theme.surfaceElevated
      : theme.surface};
  color: ${({ theme, $visited }) => ($visited ? '#FFFFFF' : theme.textPrimary)};
  border: 2.5px solid
    ${({ theme, $visited, $isNext }) =>
      $visited ? theme.accent : $isNext ? theme.accent : theme.borderStrong};
  box-shadow: ${({ theme, $visited }) =>
    $visited ? '0 3px 10px rgba(79, 70, 229, 0.35)' : theme.shadowSm};

  ${({ $isTip }) =>
    $isTip &&
    css`
      animation: ${pulseTip} 1.4s ease-in-out infinite;
    `}
`;

const TipDot = styled.div`
  position: relative;
  z-index: 3;
  width: 28%;
  height: 28%;
  border-radius: 999px;
  background: ${({ theme }) => theme.accent};
  box-shadow: 0 0 0 4px ${({ theme }) => theme.accentSoft};
  pointer-events: none;
`;

export function PathLinkBoard({
  puzzle,
  path,
  nextCheckpoint,
  isSolved,
  onPathChange,
  onBlockedReason,
}) {
  const dragActiveRef = useRef(false);
  const pathRef = useRef(path);
  const dragSnapshotRef = useRef(null);

  useEffect(() => {
    pathRef.current = path;
  }, [path]);

  const wallSet = useMemo(() => new Set(puzzle.walls || []), [puzzle.walls]);
  const cpMap = useMemo(() => getCheckpointMap(puzzle), [puzzle]);
  const visitedSet = useMemo(() => new Set(path), [path]);

  const cellWalls = useMemo(() => {
    const { size } = puzzle;
    const list = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const idx = r * size + c;
        list.push({
          idx,
          walls: {
            top: r > 0 && wallSet.has(edgeKey(idx, idx - size)),
            bottom: r < size - 1 && wallSet.has(edgeKey(idx, idx + size)),
            left: c > 0 && wallSet.has(edgeKey(idx, idx - 1)),
            right: c < size - 1 && wallSet.has(edgeKey(idx, idx + 1)),
          },
        });
      }
    }
    return list;
  }, [puzzle, wallSet]);

  const tryMoveToCell = (idx) => {
    const current = pathRef.current;
    if (current.length === 0) return;
    const tip = current[current.length - 1];
    if (idx === tip) return;

    // Backtrack if stepping back onto the previous cell or any earlier cell in the path
    const existingPos = current.indexOf(idx);
    if (existingPos !== -1) {
      if (existingPos === current.length - 2 || areOrthogonalNeighbors(puzzle.size, tip, idx)) {
        const truncated = current.slice(0, existingPos + 1);
        pathRef.current = truncated;
        onPathChange(truncated, dragSnapshotRef.current, false);
        onBlockedReason('');
      }
      return;
    }

    const check = canStepTo(puzzle, current, idx, wallSet, cpMap);
    if (check.allowed) {
      const next = [...current, idx];
      pathRef.current = next;
      onPathChange(next, dragSnapshotRef.current, false);
      onBlockedReason('');
    } else if (check.reason) {
      onBlockedReason(check.reason);
    }
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!dragActiveRef.current || isSolved) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const cellEl = el?.closest?.('[data-pl-idx]');
      if (!cellEl) return;
      const idx = Number(cellEl.getAttribute('data-pl-idx'));
      if (!Number.isNaN(idx)) {
        tryMoveToCell(idx);
      }
    };

    const handlePointerUp = () => {
      if (!dragActiveRef.current) return;
      dragActiveRef.current = false;
      if (dragSnapshotRef.current) {
        onPathChange(pathRef.current, dragSnapshotRef.current, true);
        dragSnapshotRef.current = null;
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  });

  const handlePointerDown = (e, idx) => {
    if (isSolved || e.button === 2) return;
    e.preventDefault();
    const current = pathRef.current;
    dragSnapshotRef.current = [...current];
    dragActiveRef.current = true;

    const existingPos = current.indexOf(idx);
    if (existingPos !== -1) {
      // Clicking an earlier cell on the path rewinds to it so user can drag from there
      if (existingPos < current.length - 1) {
        const truncated = current.slice(0, existingPos + 1);
        pathRef.current = truncated;
        onPathChange(truncated, dragSnapshotRef.current, false);
      }
      onBlockedReason('');
      return;
    }

    // Or tapping an orthogonal neighbor of the tip steps straight into it
    tryMoveToCell(idx);
  };

  // Compute SVG polyline points in 0..100 viewBox coordinate space
  const polylinePoints = useMemo(() => {
    const { size } = puzzle;
    return path
      .map((idx) => {
        const r = Math.floor(idx / size);
        const c = idx % size;
        const x = ((c + 0.5) / size) * 100;
        const y = ((r + 0.5) / size) * 100;
        return `${x},${y}`;
      })
      .join(' ');
  }, [path, puzzle]);

  const tipIdx = path[path.length - 1];
  const strokeWidth = Math.max(4, 34 / puzzle.size);

  return (
    <BoardFrame>
      <BoardInner role="grid" aria-label={`PathLink ${puzzle.size} by ${puzzle.size} puzzle`}>
        <PathOverlaySvg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {path.length >= 2 && (
            <PathPolyline points={polylinePoints} strokeWidth={strokeWidth} />
          )}
        </PathOverlaySvg>

        <GridCells $size={puzzle.size}>
          {cellWalls.map(({ idx, walls }) => {
            const cpNum = cpMap.get(idx);
            const isVisited = visitedSet.has(idx);
            const isTip = idx === tipIdx;

            return (
              <PathCell
                key={idx}
                data-pl-idx={idx}
                $visited={isVisited}
                $walls={walls}
                onPointerDown={(e) => handlePointerDown(e, idx)}
              >
                {cpNum !== undefined ? (
                  <CheckpointBadge
                    $size={puzzle.size}
                    $visited={isVisited}
                    $isNext={cpNum === nextCheckpoint}
                    $isTip={isTip && !isSolved}
                  >
                    {cpNum}
                  </CheckpointBadge>
                ) : (
                  isTip && !isSolved && <TipDot />
                )}
              </PathCell>
            );
          })}
        </GridCells>
      </BoardInner>
    </BoardFrame>
  );
}
