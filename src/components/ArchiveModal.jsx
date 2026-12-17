import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { Calendar, Check } from 'lucide-react';
import { formatTime } from '../engine/puzzleLogic';
import { ModalShell } from './ModalShell';

const FilterTabs = styled.div`
  display: flex;
  gap: 0.375rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
`;

const TabBtn = styled.button`
  padding: 0.38rem 0.75rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  background: ${({ theme, $active }) => ($active ? theme.accent : theme.surfaceMuted)};
  color: ${({ theme, $active }) => ($active ? '#FFFFFF' : theme.textSecondary)};
  transition: all 0.15s ease;
`;

const DailyBanner = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-radius: 14px;
  margin-bottom: 1rem;
  background: ${({ theme }) => theme.accentSoft};
  color: ${({ theme }) => theme.accent};
  font-weight: 700;
  font-size: 0.875rem;
  border: 1px solid ${({ theme }) => theme.accent};
  text-align: left;

  &:hover {
    opacity: 0.92;
  }
`;

const LevelGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
  gap: 0.5rem;
`;

const LevelTile = styled.button`
  position: relative;
  padding: 0.65rem 0.4rem;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  background: ${({ theme, $active, $solved }) =>
    $active ? theme.accent : $solved ? theme.successSoft : theme.surfaceMuted};
  color: ${({ theme, $active }) => ($active ? '#FFFFFF' : theme.textPrimary)};
  border: 1px solid
    ${({ theme, $active, $solved }) =>
      $active ? theme.accent : $solved ? theme.success : 'transparent'};
  transition: transform 0.1s ease;

  &:hover {
    transform: translateY(-1px);
  }

  strong {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.875rem;
    font-weight: 700;
  }

  span {
    font-size: 0.6875rem;
    font-weight: 600;
    opacity: 0.82;
  }
`;

const CheckBadge = styled.span`
  position: absolute;
  top: 5px;
  right: 5px;
  color: ${({ theme, $active }) => ($active ? '#FFFFFF' : theme.success)};
`;

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard', 'Expert'];

export default function ArchiveModal({
  gameType,
  puzzles,
  currentPuzzleId,
  dailyNumber,
  dailyPuzzleId,
  solvedRecords,
  onSelectPuzzle,
  onSelectDaily,
  onClose,
}) {
  const [filter, setFilter] = useState('All');
  const gameTitle = gameType === 'crowngrid' ? 'CrownGrid' : 'PathLink';

  const filtered = useMemo(() => {
    if (filter === 'All') return puzzles;
    return puzzles.filter((p) => p.difficulty === filter);
  }, [puzzles, filter]);

  const solvedCount = Object.keys(solvedRecords).length;

  return (
    <ModalShell
      title={`${gameTitle} Archive (${solvedCount}/${puzzles.length} Solved)`}
      maxWidth="540px"
      onClose={onClose}
    >
      <DailyBanner type="button" onClick={onSelectDaily}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={17} />
          Today&apos;s {gameTitle} Daily (#{dailyNumber})
        </span>
        <span>{solvedRecords[dailyPuzzleId] ? 'Completed ✓' : 'Play →'}</span>
      </DailyBanner>

      <FilterTabs>
        {DIFFICULTIES.map((tier) => (
          <TabBtn key={tier} type="button" $active={filter === tier} onClick={() => setFilter(tier)}>
            {tier}
          </TabBtn>
        ))}
      </FilterTabs>

      <LevelGrid>
        {filtered.map((p) => {
          const record = solvedRecords[p.id];
          const isActive = p.id === currentPuzzleId;
          return (
            <LevelTile
              key={p.id}
              type="button"
              $active={isActive}
              $solved={Boolean(record)}
              onClick={() => onSelectPuzzle(p.id)}
            >
              {record && (
                <CheckBadge $active={isActive} aria-label="Solved">
                  <Check size={12} strokeWidth={3} />
                </CheckBadge>
              )}
              <strong>#{p.id}</strong>
              <span>{record ? formatTime(record.bestTime) : `${p.size}×${p.size}`}</span>
            </LevelTile>
          );
        })}
      </LevelGrid>
    </ModalShell>
  );
}
