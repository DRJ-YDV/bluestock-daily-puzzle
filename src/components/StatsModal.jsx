import styled from 'styled-components';
import { Award, Clock, Flame, Target } from 'lucide-react';
import { formatTime } from '../engine/puzzleLogic';
import { ModalShell } from './ModalShell';

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.625rem;
  margin-bottom: 1.25rem;
`;

const Card = styled.div`
  background: ${({ theme }) => theme.surfaceMuted};
  border-radius: 14px;
  padding: 0.875rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const CardTop = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.textMuted};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const CardValue = styled.strong`
  font-family: 'JetBrains Mono', monospace;
  font-size: 1.375rem;
  font-weight: 700;
  color: ${({ theme }) => theme.textPrimary};
`;

const TierList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
`;

const SectionLabel = styled.h3`
  font-size: 0.8125rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${({ theme }) => theme.textMuted};
  margin-bottom: 0.5rem;
`;

const TierRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

const TierMeta = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.8125rem;
  font-weight: 700;
  color: ${({ theme }) => theme.textSecondary};

  strong {
    color: ${({ theme }) => theme.textPrimary};
    font-family: 'JetBrains Mono', monospace;
  }
`;

const ProgressTrack = styled.div`
  height: 8px;
  border-radius: 999px;
  background: ${({ theme }) => theme.surfaceMuted};
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  width: ${({ $pct }) => `${$pct}%`};
  background: ${({ theme }) => theme.accent};
  border-radius: 999px;
  transition: width 0.35s ease;
`;

export default function StatsModal({ gameType, puzzles, solvedRecords, stats, onClose }) {
  const gameTitle = gameType === 'crowngrid' ? 'CrownGrid' : 'PathLink';
  const solvedEntries = Object.values(solvedRecords);
  const totalSolved = solvedEntries.length;
  const avgTime =
    totalSolved > 0
      ? Math.round(solvedEntries.reduce((sum, r) => sum + r.bestTime, 0) / totalSolved)
      : 0;
  const cleanSolves = solvedEntries.filter((r) => r.hintsUsed === 0).length;

  const tiers = ['Easy', 'Medium', 'Hard', 'Expert'];

  return (
    <ModalShell title={`${gameTitle} Statistics`} onClose={onClose}>
      <SummaryGrid>
        <Card>
          <CardTop>
            <Target size={14} /> Solved
          </CardTop>
          <CardValue>
            {totalSolved}/{puzzles.length}
          </CardValue>
        </Card>

        <Card>
          <CardTop>
            <Flame size={14} /> Daily Streak
          </CardTop>
          <CardValue>{stats.currentStreak}</CardValue>
        </Card>

        <Card>
          <CardTop>
            <Clock size={14} /> Avg Time
          </CardTop>
          <CardValue>{totalSolved > 0 ? formatTime(avgTime) : '--:--'}</CardValue>
        </Card>

        <Card>
          <CardTop>
            <Award size={14} /> Pure Solves
          </CardTop>
          <CardValue>{cleanSolves}</CardValue>
        </Card>
      </SummaryGrid>

      <SectionLabel>Progress by Difficulty</SectionLabel>
      <TierList>
        {tiers.map((tier) => {
          const tierPuzzles = puzzles.filter((p) => p.difficulty === tier);
          const tierSolved = tierPuzzles.filter((p) => Boolean(solvedRecords[p.id])).length;
          const pct = tierPuzzles.length > 0 ? Math.round((tierSolved / tierPuzzles.length) * 100) : 0;
          return (
            <TierRow key={tier}>
              <TierMeta>
                <span>{tier}</span>
                <strong>
                  {tierSolved}/{tierPuzzles.length}
                </strong>
              </TierMeta>
              <ProgressTrack>
                <ProgressFill $pct={pct} />
              </ProgressTrack>
            </TierRow>
          );
        })}
      </TierList>
    </ModalShell>
  );
}
