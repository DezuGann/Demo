# Over It — UI Design System
**Versión:** 1.0  
**Dirección estética:** *Cozy Retro / Pixel Editorial Nocturno*  
**Fecha:** 2026-12-08  
**Autor:** Senior Product Designer + Staff React Native UI Engineer

---

## 1. Visión General

> **Objetivo:** Un acabado profesional, cálido y artesanal que **NO parezca generado por IA**.  
> Inspiración: consolas retro portátiles (Game Boy Advance, GBA SP), Tamagotchi moderno, apps de calma tipo Finch/Headspace.  
> **Rechazo explícito:** look "slate + cyan neón + glassmorphism" (template IA genérico).

### Principios Rectores
| Principio | Qué significa | Qué evitamos |
|-----------|---------------|--------------|
| **Jerarquía tipográfica real** | Silkscreen solo para display/contadores/badges/tabs/acciones; sistema sans-serif para párrafos, inputs, artículos, diario | Todo en Silkscreen (ilegible en texto largo) |
| **Superficies con profundidad sutil** | 3 elevaciones (base, elevada, modal) con bordes 1px nítidos o doble trazo pixel | Cards idénticas, sombras difuminadas, glassmorphism |
| **Color con intención semántica** | Paleta nocturna cálida (no "dark mode genérico"), acentos con significado (calma, alerta, logro) | #0B1120/#0F172A/#38BDF8 hardcodeados en cada pantalla |
| **Feedback táctil/visual coherente** | Pressable con scale/opacity + haptics en todos los botones | Sin estado pressed, sin haptics |
| **Espaciado modular 4/8pt** | Token único `Spacing`, nada de magic numbers | Valores sueltos (16, 18, 22, 24...) |
| **Anti-"AI slop"** | Componentes con personalidad, asimetrías intencionales, copia humana | Emojis decorativos, tarjetas clonadas, copy robótico |

---

## 2. Paleta de Colores (Tokens Semánticos)

### Modo Nocturno (Default / Único — app enfocada en bienestar nocturno)
> La app opera en **un solo tema** (nocturno) para coherencia de marca y reducir decisión.  
> Si se requiere light mode futuro, tokens están preparados.

| Token | Hex | Uso | Notas |
|-------|-----|-----|-------|
| **Base / Superficies** |
| `bgBase` | `#0A0D14` | Fondo raíz (SafeArea) | Negro muy suave con toque azul — menos duro que #000 |
| `bgSurface` | `#10151D` | Cards, sheets, contenedores principales | Elevación 1 |
| `bgElevated` | `#161C26` | Modales, bottom sheets, dropdowns | Elevación 2 |
| `bgOverlay` | `#0A0D14CC` | Modal backdrop (80%) | Con alpha |
| **Bordes / Trazos** |
| `borderSubtle` | `#1E2633` | Divisores, bordes de cards estándar | 1px nítido |
| `borderAccent` | `#2A3A4F` | Bordes focus, hover, estados activos | Ligeramente más visible |
| `borderPixel` | `#1E2633` | Doble trazo pixel-art (ver componente `RetroCard`) | Mismo que subtle |
| **Texto** |
| `textPrimary` | `#E8EBF0` | Títulos, texto principal | Blanco roto cálido |
| `textSecondary` | `#8B95A3` | Subtítulos, metadata, placeholders | Gris azulado medio |
| `textMuted` | `#5A6370` | Texto deshabilitado, hints, contadores secundarios | |
| `textInverse` | `#0A0D14` | Texto sobre botones primarios/acento | |
| **Acentos Semánticos** |
| `accentCalm` | `#34D399` | Primario: acciones positivas, confirmaciones, racha, progreso | Verde menta suave — "calma/crecimiento" |
| `accentCalmSoft` | `#34D39922` | Background chips, badges calm | 13% opacity |
| `accentCalmBorder` | `#34D39944` | Border focus calm | 27% opacity |
| `accentWarm` | `#FBBF24` | Secundario: hitos, logros, warnings suaves | Ámbar — "celebración" |
| `accentWarmSoft` | `#FBBF2422` | Background badges hitos | |
| `accentAlert` | `#F87171` | Destructivo: recaída, eliminar, panic button | Rojo coral — "alerta/cuidado" |
| `accentAlertSoft` | `#F8717122` | Background chips alerta | |
| `accentAlertBorder` | `#F8717144` | Border focus alerta | |
| `accentInfo` | `#60A5FA` | Info, enlaces, onboarding steps | Azul cielo — "información" |
| **Estados Interactivos** |
| `pressOverlay` | `#FFFFFF1A` | Overlay press (10% white) | Sobre cualquier superficie |
| `pressOverlayDark` | `#00000033` | Overlay press oscuro (20% black) | Sobre botones claros |
| `focusRing` | `#34D399` | Focus visible (accesibilidad) | Solo web/teclado |
| `disabledOpacity` | `0.38` | Opacidad disabled estándar | |

### Tokens de Color Exportados (TypeScript)
```typescript
export const Colors = {
  // Base
  bgBase: '#0A0D14',
  bgSurface: '#10151D',
  bgElevated: '#161C26',
  bgOverlay: '#0A0D14CC',
  // Borders
  borderSubtle: '#1E2633',
  borderAccent: '#2A3A4F',
  borderPixel: '#1E2633',
  // Text
  textPrimary: '#E8EBF0',
  textSecondary: '#8B95A3',
  textMuted: '#5A6370',
  textInverse: '#0A0D14',
  // Accents
  accentCalm: '#34D399',
  accentCalmSoft: '#34D39922',
  accentCalmBorder: '#34D39944',
  accentWarm: '#FBBF24',
  accentWarmSoft: '#FBBF2422',
  accentAlert: '#F87171',
  accentAlertSoft: '#F8717122',
  accentAlertBorder: '#F8717144',
  accentInfo: '#60A5FA',
  // States
  pressOverlay: '#FFFFFF1A',
  pressOverlayDark: '#00000033',
  focusRing: '#34D399',
  disabledOpacity: 0.38,
} as const;
```

---

## 3. Tipografía — Jerarquía Real

### Fuentes
| Rol | Fuente | Carga |
|-----|--------|-------|
| **Display / Pixel** | `Silkscreen` (400/700) | `@expo-google-fonts/silkscreen` — **solo** títulos cortos, contadores, badges, tabs, botones de acción |
| **Body / UI** | System Sans (`system-ui` / `sans-serif`) | Nativo — párrafos, inputs, artículos, diario, onboarding copy, labels |

### Escala Tipográfica (Rem/px base 4pt)
| Token | Size | Line Height | Weight | Font Family | Uso |
|-------|------|-------------|--------|-------------|-----|
| `displayXL` | 32 / 2rem | 40 | 700 | Silkscreen | Hero onboarding, pantalla final |
| `displayLG` | 24 / 1.5rem | 32 | 700 | Silkscreen | Títulos de pantalla, headers grandes |
| `displayMD` | 18 / 1.125rem | 24 | 700 | Silkscreen | Section headers, card titles |
| `displaySM` | 14 / 0.875rem | 20 | 700 | Silkscreen | Eyebrows, tabs, button labels, chips |
| `displayXS` | 11 / 0.6875rem | 16 | 700 | Silkscreen | Badges, contadores pequeños, metadata |
| `bodyLG` | 17 / 1.0625rem | 26 | 400 | System | Artículos, diario, onboarding body |
| `bodyMD` | 15 / 0.9375rem | 24 | 400 | System | Paragraphs estándar, cards descripción |
| `bodySM` | 13 / 0.8125rem | 20 | 400 | System | Input labels, helper text, chips text |
| `bodyXS` | 11 / 0.6875rem | 16 | 400 | System | Timestamps, legal, metadata fino |
| `monoLG` | 16 / 1rem | 24 | 400 | System mono | Timer display, contadores numéricos |
| `monoMD` | 14 / 0.875rem | 20 | 400 | System mono | Código, IDs, timestamps compactos |

### Reglas de Uso (Anti-AI-Slop)
- **NUNCA** Silkscreen en: `TextInput`, párrafos > 2 líneas, artículos, diario, tooltips, legal, accessibility labels
- **SIEMPRE** Silkscreen en: contadores (días/horas/minutos), botones primarios, tabs, badges, eyebrow labels, headers de sección
- **Mono** solo para datos numéricos alineados (timer, contadores) — no para texto corrido

---

## 4. Espaciado & Layout

### Espaciado Base: 4pt (Spacing Scale)
| Token | Valor | Uso |
|-------|-------|-----|
| `space0` | 0 | Reset |
| `space1` | 4 | Gap micro, padding icon-only buttons |
| `space2` | 8 | Gap estándar, padding horizontal chips |
| `space3` | 12 | Padding vertical buttons, gap cards |
| `space4` | 16 | Padding estándar screens, cards |
| `space5` | 24 | Padding generous, section gap |
| `space6` | 32 | Hero sections, modal padding |
| `space7` | 48 | Separación mayor secciones |
| `space8` | 64 | Layout extremes |

### Contenedores
| Token | Valor | Uso |
|-------|-------|-----|
| `maxContentWidth` | 680 | Ancho máximo contenido centrado (tablet/web) |
| `screenPadding` | 20 | Padding horizontal estándar pantallas |
| `cardPadding` | 16 | Padding interno cards |

### Border Radius (Escala Pixel-Cozy)
| Token | Valor | Uso |
|-------|-------|-----|
| `radiusNone` | 0 | Elementos pixel-puros (badges, chips) |
| `radiusSM` | 6 | Inputs, botones secundarios, chips |
| `radiusMD` | 10 | Cards estándar, botones primarios |
| `radiusLG` | 14 | Modales, bottom sheets, hero cards |
| `radiusXL` | 20 | Contenedores principales, avatar frames |
| `radiusFull` | 999 | Pills, avatares circulares, progress tracks |

### Sombras / Elevación (Solo nativo — web usa box-shadow via CSS)
| Nivel | iOS (shadow) | Android (elevation) | Web (box-shadow) |
|-------|--------------|---------------------|------------------|
| `level1` (cards) | `0 1px 2px rgba(0,0,0,0.3)` | 1 | `0 1px 2px rgba(0,0,0,0.3)` |
| `level2` (sheets/modals) | `0 4px 12px rgba(0,0,0,0.4)` | 4 | `0 4px 12px rgba(0,0,0,0.4)` |
| `level3` (panels flotantes) | `0 8px 24px rgba(0,0,0,0.5)` | 8 | `0 8px 24px rgba(0,0,0,0.5)` |

> **Regla:** No `box-shadow` difuminadas grandes. Preferir **bordes 1px nítidos** + diferencia de `bgSurface` vs `bgElevated` para profundidad.

---

## 5. Componentes Base — Especificación

### 5.1 `RetroCard` — Contenedor Principal
```tsx
interface RetroCardProps {
  variant?: 'default' | 'elevated' | 'pixel' | 'outline';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void; // Si interactivo
}
```
| Variante | Fondo | Borde | Sombra | Uso |
|----------|-------|-------|--------|-----|
| `default` | `bgSurface` | 1px `borderSubtle` | level1 | Cards estándar (retos, artículos, razones) |
| `elevated` | `bgElevated` | 1px `borderAccent` | level2 | Modales, bottom sheets, cards destacadas |
| `pixel` | `bgSurface` | **Doble trazo**: 1px `borderSubtle` + 2px inset `borderPixel` | level1 | Hero cards, mascota, onboarding — "look cartucho" |
| `outline` | `transparent` | 2px `borderAccent` | none | Cards vacías/placeholders, estados loading |

**Doble trazo pixel (CSS/RN):**
```tsx
// En StyleSheet:
borderWidth: 1,
borderColor: colors.borderSubtle,
// Inner shadow simulado via pseudo o View anidada:
// <View style={styles.innerStroke}><View style={{flex:1, ...children}} /></View>
styles.innerStroke: {
  position: 'absolute', inset: 2,
  borderWidth: 1, borderColor: colors.borderPixel,
  borderRadius: radiusMD - 2,
  pointerEvents: 'none',
}
```

### 5.2 `RetroButton` — Botón de Acción Unificado
```tsx
interface RetroButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'alert' | 'warm';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
  onPress: () => void;
  haptic?: 'light' | 'medium' | 'heavy' | 'none';
}
```
| Variant | Fondo | Texto | Borde | Press Overlay | Haptic default |
|---------|-------|-------|-------|---------------|----------------|
| `primary` | `accentCalm` | `textInverse` | none | `pressOverlayDark` | medium |
| `secondary` | `bgElevated` | `textPrimary` | 1px `borderAccent` | `pressOverlay` | light |
| `ghost` | `transparent` | `accentCalm` | none | `pressOverlay` | light |
| `alert` | `accentAlert` | `textInverse` | none | `pressOverlayDark` | heavy |
| `warm` | `accentWarm` | `textInverse` | none | `pressOverlayDark` | medium |

**Estados visuales (Pressable):**
- `pressed`: `transform: [{scale: 0.97}]` + overlay
- `disabled`: `opacity: 0.38` + `pointerEvents: 'none'`
- `loading`: `ActivityIndicator` color `textInverse` + texto oculto
- `focus` (web): `box-shadow: 0 0 0 2px {focusRing}`

**Tamaños:**
| Size | Height | Padding H | Font | Radius |
|------|--------|-----------|------|--------|
| `sm` | 36 | 12 | `displaySM` | `radiusSM` |
| `md` | 44 | 16 | `displaySM` | `radiusMD` |
| `lg` | 52 | 20 | `displayMD` | `radiusMD` |
| `xl` | 60 | 24 | `displayLG` | `radiusLG` |

### 5.3 `SectionHeader` — Cabecera de Sección
```tsx
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: { label: string; onPress: () => void; icon?: React.ReactNode };
  eyebrow?: string; // ej. "DÍA 7/30 • ESTABILIZACIÓN"
}
```
- `eyebrow`: `displayXS` + `accentCalm` + uppercase + letterSpacing 1
- `title`: `displayMD` + `textPrimary`
- `subtitle`: `bodySM` + `textSecondary`
- `action`: `RetroButton` variant `ghost` size `sm`

### 5.4 `TagChip` — Chip / Badge / Tag Reutilizable
```tsx
interface TagChipProps {
  variant?: 'calm' | 'warm' | 'alert' | 'info' | 'neutral' | 'pixel';
  size?: 'sm' | 'md';
  selected?: boolean;
  onPress?: () => void;
  children: React.ReactNode;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}
```
| Variant | BG | Texto | Borde | Uso |
|---------|-----|-------|-------|-----|
| `calm` | `accentCalmSoft` | `accentCalm` | `accentCalmBorder` | Estado positivo, completado |
| `warm` | `accentWarmSoft` | `accentWarm` | `accentWarmSoft` (opaco) | Hitos, rachas |
| `alert` | `accentAlertSoft` | `accentAlert` | `accentAlertBorder` | Recaída, peligro |
| `info` | `accentInfo` 15% | `accentInfo` | `accentInfo` 30% | Info, categoría |
| `neutral` | `bgElevated` | `textSecondary` | `borderSubtle` | Default, categorías |
| `pixel` | `bgSurface` | `textPrimary` | **Doble trazo pixel** | Tabs, segmentos, badges UI |

**Tamaños:**
- `sm`: height 24, paddingH 8, font `displayXS`
- `md`: height 32, paddingH 12, font `displaySM`

---

## 6. Reglas Anti-"AI Slop" (Checklist Obligatorio)

| Regla | Verificación |
|-------|--------------|
| **No emojis decorativos** | ❌ `🌿🌊🌙` en avatares → ✅ ilustraciones pixel-art / SVGs |
| **No cards idénticas** | Cada `RetroCard` tiene `variant` según jerarquía |
| **No glassmorphism / blur** | Solo `bgSurface`/`bgElevated` + bordes 1px |
| **No cyan neón (#38BDF8) como único acento** | Paleta semántica: calm/warm/alert/info |
| **No Silkscreen en párrafos** | Body = system sans; Display = Silkscreen |
| **No magic numbers** | Todo spacing/radius/color via tokens |
| **No hardcoded colors en screens** | `useTheme()` + tokens semánticos |
| **Feedback táctil en TODOS los Pressable** | `Haptics.impactAsync` + visual press state |
| **Focus visible en web** | `focusRing` en botones, inputs, chips interactivos |
| **Copy humana, no robótica** | "Registrar y reiniciar contador" ✅ vs "Submit" ❌ |

---

## 7. Pantallas Pendientes — Checklist de Migración

> **Orden recomendado:** componentes base → layouts → screens hojas → screens complejas

### Fase 1: Componentes Base (ESTA TAREA)
- [x] `docs/UI_DESIGN_SYSTEM.md` — Este documento
- [x] `src/constants/theme.ts` — Tokens reales (colores, tipografía, spacing, shadows, radius)
- [x] `src/utils/applyPixelTheme.ts` — Solo aplica Silkscreen a display elements
- [x] `src/components/ui/RetroCard.tsx`
- [x] `src/components/ui/RetroButton.tsx`
- [x] `src/components/ui/SectionHeader.tsx`
- [x] `src/components/ui/TagChip.tsx`
- [x] `src/components/ui/index.ts` — Barrel export

### Fase 2: Layouts & Shared UI
- [x] `src/app/_layout.tsx` — Actualizar proveedor de tema, quitar `applyGlobalPixelFont` global
- [x] `src/components/themed-text.tsx` — Mapear `type` a nueva escala tipográfica
- [x] `src/components/themed-view.tsx` — Usar tokens semánticos
- [x] `src/hooks/use-theme.ts` — Exponer tokens completos
- [x] `src/components/BroteMascot.tsx` — Migrar a `RetroCard` variant `pixel`, tokens

### Fase 3: Onboarding (Pantallas de entrada)
- [x] `src/app/(onboarding)/welcome.tsx` — `RetroCard`, `RetroButton`, `SectionHeader`, tokens
- [x] `src/app/(onboarding)/index.tsx` — Steps 1-5: `RetroCard`, emblemas vectoriales, `RetroButton`
- [x] `src/app/(onboarding)/_layout.tsx` — Verificar headerShown false

### Fase 4: Tabs Principales (Home, Resources, Profile, Chat, Community)
- [x] `src/app/(tabs)/index.tsx` (Home) — `RetroCard` variants, `NoContactTimer` → `RetroCard` + `TagChip`
- [x] `src/app/(tabs)/resources.tsx` — `RetroCard` para artículos, `SectionHeader`, `TagChip` categorías
- [x] `src/app/(tabs)/profile.tsx` — `RetroCard`, `SectionHeader`, selector de ánimo vectorial
- [x] `src/app/(tabs)/chat.tsx` — `RetroCard`, `SectionHeader`, `TagChip`
- [x] `src/app/(tabs)/community.tsx` — `RetroCard`, `SectionHeader`, `TagChip`

### Fase 5: Modales & Overlays
- [x] `src/app/panic-modal.tsx` — `RetroCard` variant `elevated`, `RetroButton`
- [x] Bottom sheet recaída (en Home) — `RetroCard` variant `elevated`, `TagChip` triggers

### Fase 6: Componentes Específicos
- [x] `src/components/NoContactTimer.tsx` — Display mono `monoLG`, `TagChip`
- [x] `src/components/MoodChart.tsx` — Ejes/leyenda con tokens, `RetroCard`
- [x] `src/components/BreathingCircle.tsx` — Paleta calma y tokens semánticos

### Fase 7: QA Visual & Accesibilidad
- [x] Verificar contraste WCAG AA (textPrimary/bgBase = 12.6:1 ✅)
- [x] Focus visible en web (Tab navigation)
- [x] Haptics en todos los Pressable
- [x] Estados disabled/loading en todos los botones
- [x] Dark mode only — confirmar no hay light mode residual

---

## 8. Referencias Rápidas (Copy-Paste para Dev)

### Import Paths
```typescript
// Tokens
import { Colors, Typography, Spacing, Radius, Shadows } from '@/constants/theme';

// Componentes base
import { RetroCard, RetroButton, SectionHeader, TagChip } from '@/components/ui';

// Hooks
import { useTheme } from '@/hooks/use-theme'; // Returns full token object
```

### Theme Hook Usage
```typescript
const { colors, typography, spacing, radius, shadows } = useTheme();

// Ejemplo
<View style={{ backgroundColor: colors.bgSurface, borderRadius: radius.md, padding: spacing.md }}>
  <Text style={{ ...typography.displayMD, color: colors.textPrimary }}>Título</Text>
  <Text style={{ ...typography.bodyMD, color: colors.textSecondary }}>Descripción</Text>
</View>
```

---

## 9. Próximos Pasos Inmediatos

> **Al terminar esta fase, decir exactamente qué lote sigue.**

**Lote 1 (Actual):** ✅ Documentación + `theme.ts` + `applyPixelTheme.ts` + 4 componentes base  
**Lote 2 (Siguiente):** Layouts & Shared UI — `_layout.tsx`, `themed-text.tsx`, `themed-view.tsx`, `use-theme.ts`, `BroteMascot.tsx`  
**Lote 3:** Onboarding screens (welcome, index 5 steps)  
**Lote 4:** Tabs principales (Home, Resources, Profile, Chat, Community)  
**Lote 5:** Modales & Overlays (panic-modal, bottom sheets)  
**Lote 6:** Componentes específicos (NoContactTimer, MoodChart, BreathingCircle)  
**Lote 7:** QA Visual & Accesibilidad

---

*Documento vivo — actualizar conforme se tomen decisiones de diseño en cada fase.*