import { useState } from 'react';
import styled from 'styled-components';
import { ModalShell } from './ModalShell';

const TabBar = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.375rem;
  background: ${({ theme }) => theme.surfaceMuted};
  padding: 0.25rem;
  border-radius: 12px;
  margin-bottom: 1rem;
`;

const TabBtn = styled.button`
  padding: 0.45rem 0.75rem;
  border-radius: 9px;
  font-size: 0.8125rem;
  font-weight: 700;
  background: ${({ theme, $active }) => ($active ? theme.surfaceElevated : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.textPrimary : theme.textSecondary)};
  box-shadow: ${({ theme, $active }) => ($active ? theme.shadowSm : 'none')};
`;

const List = styled.ol`
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  padding-left: 1.25rem;
  margin-bottom: 1.25rem;
  font-size: 0.9rem;
  color: ${({ theme }) => theme.textSecondary};

  li strong {
    color: ${({ theme }) => theme.textPrimary};
  }
`;

const TipsBox = styled.div`
  background: ${({ theme }) => theme.surfaceMuted};
  border-radius: 14px;
  padding: 0.875rem 1rem;
  font-size: 0.8125rem;
  color: ${({ theme }) => theme.textSecondary};
  display: flex;
  flex-direction: column;
  gap: 0.4rem;

  strong {
    color: ${({ theme }) => theme.textPrimary};
    font-size: 0.85rem;
  }
`;

const StartBtn = styled.button`
  width: 100%;
  margin-top: 1.125rem;
  padding: 0.78rem 1rem;
  border-radius: 14px;
  background: ${({ theme }) => theme.accent};
  color: #ffffff;
  font-weight: 700;
  font-size: 0.9375rem;

  &:hover {
    background: ${({ theme }) => theme.accentHover};
  }
`;

export default function HowToPlayModal({ initialGameType = 'crowngrid', onClose }) {
  const [tab, setTab] = useState(initialGameType);

  return (
    <ModalShell title="How to Play" onClose={onClose}>
      <TabBar>
        <TabBtn type="button" $active={tab === 'crowngrid'} onClick={() => setTab('crowngrid')}>
          👑 CrownGrid
        </TabBtn>
        <TabBtn type="button" $active={tab === 'pathlink'} onClick={() => setTab('pathlink')}>
          🔗 PathLink
        </TabBtn>
      </TabBar>

      {tab === 'crowngrid' ? (
        <>
          <List>
            <li>
              <strong>One Crown per Row &amp; Column:</strong> Place exactly one 👑 in every
              horizontal row and vertical column.
            </li>
            <li>
              <strong>One Crown per Color Region:</strong> Each colored block bounded by thick
              borders must contain exactly one 👑.
            </li>
            <li>
              <strong>No Touching:</strong> Two crowns cannot touch each other — not horizontally,
              vertically, or even diagonally.
            </li>
          </List>

          <TipsBox>
            <strong>Controls &amp; Pro Tips</strong>
            <span>• Tap or click a cell to cycle: Empty → × → 👑 → Empty.</span>
            <span>• Drag across empty cells to quickly paint × marks.</span>
            <span>• Right-click any cell on desktop to place or remove a 👑 directly.</span>
            <span>
              • Turn on <strong>Auto-X</strong> to automatically rule out impossible squares when
              placing a crown.
            </span>
          </TipsBox>
        </>
      ) : (
        <>
          <List>
            <li>
              <strong>Connect in Order:</strong> Draw one continuous path starting from{' '}
              <strong>1</strong> and passing through every numbered checkpoint in exact order.
            </li>
            <li>
              <strong>Fill the Entire Grid:</strong> Your single path must visit{' '}
              <strong>every cell</strong> on the board exactly once, finishing on the final
              number.
            </li>
            <li>
              <strong>Respect Wall Barriers:</strong> Thick dark lines between cells block direct
              movement across those edges.
            </li>
          </List>

          <TipsBox>
            <strong>Controls &amp; Pro Tips</strong>
            <span>• Drag continuously from the path tip to extend your route smoothly.</span>
            <span>• Tap any adjacent cell to step forward, or tap an earlier cell to backtrack.</span>
            <span>• Use <strong>Hint</strong> anytime to auto-correct and extend two steps.</span>
          </TipsBox>
        </>
      )}

      <StartBtn type="button" onClick={onClose}>
        Got it, let&apos;s play
      </StartBtn>
    </ModalShell>
  );
}
