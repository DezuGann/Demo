import { BroteMood } from '@/components/BroteMascot';

export interface FlameLevel {
  minDays: number;
  levelNumber: number;
  name: string;
  badgeTitle: string;
  primaryColor: string;
  secondaryColor: string;
  coreColor: string;
  broteMood: BroteMood;
  rewardDescription: string;
}

export const FLAME_LEVELS: FlameLevel[] = [
  {
    minDays: 0,
    levelNumber: 0,
    name: 'Chispa Inicial',
    badgeTitle: 'Primer Paso',
    primaryColor: '#F59E0B',
    secondaryColor: '#FBBF24',
    coreColor: '#FEF3C7',
    broteMood: 'cheer',
    rewardDescription: 'Frases diarias de contención mientras cuidas tu calma.',
  },
  {
    minDays: 7,
    levelNumber: 1,
    name: 'Llama Constante',
    badgeTitle: 'Primera Semana',
    primaryColor: '#EA580C',
    secondaryColor: '#F97316',
    coreColor: '#FFEDD5',
    broteMood: 'proud',
    rewardDescription: 'Insignia Primera Semana y llama naranja avivada.',
  },
  {
    minDays: 14,
    levelNumber: 2,
    name: 'Fuego Sereno',
    badgeTitle: 'Quincena Firme',
    primaryColor: '#0284C7',
    secondaryColor: '#38BDF8',
    coreColor: '#E0F2FE',
    broteMood: 'milestone',
    rewardDescription: 'Insignia Quincena Firme y llama azul serena.',
  },
  {
    minDays: 30,
    levelNumber: 3,
    name: 'Llama Esmeralda',
    badgeTitle: 'Primer Mes',
    primaryColor: '#059669',
    secondaryColor: '#34D399',
    coreColor: '#D1FAE5',
    broteMood: 'milestone',
    rewardDescription: 'Insignia Primer Mes y carta especial de reconocimiento de Brote.',
  },
  {
    minDays: 90,
    levelNumber: 4,
    name: 'Fuego Estelar',
    badgeTitle: 'Trimestre de Calma',
    primaryColor: '#7C3AED',
    secondaryColor: '#A78BFA',
    coreColor: '#EDE9FE',
    broteMood: 'proud',
    rewardDescription: 'Insignia Trimestre de Calma y llama estelar violeta.',
  },
  {
    minDays: 180,
    levelNumber: 5,
    name: 'Llama Fénix',
    badgeTitle: 'Medio Año Libre',
    primaryColor: '#CA8A04',
    secondaryColor: '#FDE047',
    coreColor: '#FEF9C3',
    broteMood: 'milestone',
    rewardDescription: 'Insignia Medio Año Libre y aura dorada de renacimiento.',
  },
  {
    minDays: 365,
    levelNumber: 6,
    name: 'Fuego Eterno',
    badgeTitle: 'Año Completo',
    primaryColor: '#E11D48',
    secondaryColor: '#FB7185',
    coreColor: '#FFE4E6',
    broteMood: 'milestone',
    rewardDescription: 'Insignia Año Completo: tu proceso ya es parte de tu nueva vida.',
  },
];

export const REWARD_MILESTONE_DAYS = [7, 14, 30, 90, 180, 365];

export const MOTIVATIONAL_PHRASES = [
  'Cada día en Contacto Cero es ruido menos y claridad más.',
  'No cuentes los días para ver si vuelve; cuéntalos para ver cómo regresas a ti.',
  'Aunque hayas tenido tropiezos antes, hoy puedes elegir tu paz.',
  'La ansiedad pide urgencia; tu bienestar pide paciencia.',
  'Cuidar tu llama es recordar que mereces vínculos donde no duela estar.',
  'Si hoy cuesta el doble, solo sostén los próximos 15 minutos.',
];

export function getFlameLevel(days: number): FlameLevel {
  let current = FLAME_LEVELS[0];
  for (const level of FLAME_LEVELS) {
    if (days >= level.minDays) {
      current = level;
    }
  }
  return current;
}

export function getNextFlameLevel(days: number): FlameLevel | null {
  return FLAME_LEVELS.find((l) => l.minDays > days) ?? null;
}

export function getDailyMotivationalPhrase(days: number): string {
  const dayOfMonth = new Date().getDate();
  return MOTIVATIONAL_PHRASES[(days + dayOfMonth) % MOTIVATIONAL_PHRASES.length];
}
