import styled from 'styled-components';
import { ModalShell } from './ModalShell';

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

export default function HowToPlayModal({ onClose }) {
  return (
    <ModalShell title="How to Play CrownGrid" onClose={onClose}>
      <List>
        <li>
          <strong>One Crown per Row &amp; Column:</strong> Place exactly one 👑 in every horizontal
          row and vertical column.
        </li>
        <li>
          <strong>One Crown per Color Region:</strong> Each colored block bounded by thick borders
          must contain exactly one 👑.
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
          • Turn on <strong>Auto-X</strong> to automatically rule out impossible squares when placing
          a crown.
        </span>
      </TipsBox>

      <StartBtn type="button" onClick={onClose}>
        Got it, let&apos;s play
      </StartBtn>
    </ModalShell>
  );
}
