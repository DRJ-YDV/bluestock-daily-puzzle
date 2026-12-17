import { useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { ArrowRight, Check, Copy, Flame, Trophy } from 'lucide-react';
import { buildShareText, formatTime } from '../engine/puzzleLogic';
import { buildPathShareText } from '../engine/pathlinkLogic';
import { ModalShell } from './ModalShell';

const celebrate = keyframes`
  0% { transform: scale(0.7) rotate(-8deg); opacity: 0; }
  65% { transform: scale(1.1) rotate(3deg); opacity: 1; }
  100% { transform: scale(1) rotate(0); opacity: 1; }
`;

const Hero = styled.div`
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
`;

const TrophyBadge = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 18px;
  background: ${({ theme }) => theme.goldSoft};
  color: ${({ theme }) => theme.gold};
  display: grid;
  place-items: center;
  animation: ${celebrate} 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
`;

const Heading = styled.h3`
  font-size: 1.375rem;
  font-weight: 800;
  letter-spacing: -0.02em;
`;

const Subtext = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.textSecondary};
`;

const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.625rem;
  margin-bottom: 1.25rem;
`;

const StatBox = styled.div`
  background: ${({ theme }) => theme.surfaceMuted};
  border-radius: 14px;
  padding: 0.75rem 0.5rem;
  text-align: center;

  span {
    display: block;
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: ${({ theme }) => theme.textMuted};
    margin-bottom: 0.2rem;
  }

  strong {
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.125rem;
    font-weight: 700;
    color: ${({ theme }) => theme.textPrimary};
  }
`;

const ActionStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
`;

const PrimaryBtn = styled.button`
  width: 100%;
  padding: 0.8rem 1rem;
  border-radius: 14px;
  background: ${({ theme }) => theme.accent};
  color: #ffffff;
  font-size: 0.9375rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background-color 0.15s ease;

  &:hover {
    background: ${({ theme }) => theme.accentHover};
  }
`;

const SecondaryBtn = styled.button`
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 14px;
  background: ${({ theme }) => theme.surfaceMuted};
  color: ${({ theme }) => theme.textPrimary};
  font-size: 0.875rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;

  &:hover {
    filter: brightness(0.96);
  }
`;

export default function VictoryModal({
  gameType,
  puzzle,
  isDailyMode,
  dailyNumber,
  elapsedSeconds,
  hintsUsed,
  streak,
  onNextPuzzle,
  onClose,
}) {
  const [copied, setCopied] = useState(false);
  const label = isDailyMode ? `Daily #${dailyNumber}` : `#${puzzle.id}`;
  const gameTitle = gameType === 'crowngrid' ? 'CrownGrid' : 'PathLink';

  const handleShare = async () => {
    const text =
      gameType === 'crowngrid'
        ? buildShareText(puzzle, elapsedSeconds, hintsUsed, label)
        : buildPathShareText(puzzle, elapsedSeconds, hintsUsed, label);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  return (
    <ModalShell title={`${gameTitle} Complete`} onClose={onClose}>
      <Hero>
        <TrophyBadge>
          <Trophy size={30} />
        </TrophyBadge>
        <Heading>Flawless Logic!</Heading>
        <Subtext>
          You solved {gameTitle} {label} ({puzzle.difficulty} · {puzzle.size}×{puzzle.size}).
        </Subtext>
      </Hero>

      <StatGrid>
        <StatBox>
          <span>Time</span>
          <strong>{formatTime(elapsedSeconds)}</strong>
        </StatBox>
        <StatBox>
          <span>Hints</span>
          <strong>{hintsUsed}</strong>
        </StatBox>
        <StatBox>
          <span>Streak</span>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Flame size={15} color="#D97706" />
            {streak}
          </strong>
        </StatBox>
      </StatGrid>

      <ActionStack>
        <PrimaryBtn type="button" onClick={handleShare}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? 'Result Copied to Clipboard!' : 'Share Result Grid'}
        </PrimaryBtn>
        <SecondaryBtn type="button" onClick={onNextPuzzle}>
          <span>Play Next Puzzle</span>
          <ArrowRight size={17} />
        </SecondaryBtn>
      </ActionStack>
    </ModalShell>
  );
}
