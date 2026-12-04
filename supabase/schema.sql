-- Esquema de Base de Datos (Supabase / PostgreSQL)
-- Proyecto: Over It (Réplica Funcional)

-- 1. Tabla de Usuarios y Configuración Base
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  alias VARCHAR(40) NOT NULL,
  avatar_id INT DEFAULT 1,
  breakup_type VARCHAR(30) NOT NULL, -- 'ruptura', 'divorcio', 'ghosting', 'contacto_cero'
  no_contact_start TIMESTAMPTZ NOT NULL,
  reasons_to_leave JSONB DEFAULT '[]'::jsonb,
  ai_messages_today INT DEFAULT 0,
  ai_last_reset DATE DEFAULT CURRENT_DATE,
  is_lifetime_unlocked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Catálogo de Retos Diarios (Días 1 a 30)
CREATE TABLE program_tasks (
  id SERIAL PRIMARY KEY,
  day_number INT NOT NULL,
  segment VARCHAR(30) NOT NULL,
  category VARCHAR(30) NOT NULL, -- 'habito', 'reflexion', 'mindfulness'
  title VARCHAR(120) NOT NULL,
  description TEXT NOT NULL
);

-- 3. Registro de Cumplimiento de Retos
CREATE TABLE user_task_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  task_id INT REFERENCES program_tasks(id),
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, task_id)
);

-- 4. Diario Privado y Seguimiento Emocional
CREATE TABLE mood_journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  mood_score INT CHECK (mood_score BETWEEN 1 AND 5),
  emotion_tags JSONB DEFAULT '[]'::jsonb,
  journal_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Comunidad Anónima
CREATE TABLE community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  streak_days_snapshot INT NOT NULL,
  content TEXT NOT NULL,
  likes_count INT DEFAULT 0,
  is_flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5b. Control de Likes únicos por usuario en Comunidad
CREATE TABLE community_post_likes (
  post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

-- 6. Registro de Recaídas (Historial interno sin borrar progreso)
CREATE TABLE relapse_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  previous_streak_seconds BIGINT NOT NULL,
  trigger_reason TEXT,
  relapsed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) Y POLÍTICAS DE ACCESO
-- ============================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_task_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE relapse_logs ENABLE ROW LEVEL SECURITY;

-- users: cada usuario solo lee/crea/actualiza/elimina su propio perfil
CREATE POLICY "users_select_own" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_insert_own" ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "users_delete_own" ON users FOR DELETE USING (auth.uid() = id);

-- program_tasks: catálogo público de solo lectura para usuarios autenticados
CREATE POLICY "program_tasks_read_all" ON program_tasks FOR SELECT TO authenticated USING (true);

-- user_task_completions: solo el dueño gestiona sus completados
CREATE POLICY "completions_all_own" ON user_task_completions FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- mood_journal_entries: diario estrictamente privado
CREATE POLICY "journal_all_own" ON mood_journal_entries FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- community_posts: lectura pública de posts no reportados; escritura/borrado del autor
CREATE POLICY "community_select_visible" ON community_posts FOR SELECT
  TO authenticated USING (is_flagged = false OR auth.uid() = user_id);
CREATE POLICY "community_insert_own" ON community_posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "community_delete_own" ON community_posts FOR DELETE
  USING (auth.uid() = user_id);

-- community_post_likes: un like por usuario/post
CREATE POLICY "likes_select_all" ON community_post_likes FOR SELECT TO authenticated USING (true);
CREATE POLICY "likes_insert_own" ON community_post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "likes_delete_own" ON community_post_likes FOR DELETE USING (auth.uid() = user_id);

-- relapse_logs: historial privado del usuario
CREATE POLICY "relapses_all_own" ON relapse_logs FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- FUNCIÓN RPC ATÓMICA PARA CUOTA DIARIA DEL ASISTENTE IA
-- ============================================================
CREATE OR REPLACE FUNCTION consume_ai_quota(p_user_id UUID, p_daily_limit INT DEFAULT 15)
RETURNS TABLE(allowed BOOLEAN, remaining INT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_unlocked BOOLEAN;
  v_count INT;
  v_last_reset DATE;
BEGIN
  SELECT is_lifetime_unlocked, ai_messages_today, ai_last_reset
  INTO v_unlocked, v_count, v_last_reset
  FROM users
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, 0;
    RETURN;
  END IF;

  IF v_last_reset < CURRENT_DATE THEN
    v_count := 0;
    UPDATE users SET ai_messages_today = 0, ai_last_reset = CURRENT_DATE WHERE id = p_user_id;
  END IF;

  IF v_unlocked THEN
    UPDATE users SET ai_messages_today = ai_messages_today + 1 WHERE id = p_user_id;
    RETURN QUERY SELECT TRUE, 999;
    RETURN;
  END IF;

  IF v_count >= p_daily_limit THEN
    RETURN QUERY SELECT FALSE, 0;
    RETURN;
  END IF;

  UPDATE users SET ai_messages_today = v_count + 1 WHERE id = p_user_id;
  RETURN QUERY SELECT TRUE, (p_daily_limit - (v_count + 1));
END;
$$;
