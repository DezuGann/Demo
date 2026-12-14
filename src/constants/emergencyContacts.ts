export interface EmergencyHelpline {
  id: string;
  country: string;
  name: string;
  phone: string;
  hours: string;
  notes: string;
  url?: string;
}

export const EMERGENCY_HELPLINES: EmergencyHelpline[] = [
  {
    id: 'mx',
    country: 'México',
    name: 'Línea de la Vida',
    phone: '8009112000',
    hours: '24/7 gratuita',
    notes: 'Orientación psicológica y crisis emocionales.',
    url: 'https://www.gob.mx/salud/conadic',
  },
  {
    id: 'co',
    country: 'Colombia',
    name: 'Línea 106 / Emergencias 123',
    phone: '106',
    hours: '24/7 gratuita',
    notes: 'Apoyo en salud mental y contención en crisis.',
  },
  {
    id: 'pe',
    country: 'Perú',
    name: 'Línea 113 (Opción 5)',
    phone: '113',
    hours: '24/7 gratuita',
    notes: 'Orientación en salud mental del MINSA.',
  },
  {
    id: 'ar',
    country: 'Argentina',
    name: 'Asistencia al Suicida (135)',
    phone: '135',
    hours: '24/7 gratuita',
    notes: 'CABA/GBA 135 • Todo el país: (011) 5275-1135.',
  },
  {
    id: 'cl',
    country: 'Chile',
    name: 'Línea Prevención del Suicidio',
    phone: '*4141',
    hours: '24/7 gratuita',
    notes: 'Atención confidencial por psicólogos.',
  },
  {
    id: 'es',
    country: 'España',
    name: 'Línea 024',
    phone: '024',
    hours: '24/7 gratuita',
    notes: 'Atención a la conducta suicida y crisis.',
  },
  {
    id: 'us',
    country: 'EE. UU. / Puerto Rico',
    name: 'Línea 988 (Español)',
    phone: '988',
    hours: '24/7 gratuita',
    notes: 'Llama o envía SMS al 988 para atención inmediata.',
    url: 'https://988lifeline.org/help-yourself/en-espanol/',
  },
  {
    id: 'global',
    country: 'Emergencia Inmediata',
    name: 'Servicios de Emergencia Local',
    phone: '911',
    hours: '24/7',
    notes: 'Usa 911 o 112 si estás en peligro físico inmediato.',
    url: 'https://findahelpline.com/',
  },
];
