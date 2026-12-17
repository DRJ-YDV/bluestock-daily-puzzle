export const lightTheme = {
  mode: 'light',
  bg: '#F6F5F1',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EFECE6',
  textPrimary: '#14171F',
  textSecondary: '#5A6270',
  textMuted: '#8B93A1',
  borderSubtle: 'rgba(20, 23, 31, 0.10)',
  borderStrong: '#1E222B',
  accent: '#4F46E5',
  accentHover: '#4338CA',
  accentSoft: 'rgba(79, 70, 229, 0.10)',
  gold: '#D97706',
  goldSoft: 'rgba(217, 119, 6, 0.14)',
  success: '#059669',
  successSoft: 'rgba(5, 150, 105, 0.12)',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.14)',
  shadowSm: '0 1px 2px rgba(15, 23, 42, 0.05)',
  shadowMd: '0 8px 24px -6px rgba(15, 23, 42, 0.08), 0 2px 6px -1px rgba(15, 23, 42, 0.04)',
  shadowLg: '0 20px 44px -12px rgba(15, 23, 42, 0.14)',
  // Carefully balanced 8-color region palette inspired by editorial print games
  regions: [
    '#E2D9F3', // Lavender
    '#FAD9C1', // Peach
    '#CBE4F9', // Sky
    '#D1ECD9', // Sage
    '#F9EDC0', // Butter
    '#F7CCD4', // Rose
    '#D5ECEA', // Mint Teal
    '#E4DDD5', // Warm Stone
  ],
  xMarkColor: 'rgba(20, 23, 31, 0.42)',
  crownColor: '#14171F',
  crownGlow: 'rgba(217, 119, 6, 0.35)',
};

export const darkTheme = {
  mode: 'dark',
  bg: '#0E1015',
  surface: '#161922',
  surfaceElevated: '#1D212D',
  surfaceMuted: '#222736',
  textPrimary: '#F3F4F6',
  textSecondary: '#A1A8B8',
  textMuted: '#6E7687',
  borderSubtle: 'rgba(255, 255, 255, 0.09)',
  borderStrong: '#090A0E',
  accent: '#818CF8',
  accentHover: '#6366F1',
  accentSoft: 'rgba(129, 140, 248, 0.16)',
  gold: '#FBBF24',
  goldSoft: 'rgba(251, 191, 36, 0.18)',
  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.16)',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.22)',
  shadowSm: '0 1px 3px rgba(0, 0, 0, 0.35)',
  shadowMd: '0 10px 28px -6px rgba(0, 0, 0, 0.45)',
  shadowLg: '0 24px 52px -12px rgba(0, 0, 0, 0.65)',
  // Muted rich jewel tones for dark mode comfort
  regions: [
    '#4C3F72', // Deep Plum
    '#734632', // Terracotta
    '#2F5475', // Slate Blue
    '#2E5B45', // Forest Sage
    '#6B5B28', // Ochre
    '#6E3747', // Berry
    '#2B5959', // Deep Teal
    '#4D4B47', // Charcoal Taupe
  ],
  xMarkColor: 'rgba(243, 244, 246, 0.48)',
  crownColor: '#FDE68A',
  crownGlow: 'rgba(251, 191, 36, 0.45)',
};

export const breakpoints = {
  sm: '480px',
  md: '768px',
  lg: '1024px',
};
