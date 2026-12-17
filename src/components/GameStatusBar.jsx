import styled from 'styled-components';
import { Calendar, CheckCircle2, Clock, Crown, Route, Sparkles } from 'lucide-react';
import { formatTime } from '../engine/puzzleLogic';
import { breakpoints } from '../styles/theme';

const Bar = styled.div`
  width: 100%;
  max-width: 460px;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const PuzzleMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const ModeBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.65rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  background: ${({ theme, $isDaily }) => ($isDaily ? theme.accentSoft : theme.surfaceMuted)};
  color: ${({ theme, $isDaily }) => ($isDaily ? theme.accent : theme.textPrimary)};
`;

const DiffBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.28rem 0.6rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.borderSubtle};
  color: ${({ theme }) => theme.textSecondary};
`;

const SolvedPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.28rem 0.55rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${({ theme }) => theme.successSoft};
  color: ${({ theme }) => theme.success};
`;

const MetricsRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.borderSubtle};
  border-radius: 14px;
  padding: 0.5rem 0.75rem;
  box-shadow: ${({ theme }) => theme.shadowSm};
`;

const MetricItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: ${({ theme }) => theme.textSecondary};

  strong {
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    font-size: 0.875rem;
    color: ${({ theme }) => theme.textPrimary};
  }
`;

const AutoXToggle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.625rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${({ theme, $enabled }) => ($enabled ? theme.accent : theme.surfaceMuted)};
  color: ${({ theme, $enabled }) => ($enabled ? '#FFFFFF' : theme.textSecondary)};
  transition: all 0.15s ease;

  &:hover {
    opacity: 0.92;
  }

  @media (min-width: ${breakpoints.sm}) {
    font-size: 0.78rem;
  }
`;

const TargetPill = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.28rem 0.6rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
  background: ${({ theme }) => theme.accentSoft};
  color: ${({ theme }) => theme.accent};
`;

export function GameStatusBar({
  gameType,
  puzzle,
  isDailyMode,
  dailyNumber,
  elapsedSeconds,
  crownsCount,
  visitedCount,
  totalCells,
  nextCheckpoint,
  isAlreadySolved,
  autoX,
  onToggleAutoX,
}) {
  return (
    <Bar>
      <TopRow>
        <PuzzleMeta>
          <ModeBadge $isDaily={isDailyMode}>
            {isDailyMode ? <Calendar size={13} /> : <Sparkles size={13} />}
            {isDailyMode ? `Daily #${dailyNumber}` : `Puzzle #${puzzle.id}`}
          </ModeBadge>
          <DiffBadge>
            {puzzle.difficulty} · {puzzle.size}×{puzzle.size}
          </DiffBadge>
          {isAlreadySolved && (
            <SolvedPill>
              <CheckCircle2 size={13} /> Solved
            </SolvedPill>
          )}
        </PuzzleMeta>
      </TopRow>

      <MetricsRow>
        <MetricItem title="Elapsed time">
          <Clock size={15} />
          <strong>{formatTime(elapsedSeconds)}</strong>
        </MetricItem>

        {gameType === 'crowngrid' ? (
          <>
            <MetricItem title="Crowns placed">
              <Crown size={15} />
              <strong>
                {crownsCount}/{puzzle.size}
              </strong>
            </MetricItem>

            <AutoXToggle
              type="button"
              $enabled={autoX}
              onClick={onToggleAutoX}
              aria-pressed={autoX}
              title="Automatically mark invalid cells with X when placing a crown"
            >
              Auto-X {autoX ? 'ON' : 'OFF'}
            </AutoXToggle>
          </>
        ) : (
          <>
            <MetricItem title="Cells connected">
              <Route size={15} />
              <strong>
                {visitedCount}/{totalCells}
              </strong>
            </MetricItem>

            <TargetPill>
              {nextCheckpoint > puzzle.checkpoints.length
                ? 'Path Complete'
                : `Next: #${nextCheckpoint}`}
            </TargetPill>
          </>
        )}
      </MetricsRow>
    </Bar>
  );
}
