export const colors = {
  bg: '#F6F7F4',
  card: '#FFFFFF',
  ink: '#17211A',
  soft: '#4A564D',
  muted: '#7A857D',
  line: '#E3E7E1',
  accent: '#14532D',
  accentSoft: '#E5F0E8',
  good: '#1F7A44',
  moderate: '#C77A1E',
  bad: '#C23B3B',
  neutral: '#7A857D',
  seal: '#111111',
  danger: '#B42318',
};

export const levelColor = {
  good: colors.good,
  moderate: colors.moderate,
  bad: colors.bad,
  neutral: colors.neutral,
} as const;

export const radius = { sm: 8, md: 14, lg: 20, pill: 999 };
export const space = (n: number) => n * 4;
