import { useMemo, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { getRegionAt, getRegionBorders } from '../engine/puzzleLogic';
import { GridCell } from './GridCell';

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

const GridMatrix = styled.div`
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(${({ $size }) => $size}, 1fr);
  grid-template-rows: repeat(${({ $size }) => $size}, 1fr);
  border-radius: 12px;
  overflow: hidden;
  border: 1.5px solid ${({ theme }) => theme.borderStrong};
`;

export function PuzzleBoard({
  puzzle,
  board,
  conflicts,
  hintedIdx,
  isSolved,
  onCycleCell,
  onDragPaintX,
  onDirectCrown,
  onStartDragSession,
  onEndDragSession,
}) {
  const dragStateRef = useRef({
    active: false,
    startIdx: null,
    didDrag: false,
  });

  // Precompute region borders once per puzzle for optimal render speed
  const cellMetadata = useMemo(() => {
    const list = [];
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        list.push({
          idx: r * puzzle.size + c,
          row: r,
          col: c,
          region: getRegionAt(puzzle, r, c),
          borders: getRegionBorders(puzzle, r, c),
        });
      }
    }
    return list;
  }, [puzzle]);

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!dragStateRef.current.active || isSolved) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const cellBtn = el?.closest?.('[data-cell-idx]');
      if (!cellBtn) return;
      const idx = Number(cellBtn.getAttribute('data-cell-idx'));
      if (Number.isNaN(idx) || idx === dragStateRef.current.startIdx) return;

      if (!dragStateRef.current.didDrag) {
        dragStateRef.current.didDrag = true;
        onStartDragSession(dragStateRef.current.startIdx);
      }
      onDragPaintX(idx);
    };

    const handlePointerUp = () => {
      if (!dragStateRef.current.active) return;
      const { startIdx, didDrag } = dragStateRef.current;
      dragStateRef.current.active = false;
      dragStateRef.current.startIdx = null;

      if (didDrag) {
        onEndDragSession();
      } else if (startIdx !== null && !isSolved) {
        onCycleCell(startIdx);
      }
      dragStateRef.current.didDrag = false;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isSolved, onCycleCell, onDragPaintX, onEndDragSession, onStartDragSession]);

  const handlePointerDown = (e, idx) => {
    if (isSolved || e.button === 2) return;
    e.preventDefault();
    dragStateRef.current = {
      active: true,
      startIdx: idx,
      didDrag: false,
    };
  };

  const handlePointerEnter = () => {
    // Handled uniformly via window pointermove + elementFromPoint for both mouse and touch
  };

  const handleContextMenu = (e, idx) => {
    e.preventDefault();
    if (!isSolved) {
      onDirectCrown(idx);
    }
  };

  return (
    <BoardFrame>
      <GridMatrix $size={puzzle.size} role="grid" aria-label={`CrownGrid ${puzzle.size} by ${puzzle.size} puzzle`}>
        {cellMetadata.map((cell) => (
          <GridCell
            key={cell.idx}
            idx={cell.idx}
            row={cell.row}
            col={cell.col}
            region={cell.region}
            borders={cell.borders}
            state={board[cell.idx]}
            hasConflict={conflicts.has(cell.idx)}
            isHinted={hintedIdx === cell.idx}
            onPointerDown={handlePointerDown}
            onPointerEnter={handlePointerEnter}
            onContextMenu={handleContextMenu}
          />
        ))}
      </GridMatrix>
    </BoardFrame>
  );
}
