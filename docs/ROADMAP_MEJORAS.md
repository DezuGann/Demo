# Roadmap de Mejoras y Retroalimentación de Módulos (Over It - Demo)

Documento vivo con las mejoras planificadas para enriquecer cada módulo más allá del MVP de los Sprints 1–5.

## 1. Autenticación y Respaldo en la Nube
- **Login amigable inicial:** Pantalla de bienvenida con **"Continuar con Google"** y **"Continuar sin cuenta (Anónimo)"**.
- **Vinculación posterior:** Permitir en `Perfil` vincular una sesión anónima existente con Google (`supabase.auth.linkIdentity({ provider: 'google' })`) conservando el mismo `UUID`, racha, diario y retos.
- **Recuperación multi-dispositivo:** Al iniciar sesión con Google en otro celular, hidratar `AsyncStorage` desde Supabase (`users`, `mood_journal_entries`, `user_task_completions`, `relapse_logs`).

## 2. Contador Contacto Cero y Recaídas
- Agregar sección **"Historial y Patrones"** que analice `relapse_logs`:
  - Racha máxima histórica.
  - Detonante más frecuente (ej. *Soledad / Noche*, *Redes sociales*).
  - Total de recaídas vs días acumulados sin contacto.

## 3. Botón de Pánico y Mascota Acompañante
- **Mascota Pixel-Art interactiva:** Compañero emocional (estilo Duolingo + estética pixel-art tipo Claude) que reacciona según el estado del usuario (saludo diario, celebración de hitos de 7/14/30 días, calma en el botón de pánico y empatía ante recaídas).
- **Personalización del Pánico:** Permitir editar/agregar motivos de anclaje desde `Perfil`, elegir duración (30s/60s/90s) y contar crisis superadas sin recaer.

## 4. Programa de 30 Días y Recursos
- **Mapa visual de 30 días:** Ver días pasados, retos completados y desbloquear contenido dinámico tras el Día 30 según `breakup_type`.
- **Artículos dinámicos:** Tabla `resources_articles` en Supabase para publicar nuevas lecturas sin recompilar el `.apk`, más sistema de favoritos.

## 5. Diario Emocional y Gráfico
- Promediar múltiples registros del mismo día en `MoodChart.tsx`.
- Filtros por etiqueta emocional y exportación a PDF/texto.

## 6. Comunidad e IA (Sprint 4)
- Alimentar el prompt de la Edge Function (`ai-coach`) con contexto real del usuario (racha actual, tipo de ruptura, tendencia de ánimo reciente).
- Moderación comunitaria y *likes* únicos (`community_post_likes`).
