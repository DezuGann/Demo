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

-- 6. Registro de Recaídas (Historial interno sin borrar progreso)
CREATE TABLE relapse_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  previous_streak_seconds BIGINT NOT NULL,
  trigger_reason TEXT,
  relapsed_at TIMESTAMPTZ DEFAULT NOW()
);
