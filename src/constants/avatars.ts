import {
  Feather,
  Flame,
  Moon,
  Mountain,
  Sparkles,
  Sprout,
  Sun,
  Waves,
} from 'lucide-react-native';
import type { ComponentType } from 'react';

export interface AvatarOption {
  id: number;
  label: string;
  bg: string;
  accent: string;
  Icon: ComponentType<{ size?: number; color?: string }>;
}

export const AVATARS: AvatarOption[] = [
  { id: 1, label: 'Brote', bg: '#112A22', accent: '#34D399', Icon: Sprout },
  { id: 2, label: 'Marea', bg: '#102437', accent: '#60A5FA', Icon: Waves },
  { id: 3, label: 'Luna', bg: '#1D1B36', accent: '#A78BFA', Icon: Moon },
  { id: 4, label: 'Brasa', bg: '#311A14', accent: '#F87171', Icon: Flame },
  { id: 5, label: 'Chispa', bg: '#2A1B33', accent: '#F472B6', Icon: Sparkles },
  { id: 6, label: 'Alba', bg: '#2E2311', accent: '#FBBF24', Icon: Sun },
  { id: 7, label: 'Cima', bg: '#18212E', accent: '#94A3B8', Icon: Mountain },
  { id: 8, label: 'Calma', bg: '#0F2A2B', accent: '#2DD4BF', Icon: Feather },
];

export function getAvatarById(id?: number): AvatarOption {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}
