import styled from 'styled-components';
import { AlertTriangle, Info } from 'lucide-react';

const FeedbackBanner = styled.div`
  width: 100%;
  max-width: 460px;
  min-height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const AlertPill = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8125rem;
  font-weight: 600;
  background: ${({ theme, $type }) =>
    $type === 'error' ? theme.dangerSoft : theme.accentSoft};
  color: ${({ theme, $type }) => ($type === 'error' ? theme.danger : theme.accent)};
`;

const RulesRow = styled.div`
  width: 100%;
  max-width: 460px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: ${({ theme }) => theme.textMuted};
`;

const RuleChip = styled.span`
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: ${({ theme }) => theme.surface};
  border: 1px solid ${({ theme }) => theme.borderSubtle};
`;

export function RulesStrip({ gameType, conflictReasons, hintMessage }) {
  return (
    <FeedbackBanner aria-live="polite">
      {conflictReasons.length > 0 ? (
        <AlertPill $type="error">
          <AlertTriangle size={15} style={{ flexShrink: 0 }} />
          <span>{conflictReasons[0]}</span>
        </AlertPill>
      ) : hintMessage ? (
        <AlertPill $type="info">
          <Info size={15} style={{ flexShrink: 0 }} />
          <span>{hintMessage}</span>
        </AlertPill>
      ) : gameType === 'crowngrid' ? (
        <RulesRow>
          <RuleChip>1 👑 per Row &amp; Col</RuleChip>
          <RuleChip>1 👑 per Color</RuleChip>
          <RuleChip>No Touching 👑</RuleChip>
        </RulesRow>
      ) : (
        <RulesRow>
          <RuleChip>Connect 1 → End in Order</RuleChip>
          <RuleChip>Visit Every Cell</RuleChip>
          <RuleChip>Drag or Tap to Backtrack</RuleChip>
        </RulesRow>
      )}
    </FeedbackBanner>
  );
}
