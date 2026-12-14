import { BroteMood } from '@/components/BroteMascot';
import { UserProfile } from '@/types';

export interface QuickPromptOption {
  id: string;
  label: string;
  userText: string;
}

export interface BroteReply {
  text: string;
  mood: BroteMood;
  usedAi: boolean;
  isCrisis?: boolean;
  followUps: QuickPromptOption[];
}

export const NIGHT_CHECKIN_PROMPTS: QuickPromptOption[] = [
  { id: 'night_heavy', label: 'Día pesado', userText: 'Hoy fue un día pesado y tengo ansiedad.' },
  { id: 'night_anxious', label: 'Mucha ansiedad', userText: 'Siento mucha ansiedad ahora antes de dormir.' },
  { id: 'impulse', label: 'Quiero escribirle', userText: 'Tengo muchas ganas de escribirle ahora.' },
  { id: 'good', label: 'Estuve en calma', userText: 'Hoy me sentí más tranquilo y en calma.' },
];

const CRISIS_PATTERN =
  /\b(suicid|matarme|quitarme la vida|no quiero vivir|acabar con todo|hacerme dano|hacerme daño|cortarme|morirme|desaparecer para siempre)\b/i;

export const INITIAL_QUICK_PROMPTS: QuickPromptOption[] = [
  { id: 'impulse', label: 'Quiero escribirle', userText: 'Tengo muchas ganas de escribirle ahora.' },
  { id: 'social', label: 'Vi sus redes', userText: 'Acabo de ver sus redes y me removio.' },
  { id: 'lonely', label: 'Me siento solo/a', userText: 'Hoy me pega fuerte la soledad.' },
  { id: 'good', label: 'Hoy voy bien', userText: 'Hoy me siento mas tranquilo y firme.' },
  { id: 'anchor', label: 'Recordar mi ancla', userText: 'Recuerdame por que decidi soltar.' },
];

export const DAILY_LIGHT_AI_LIMIT = 8;

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';

export const isLightAiConfigured =
  Boolean(GEMINI_API_KEY) && !GEMINI_API_KEY.includes('tu-api-key');

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function getAnchorHint(profile: UserProfile | null): string {
  const reasons = profile?.reasons_to_leave ?? [];
  if (reasons.length === 0) {
    return 'elegiste tu paz mental por encima de la ansiedad';
  }
  return `"${pickRandom(reasons)}"`;
}

/**
 * Motor conversacional local (0 tokens): respuestas ágiles, empáticas y prácticas de autoayuda.
 */
export function generateLocalBroteReply(
  input: string,
  profile: UserProfile | null,
  streakDays: number,
  promptId?: string
): BroteReply {
  const name = profile?.alias?.trim() || 'amigo';
  const normalized = input.toLowerCase();
  const anchor = getAnchorHint(profile);

  if (CRISIS_PATTERN.test(normalized)) {
    return {
      text: `${name}, lo que estás sintiendo es muy fuerte y no tienes que atravesarlo solo/a. Yo soy solo una app de apoyo y no reemplazo ayuda humana real. Por favor, toca el botón de abajo para llamar a una línea gratuita de emergencia o a tu persona de confianza ahora mismo.`,
      mood: 'empathy',
      usedAi: false,
      isCrisis: true,
      followUps: [
        { id: 'lonely', label: 'Respirar contigo', userText: 'Ayúdame a respirar un momento.' },
      ],
    };
  }

  if (promptId === 'night_heavy' || promptId === 'night_anxious') {
    return {
      text: `Gracias por contármelo, ${name}. En la noche la mente amplifica todo. Haz 3 exhalaciones lentas conmigo y deja el teléfono lejos de la cama hoy. Mañana será un día más claro.`,
      mood: 'calm',
      usedAi: false,
      followUps: [
        { id: 'anchor', label: 'Recordar mi ancla', userText: 'Recuerdame por que decidi soltar.' },
        { id: 'good', label: 'Ya bajó un poco', userText: 'Ya me siento un poco más tranquilo.' },
      ],
    };
  }

  if (
    promptId === 'impulse' ||
    /\b(escribir|mensaje|llamar|hablarle|texto|whatsapp|chat)\b/.test(normalized)
  ) {
    const replies = [
      `Frena 5 minutos, ${name}. Ese impulso es solo tu cerebro buscando alivio rapido. Usa el buzon de abajo para escribir lo que sientes sin enviarselo.`,
      `Ya llevas ${streakDays} ${streakDays === 1 ? 'dia' : 'dias'} cuidando tu calma. Si le escribes ahora, reinicias la ansiedad. Suelta el mensaje aqui abajo primero.`,
      `Antes de tocar su chat, recuerda que ${anchor}. Toma un vaso de agua y escribe en el buzon lo que querias decirle.`,
    ];
    return {
      text: pickRandom(replies),
      mood: 'alert',
      usedAi: false,
      followUps: [
        { id: 'anchor', label: 'Otra ancla mia', userText: 'Recuerdame otro motivo mio.' },
        { id: 'lonely', label: 'Sigo ansioso/a', userText: 'Todavia siento el pecho apretado.' },
      ],
    };
  }

  if (
    promptId === 'social' ||
    /\b(redes|instagram|facebook|tiktok|historia|foto|perfil|stalk|estado)\b/.test(normalized)
  ) {
    const replies = [
      `Ver sus redes solo alimenta la pelicula en tu cabeza, ${name}. Cierra esa app ahora mismo y deja el telefono boca abajo 10 minutos.`,
      `Lo que ves en redes es una vitrina editada, no la realidad completa. Silenciar o bloquear su perfil tambien es autocuidado.`,
    ];
    return {
      text: pickRandom(replies),
      mood: 'calm',
      usedAi: false,
      followUps: [
        { id: 'impulse', label: 'Quiero escribirle', userText: 'Ahora me dieron ganas de escribirle.' },
        { id: 'anchor', label: 'Recordar mi ancla', userText: 'Recuerdame por que decidi soltar.' },
      ],
    };
  }

  if (
    promptId === 'lonely' ||
    /\b(solo|sola|soledad|triste|llorar|noche|vacio|extrano|extraño|ansiedad|mal|duro)\b/.test(normalized)
  ) {
    const replies = [
      `Te escucho, ${name}. La soledad pesa mas en ciertos ratos, pero no significa que debas volver a donde te dolia. Haz algo fisico corto: lavate la cara o sal a caminar 5 minutos.`,
      `Es normal sentir un bajon hoy. Nombra 3 cosas que ves a tu alrededor y respira lento 4 segundos; este pico va a bajar solo.`,
      `No tienes que resolver toda tu vida hoy, solo cuidar los proximos 20 minutos. Pon musica que te guste o escribe una nota corta en tu diario.`,
    ];
    return {
      text: pickRandom(replies),
      mood: 'empathy',
      usedAi: false,
      followUps: [
        { id: 'anchor', label: 'Recordar mi ancla', userText: 'Recuerdame por que decidi soltar.' },
        { id: 'good', label: 'Ya bajo un poco', userText: 'Ya me siento un poco mas tranquilo.' },
      ],
    };
  }

  if (promptId === 'anchor' || /\b(ancla|motivo|razon|razón|soltar|volver)\b/.test(normalized)) {
    return {
      text: `Tu mismo escribiste esto para protegerte: ${anchor}. Confia en la decision que tomaste con la mente clara.`,
      mood: 'reading',
      usedAi: false,
      followUps: [
        { id: 'anchor', label: 'Otro motivo', userText: 'Dame otra razon mia.' },
        { id: 'good', label: 'Gracias Brote', userText: 'Me ayudo recordarlo, gracias.' },
      ],
    };
  }

  if (
    promptId === 'good' ||
    /\b(bien|mejor|feliz|tranquilo|tranquila|genial|gracias|logre|logré|orgullo)\b/.test(normalized)
  ) {
    const replies = [
      `Me alegra un monton leer eso, ${name}! ${streakDays} ${streakDays === 1 ? 'dia' : 'dias'} sumando claridad para ti. Disfruta esta calma.`,
      `Eso es! Cada dia tranquilo demuestra que si puedes estar bien por tu cuenta.`,
    ];
    return {
      text: pickRandom(replies),
      mood: streakDays >= 7 ? 'milestone' : 'proud',
      usedAi: false,
      followUps: [
        { id: 'anchor', label: 'Ver mi ancla', userText: 'Recuerdame por que decidi soltar.' },
        { id: 'lonely', label: 'Si luego caigo...', userText: 'Que hago si mas tarde me da bajon?' },
      ],
    };
  }

  // Respuesta fluida por defecto para cualquier texto libre
  const generalReplies = [
    `Gracias por contarmelo, ${name}. Que paso pequeno y concreto puedes hacer en los proximos 10 minutos para cuidarte hoy?`,
    `Te leo. No cargues con todo de golpe: toma agua, suelta los hombros y recuerda que ${anchor}.`,
    `Es valido sentir eso mientras sueltas. Si te ayuda, descarga aqui lo que tienes en la cabeza sin juzgarte.`,
  ];

  return {
    text: pickRandom(generalReplies),
    mood: 'cheer',
    usedAi: false,
    followUps: [
      { id: 'impulse', label: 'Tengo impulso', userText: 'Me dan ganas de escribirle.' },
      { id: 'anchor', label: 'Mi ancla', userText: 'Recuerdame por que decidi soltar.' },
    ],
  };
}

/**
 * Llama a Gemini 2.5 Flash-Lite con presupuesto mínimo de tokens (~130 tokens salida, sin historial largo).
 * Si no hay API key, se supera la cuota diaria o falla la red, usa automáticamente el motor local.
 */
export async function askBroteCoach(params: {
  input: string;
  profile: UserProfile | null;
  streakDays: number;
  promptId?: string;
  allowLightAi: boolean;
  aiRemainingToday: number;
}): Promise<BroteReply> {
  const { input, profile, streakDays, promptId, allowLightAi, aiRemainingToday } = params;

  // Guardrail prioritario: crisis severa siempre recibe contención y contactos de emergencia
  if (CRISIS_PATTERN.test(input)) {
    return generateLocalBroteReply(input, profile, streakDays, promptId);
  }

  // Los botones rápidos y casos sin IA configurada siempre van a 0 tokens
  if (promptId || !allowLightAi || !isLightAiConfigured || aiRemainingToday <= 0) {
    return generateLocalBroteReply(input, profile, streakDays, promptId);
  }

  try {
    const name = profile?.alias?.trim() || 'Viajero';
    const breakup = profile?.breakup_type ?? 'contacto_cero';
    const systemText =
      'Eres Brote, amigo cercano en una app de Contacto Cero. Responde fluido, calido, practico y en maximo 2 o 3 frases cortas (sin sermones). Da una accion concreta de autoayuda.';
    const userPrompt = `Usuario:${name} | Racha:${streakDays}d | Proceso:${breakup} | Mensaje:${input.slice(0, 260)}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemText }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            maxOutputTokens: 130,
            temperature: 0.7,
          },
        }),
      }
    );

    if (!response.ok) {
      return generateLocalBroteReply(input, profile, streakDays);
    }

    const json = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const aiText = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!aiText) {
      return generateLocalBroteReply(input, profile, streakDays);
    }

    return {
      text: aiText,
      mood: 'cheer',
      usedAi: true,
      followUps: [
        { id: 'anchor', label: 'Recordar mi ancla', userText: 'Recuerdame por que decidi soltar.' },
        { id: 'impulse', label: 'Soltar impulso', userText: 'Tengo ganas de escribirle.' },
      ],
    };
  } catch {
    return generateLocalBroteReply(input, profile, streakDays);
  }
}
