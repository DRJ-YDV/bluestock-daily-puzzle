import styled from 'styled-components';
import { BarChart3, Grid, HelpCircle, Moon, Sun } from 'lucide-react';
import { breakpoints } from '../styles/theme';

const HeaderWrap = styled.header`
  width: 100%;
  border-bottom: 1px solid ${({ theme }) => theme.borderSubtle};
  background: ${({ theme }) => theme.surface};
  position: sticky;
  top: 0;
  z-index: 30;
  transition: background-color 0.25s ease, border-color 0.25s ease;
`;

const HeaderInner = styled.div`
  max-width: 720px;
  margin: 0 auto;
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;

  @media (min-width: ${breakpoints.md}) {
    padding: 0.875rem 1.25rem;
  }
`;

const Brand = styled.button`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  text-align: left;
  border-radius: 10px;
  padding: 0.2rem 0.25rem;

  &:hover {
    opacity: 0.9;
  }
`;

const LogoMark = styled.div`
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: linear-gradient(135deg, ${({ theme }) => theme.accent}, #6366f1);
  display: grid;
  place-items: center;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.28);
  flex-shrink: 0;
`;

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  line-height: 1.15;
`;

const BrandTitle = styled.span`
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: ${({ theme }) => theme.textPrimary};
`;

const BrandSub = styled.span`
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.textMuted};
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

const IconBtn = styled.button`
  height: 36px;
  min-width: 36px;
  padding: 0 0.5rem;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  color: ${({ theme }) => theme.textSecondary};
  background: ${({ theme, $active }) => ($active ? theme.accentSoft : 'transparent')};
  border: 1px solid ${({ theme, $active }) => ($active ? theme.accent : 'transparent')};
  font-size: 0.8125rem;
  font-weight: 600;
  transition: all 0.15s ease;

  &:hover {
    background: ${({ theme }) => theme.surfaceMuted};
    color: ${({ theme }) => theme.textPrimary};
  }
`;

const HideOnMobile = styled.span`
  display: none;

  @media (min-width: ${breakpoints.sm}) {
    display: inline;
  }
`;

export function Header({
  gameType,
  themeMode,
  onToggleTheme,
  onOpenArchive,
  onOpenStats,
  onOpenHelp,
  onGoDaily,
  isDailyMode,
}) {
  const title = gameType === 'crowngrid' ? 'CrownGrid' : 'PathLink';

  return (
    <HeaderWrap>
      <HeaderInner>
        <Brand onClick={onGoDaily} title="Jump to Today's Daily Puzzle">
          <LogoMark aria-hidden="true">
            {gameType === 'crowngrid' ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 18L2 8L7.5 12L12 5L16.5 12L22 8L21 18H3Z"
                  fill="#FDE68A"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <rect x="4" y="19.5" width="16" height="2" rx="1" fill="#FDE68A" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M6 18V7H13V17H18V6"
                  stroke="#FDE68A"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="6" cy="18" r="2.3" fill="#FFFFFF" />
                <circle cx="18" cy="6" r="2.3" fill="#FFFFFF" />
              </svg>
            )}
          </LogoMark>
          <TitleGroup>
            <BrandTitle>{title}</BrandTitle>
            <BrandSub>Bluestock Daily</BrandSub>
          </TitleGroup>
        </Brand>

        <Actions>
          <IconBtn
            onClick={onOpenArchive}
            $active={!isDailyMode}
            aria-label="Browse puzzle levels"
            title="Puzzle Archive"
          >
            <Grid size={17} />
            <HideOnMobile>Levels</HideOnMobile>
          </IconBtn>
          <IconBtn onClick={onOpenStats} aria-label="View statistics" title="Your Stats">
            <BarChart3 size={17} />
          </IconBtn>
          <IconBtn onClick={onOpenHelp} aria-label="How to play" title="How to Play">
            <HelpCircle size={17} />
          </IconBtn>
          <IconBtn
            onClick={onToggleTheme}
            aria-label={`Switch to ${themeMode === 'light' ? 'dark' : 'light'} mode`}
            title="Toggle theme"
          >
            {themeMode === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </IconBtn>
        </Actions>
      </HeaderInner>
    </HeaderWrap>
  );
}
