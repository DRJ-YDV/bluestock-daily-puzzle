import styled from 'styled-components';
import { ChevronRight, Lightbulb, RotateCcw, Undo2 } from 'lucide-react';

const ControlsWrap = styled.div`
  width: 100%;
  max-width: 460px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
`;

const ControlButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  padding: 0.625rem 0.5rem;
  border-radius: 14px;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${({ theme, $variant }) =>
    $variant === 'primary' ? theme.accent : theme.surface};
  color: ${({ theme, $variant }) =>
    $variant === 'primary' ? '#FFFFFF' : theme.textPrimary};
  border: 1px solid
    ${({ theme, $variant }) =>
      $variant === 'primary' ? theme.accent : theme.borderSubtle};
  box-shadow: ${({ theme }) => theme.shadowSm};
  transition: transform 0.1s ease, background-color 0.15s ease, opacity 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ theme, $variant }) =>
      $variant === 'primary' ? theme.accentHover : theme.surfaceMuted};
  }

  &:active:not(:disabled) {
    transform: scale(0.97);
  }

  &:disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }
`;

export function ControlBar({
  canUndo,
  canReset,
  isSolved,
  onUndo,
  onReset,
  onHint,
  onNextPuzzle,
}) {
  return (
    <ControlsWrap>
      <ControlButton type="button" onClick={onUndo} disabled={!canUndo || isSolved}>
        <Undo2 size={18} />
        <span>Undo</span>
      </ControlButton>

      <ControlButton type="button" onClick={onReset} disabled={!canReset || isSolved}>
        <RotateCcw size={18} />
        <span>Clear</span>
      </ControlButton>

      <ControlButton type="button" onClick={onHint} disabled={isSolved}>
        <Lightbulb size={18} />
        <span>Hint</span>
      </ControlButton>

      <ControlButton type="button" $variant="primary" onClick={onNextPuzzle}>
        <ChevronRight size={18} />
        <span>Next</span>
      </ControlButton>
    </ControlsWrap>
  );
}
