import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import { CELL_STATE } from '../engine/puzzleLogic';

const popIn = keyframes`
  0% {
    transform: scale(0.45);
    opacity: 0;
  }
  70% {
    transform: scale(1.14);
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
`;

const pulseConflict = keyframes`
  0%, 100% {
    box-shadow: inset 0 0 0 2px rgba(220, 38, 38, 0.85);
  }
  50% {
    box-shadow: inset 0 0 0 3.5px rgba(220, 38, 38, 1);
  }
`;

const CellButton = styled.button`
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  touch-action: none;
  background-color: ${({ theme, $region }) => theme.regions[$region % theme.regions.length]};
  transition: filter 0.12s ease, background-color 0.2s ease;

  border-top: ${({ theme, $borders }) =>
    $borders.top ? `2.5px solid ${theme.borderStrong}` : `1px solid ${theme.borderSubtle}`};
  border-right: ${({ theme, $borders }) =>
    $borders.right ? `2.5px solid ${theme.borderStrong}` : `1px solid ${theme.borderSubtle}`};
  border-bottom: ${({ theme, $borders }) =>
    $borders.bottom ? `2.5px solid ${theme.borderStrong}` : `1px solid ${theme.borderSubtle}`};
  border-left: ${({ theme, $borders }) =>
    $borders.left ? `2.5px solid ${theme.borderStrong}` : `1px solid ${theme.borderSubtle}`};

  ${({ $isHinted, theme }) =>
    $isHinted &&
    css`
      box-shadow: inset 0 0 0 3px ${theme.accent};
    `}

  ${({ $hasConflict }) =>
    $hasConflict &&
    css`
      background-image: repeating-linear-gradient(
        -45deg,
        rgba(220, 38, 38, 0.18),
        rgba(220, 38, 38, 0.18) 5px,
        transparent 5px,
        transparent 10px
      );
      animation: ${pulseConflict} 1.4s ease-in-out infinite;
    `}

  &:hover {
    filter: brightness(0.96);
  }

  &:active {
    filter: brightness(0.92);
  }
`;

const CrownSvg = styled.svg`
  width: 58%;
  height: 58%;
  color: ${({ theme, $hasConflict }) => ($hasConflict ? theme.danger : theme.crownColor)};
  filter: drop-shadow(0 2px 4px ${({ theme }) => theme.crownGlow});
  animation: ${popIn} 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
  pointer-events: none;
`;

const XMarkSvg = styled.svg`
  width: 34%;
  height: 34%;
  color: ${({ theme }) => theme.xMarkColor};
  animation: ${popIn} 0.15s ease-out;
  pointer-events: none;
`;

export const GridCell = React.memo(function GridCell({
  idx,
  row,
  col,
  region,
  borders,
  state,
  hasConflict,
  isHinted,
  onPointerDown,
  onPointerEnter,
  onContextMenu,
}) {
  const label = `Row ${row + 1}, Column ${col + 1}, ${
    state === CELL_STATE.CROWN ? 'Crown' : state === CELL_STATE.MARKED_X ? 'Marked X' : 'Empty'
  }`;

  return (
    <CellButton
      type="button"
      data-cell-idx={idx}
      $region={region}
      $borders={borders}
      $hasConflict={hasConflict}
      $isHinted={isHinted}
      aria-label={label}
      onPointerDown={(e) => onPointerDown(e, idx)}
      onPointerEnter={() => onPointerEnter(idx)}
      onContextMenu={(e) => onContextMenu(e, idx)}
    >
      {state === CELL_STATE.CROWN && (
        <CrownSvg $hasConflict={hasConflict} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3.2 17.5L2 8.2C1.9 7.6 2.6 7.2 3.1 7.6L7.7 11.2L11.3 5.2C11.6 4.7 12.4 4.7 12.7 5.2L16.3 11.2L20.9 7.6C21.4 7.2 22.1 7.6 22 8.2L20.8 17.5C20.7 18.1 20.2 18.5 19.6 18.5H4.4C3.8 18.5 3.3 18.1 3.2 17.5ZM4.5 20.2C4.5 19.7 4.9 19.3 5.4 19.3H18.6C19.1 19.3 19.5 19.7 19.5 20.2C19.5 20.7 19.1 21.1 18.6 21.1H5.4C4.9 21.1 4.5 20.7 4.5 20.2Z" />
        </CrownSvg>
      )}
      {state === CELL_STATE.MARKED_X && (
        <XMarkSvg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6L18 18M18 6L6 18" />
        </XMarkSvg>
      )}
    </CellButton>
  );
});
