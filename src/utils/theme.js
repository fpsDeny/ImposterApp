// ─────────────────────────────────────────────────────────────
//  THEME  — Dark party-game palette
// ─────────────────────────────────────────────────────────────

export const COLORS = {
  // Backgrounds
  bg:          '#0A0A0F',
  bgCard:      '#13131A',
  bgElevated:  '#1C1C28',

  // Brand
  primary:     '#FF3366',     // hot pink / red — danger / impostor
  primaryGlow: 'rgba(255,51,102,0.25)',
  accent:      '#7C3AED',     // deep violet
  accentGlow:  'rgba(124,58,237,0.25)',
  gold:        '#FFD23F',

  // Text
  textPrimary:   '#FFFFFF',
  textSecondary: '#A0A0B8',
  textMuted:     '#4A4A6A',

  // UI
  border:      '#2A2A3A',
  success:     '#06D6A0',
  warning:     '#FFD23F',
  danger:      '#FF3366',

  // Timer bar
  timerGood:   '#06D6A0',
  timerWarn:   '#FFD23F',
  timerDanger: '#FF3366',
};

export const FONTS = {
  // Use system fonts — loads instantly in Expo Go
  black:      'System',
  bold:       'System',
  semibold:   'System',
  regular:    'System',
};

export const SPACING = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const RADIUS = {
  sm:  8,
  md:  14,
  lg:  20,
  xl:  28,
  full: 999,
};

export const SHADOW = {
  glow: (color) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 12,
  }),
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
};
