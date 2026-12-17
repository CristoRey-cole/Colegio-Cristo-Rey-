import { Grado, Materia, EscalaNicaragua } from '../types/game';

export const COLORS = {
  background: '#F4F8FD',
  desktopBackdrop: '#E2EBF6',
  surface: '#FFFFFF',
  surfaceSoft: '#F8FAFC',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  textPrimary: '#1E293B',
  textSecondary: '#475569',
  textMuted: '#64748B',

  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primarySoft: '#DBEAFE',

  secondary: '#0EA5E9',
  secondarySoft: '#E0F2FE',

  success: '#16A34A',
  successSoft: '#DCFCE7',
  successBorder: '#86EFAC',

  retry: '#EA580C',
  retrySoft: '#FFEDD5',
  retryBorder: '#FDBA74',

  warning: '#D97706',
  warningSoft: '#FEF3C7',

  purple: '#7C3AED',
  purpleSoft: '#EDE9FE',

  pink: '#DB2777',
  pinkSoft: '#FCE7F3',

  teal: '#0D9488',
  tealSoft: '#CCFBF1',
};

export const TOUCH_TARGETS = {
  preescolarMinHeight: 64, // >= 60px requerido para preescolar
  primariaMinHeight: 50, // >= 48px requerido para primaria
};

export const RADIUS = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
};

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
};

export const MATERIA_META: Record<
  Materia,
  {
    label: string;
    shortLabel: string;
    color: string;
    bgTint: string;
    iconName: string;
    emoji: string;
  }
> = {
  matematicas: {
    label: 'Matemáticas',
    shortLabel: 'Mate',
    color: '#2563EB',
    bgTint: '#DBEAFE',
    iconName: 'calculator-outline',
    emoji: '🔢',
  },
  lengua: {
    label: 'Lengua y Literatura',
    shortLabel: 'Lengua',
    color: '#7C3AED',
    bgTint: '#EDE9FE',
    iconName: 'book-outline',
    emoji: '📖',
  },
  ciencias: {
    label: 'Ciencias Naturales',
    shortLabel: 'Ciencias',
    color: '#16A34A',
    bgTint: '#DCFCE7',
    iconName: 'leaf-outline',
    emoji: '🌿',
  },
  historia: {
    label: 'Historia',
    shortLabel: 'Historia',
    color: '#D97706',
    bgTint: '#FEF3C7',
    iconName: 'time-outline',
    emoji: '🏛️',
  },
  sociologia: {
    label: 'Estudios Sociales',
    shortLabel: 'Sociales',
    color: '#0D9488',
    bgTint: '#CCFBF1',
    iconName: 'people-outline',
    emoji: '🤝',
  },
};

export const GRADO_LABELS: Record<Grado, string> = {
  preescolar: 'Preescolar (5–6 años)',
  primaria_baja: 'Primaria Baja (1.º–3.º)',
  primaria_alta: 'Primaria Alta (4.º–6.º)',
};

export const ESCALA_NICARAGUA_META: Record<
  EscalaNicaragua,
  {
    nombre: string;
    rango: string;
    color: string;
    bgTint: string;
    iconName: string;
  }
> = {
  AA: {
    nombre: 'Aprendizaje Avanzado',
    rango: '90–100 pts',
    color: '#15803D',
    bgTint: '#DCFCE7',
    iconName: 'trophy-outline',
  },
  AS: {
    nombre: 'Aprendizaje Satisfactorio',
    rango: '76–89 pts',
    color: '#2563EB',
    bgTint: '#DBEAFE',
    iconName: 'checkmark-circle-outline',
  },
  AF: {
    nombre: 'Aprendizaje Fundamental',
    rango: '60–75 pts',
    color: '#D97706',
    bgTint: '#FEF3C7',
    iconName: 'trending-up-outline',
  },
  AI: {
    nombre: 'Aprendizaje Inicial',
    rango: '0–59 pts',
    color: '#EA580C',
    bgTint: '#FFEDD5',
    iconName: 'sparkles-outline',
  },
};
