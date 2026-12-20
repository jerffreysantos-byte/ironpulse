-- ============================================================================
-- IRONPULSE — ESQUEMA SQL COMPLETO (PostgreSQL / Supabase)
-- Plataforma de Musculação, Nutrição, Cardio, Fadiga Muscular e IA
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. USERS (Perfil Biométrico, Objetivos, Rotina e Metas Calculadas)
-- ----------------------------------------------------------------------------
CREATE TABLE public.users (
  id                     UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name              TEXT NOT NULL,
  email                  TEXT UNIQUE NOT NULL,
  age                    SMALLINT CHECK (age BETWEEN 12 AND 100),
  sex                    TEXT CHECK (sex IN ('M', 'F')) NOT NULL DEFAULT 'M',
  height_cm              NUMERIC(5,1) NOT NULL,
  current_weight_kg      NUMERIC(5,2) NOT NULL,
  target_weight_kg       NUMERIC(5,2),
  goal                   TEXT CHECK (goal IN ('hypertrophy', 'fat_loss', 'strength', 'recomp')) NOT NULL DEFAULT 'hypertrophy',
  experience_level       TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')) NOT NULL DEFAULT 'intermediate',
  days_per_week          SMALLINT CHECK (days_per_week BETWEEN 2 AND 7) NOT NULL DEFAULT 5,
  max_workout_minutes    SMALLINT NOT NULL DEFAULT 60,
  gym_type               TEXT CHECK (gym_type IN ('full', 'neighborhood', 'condo', 'home')) NOT NULL DEFAULT 'full',
  preferred_split        TEXT CHECK (preferred_split IN ('ABC', 'ABCD', 'ABCDE', 'UPPER_LOWER', 'FULL_BODY')) NOT NULL DEFAULT 'ABCDE',
  priority_muscles       TEXT[] NOT NULL DEFAULT ARRAY['chest', 'back', 'quads'],
  carb_cycling_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
  sync_cardio_to_diet    BOOLEAN NOT NULL DEFAULT TRUE,
  -- Métricas calculadas automaticamente (Mifflin-St Jeor)
  bmr_kcal               INTEGER NOT NULL,
  tdee_kcal              INTEGER NOT NULL,
  target_calories        INTEGER NOT NULL,
  target_protein_g       INTEGER NOT NULL,
  target_carbs_g         INTEGER NOT NULL,
  target_fat_g           INTEGER NOT NULL,
  target_water_ml        INTEGER NOT NULL DEFAULT 3000,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. EXERCISES (Biblioteca de Exercícios + Porção Muscular + Troca Inteligente)
-- ----------------------------------------------------------------------------
CREATE TABLE public.exercises (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug                   TEXT UNIQUE NOT NULL,
  name                   TEXT NOT NULL,
  muscle_group           TEXT NOT NULL,              -- chest, back, shoulders, biceps, triceps, quads, hamstrings, glutes, calves, abs
  sub_muscle             TEXT NOT NULL,              -- ex: upper_chest, mid_chest, lats_width, upper_back, lateral_delt
  secondary_muscles      TEXT[] DEFAULT ARRAY[]::TEXT[],
  equipment              TEXT NOT NULL,              -- barbell, dumbbell, machine, cable, bodyweight, smith
  allowed_gym_types      TEXT[] NOT NULL DEFAULT ARRAY['full', 'neighborhood'],
  load_equivalence_ratio NUMERIC(4,2) NOT NULL DEFAULT 1.00, -- fator p/ conversão de carga na troca "Aparelho Ocupado"
  recovery_hours         SMALLINT NOT NULL DEFAULT 48,
  media_url              TEXT,                       -- GIF / vídeo curto de execução
  instructions           TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  posture_tips           TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  common_mistakes        TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  is_compound            BOOLEAN NOT NULL DEFAULT TRUE,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_exercises_sub_muscle ON public.exercises(muscle_group, sub_muscle);

-- ----------------------------------------------------------------------------
-- 3. WORKOUTS (Sessões de Treino Realizadas ou Planejadas)
-- ----------------------------------------------------------------------------
CREATE TABLE public.workouts (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title                  TEXT NOT NULL,              -- ex: "Treino A — Peito & Tríceps"
  split_code             TEXT,                       -- A, B, C, Upper 1, etc.
  day_intensity          TEXT CHECK (day_intensity IN ('heavy', 'normal', 'light')) NOT NULL DEFAULT 'normal',
  started_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at            TIMESTAMPTZ,
  duration_seconds       INTEGER,
  total_volume_kg        NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_working_sets     SMALLINT NOT NULL DEFAULT 0,
  estimated_kcal_burned  INTEGER DEFAULT 0,
  notes                  TEXT,
  status                 TEXT CHECK (status IN ('in_progress', 'completed', 'cancelled')) NOT NULL DEFAULT 'in_progress',
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_workouts_user_date ON public.workouts(user_id, started_at DESC);

-- ----------------------------------------------------------------------------
-- 4. WORKOUT_SETS (Séries Executadas + Técnicas Avançadas + RPE + PR)
-- ----------------------------------------------------------------------------
CREATE TABLE public.workout_sets (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workout_id             UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  user_id                UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  exercise_id            UUID NOT NULL REFERENCES public.exercises(id),
  exercise_order         SMALLINT NOT NULL DEFAULT 1,
  set_number             SMALLINT NOT NULL,
  set_type               TEXT CHECK (set_type IN ('warmup', 'working', 'biset', 'triset', 'dropset', 'rest_pause')) NOT NULL DEFAULT 'working',
  superset_group         TEXT,                       -- agrupa séries de bi-set / tri-set (ex: 'SS1')
  target_reps_min        SMALLINT DEFAULT 8,
  target_reps_max        SMALLINT DEFAULT 12,
  weight_kg              NUMERIC(6,2) NOT NULL DEFAULT 0,
  reps                   SMALLINT NOT NULL DEFAULT 0,
  rpe                    NUMERIC(3,1) CHECK (rpe BETWEEN 5.0 AND 10.0),
  rest_seconds           SMALLINT DEFAULT 90,
  is_pr                  BOOLEAN NOT NULL DEFAULT FALSE,
  estimated_1rm_kg       NUMERIC(6,2) GENERATED ALWAYS AS (
                           CASE WHEN reps > 0 THEN ROUND(weight_kg * (1 + reps / 30.0), 2) ELSE 0 END
                         ) STORED,
  swapped_from_id        UUID REFERENCES public.exercises(id),
  completed_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sets_user_exercise ON public.workout_sets(user_id, exercise_id, completed_at DESC);
CREATE INDEX idx_sets_workout ON public.workout_sets(workout_id, exercise_order, set_number);

-- ----------------------------------------------------------------------------
-- 5. MEALS (Refeições do Dia + Foto IA)
-- ----------------------------------------------------------------------------
CREATE TABLE public.meals (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  meal_date              DATE NOT NULL DEFAULT CURRENT_DATE,
  meal_slot              TEXT CHECK (meal_slot IN ('breakfast', 'lunch', 'snack', 'pre_workout', 'post_workout', 'dinner')) NOT NULL,
  title                  TEXT NOT NULL,
  photo_url              TEXT,
  ai_analyzed            BOOLEAN NOT NULL DEFAULT FALSE,
  ai_confidence          NUMERIC(4,2),
  is_favorite            BOOLEAN NOT NULL DEFAULT FALSE,
  total_calories         NUMERIC(7,1) NOT NULL DEFAULT 0,
  total_protein_g        NUMERIC(6,1) NOT NULL DEFAULT 0,
  total_carbs_g          NUMERIC(6,1) NOT NULL DEFAULT 0,
  total_fat_g            NUMERIC(6,1) NOT NULL DEFAULT 0,
  logged_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_meals_user_date ON public.meals(user_id, meal_date DESC);

-- ----------------------------------------------------------------------------
-- 6. MEAL_ITEMS (Itens da Refeição com Edição Manual de Gramas)
-- ----------------------------------------------------------------------------
CREATE TABLE public.meal_items (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meal_id                UUID NOT NULL REFERENCES public.meals(id) ON DELETE CASCADE,
  food_name              TEXT NOT NULL,
  grams                  NUMERIC(6,1) NOT NULL CHECK (grams > 0),
  calories               NUMERIC(7,1) NOT NULL DEFAULT 0,
  protein_g              NUMERIC(6,1) NOT NULL DEFAULT 0,
  carbs_g                NUMERIC(6,1) NOT NULL DEFAULT 0,
  fat_g                  NUMERIC(6,1) NOT NULL DEFAULT 0,
  source                 TEXT CHECK (source IN ('ai_vision', 'database', 'custom')) NOT NULL DEFAULT 'database'
);

CREATE INDEX idx_meal_items_meal ON public.meal_items(meal_id);

-- ----------------------------------------------------------------------------
-- 7. CARDIO_LOGS (Cardio, Ritmo/Pace e Gasto Calórico Integrado à Dieta)
-- ----------------------------------------------------------------------------
CREATE TABLE public.cardio_logs (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  log_date               DATE NOT NULL DEFAULT CURRENT_DATE,
  modality               TEXT CHECK (modality IN ('run', 'walk', 'bike', 'treadmill', 'elliptical', 'stairmaster', 'hiit')) NOT NULL,
  distance_km            NUMERIC(6,2) DEFAULT 0,
  duration_minutes       NUMERIC(6,1) NOT NULL CHECK (duration_minutes > 0),
  pace_min_per_km        NUMERIC(5,2),
  calories_burned        INTEGER NOT NULL DEFAULT 0,
  steps                  INTEGER DEFAULT 0,
  synced_to_diet         BOOLEAN NOT NULL DEFAULT TRUE,
  notes                  TEXT,
  logged_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cardio_user_date ON public.cardio_logs(user_id, log_date DESC);

-- ----------------------------------------------------------------------------
-- 8. BODY_MEASUREMENTS (Peso, BF%, Medidas e Hidratação Diária)
-- ----------------------------------------------------------------------------
CREATE TABLE public.body_measurements (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  measured_date          DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg              NUMERIC(5,2),
  body_fat_pct           NUMERIC(4,1),
  chest_cm               NUMERIC(5,1),
  waist_cm               NUMERIC(5,1),
  arm_cm                 NUMERIC(5,1),
  thigh_cm               NUMERIC(5,1),
  water_ml               INTEGER DEFAULT 0,
  sleep_hours            NUMERIC(3,1),
  readiness_score        SMALLINT CHECK (readiness_score BETWEEN 1 AND 100),
  UNIQUE (user_id, measured_date)
);

CREATE INDEX idx_measurements_user_date ON public.body_measurements(user_id, measured_date DESC);

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS — Isolamento Total por Usuário no Supabase)
-- ----------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cardio_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.body_measurements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own" ON public.users FOR ALL USING (auth.uid() = id);
CREATE POLICY "workouts_own" ON public.workouts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "sets_own" ON public.workout_sets FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "meals_own" ON public.meals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "meal_items_own" ON public.meal_items FOR ALL
  USING (EXISTS (SELECT 1 FROM public.meals m WHERE m.id = meal_id AND m.user_id = auth.uid()));
CREATE POLICY "cardio_own" ON public.cardio_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "measurements_own" ON public.body_measurements FOR ALL USING (auth.uid() = user_id);

-- Biblioteca de exercícios é leitura pública autenticada
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exercises_read_all" ON public.exercises FOR SELECT USING (TRUE);

-- ----------------------------------------------------------------------------
-- VIEW ANALÍTICA: VOLUME SEMANAL POR GRUPO MUSCULAR (Base p/ Radar & Heatmap)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_weekly_muscle_volume AS
SELECT
  ws.user_id,
  e.muscle_group,
  COUNT(*) FILTER (WHERE ws.set_type <> 'warmup') AS working_sets_7d,
  ROUND(SUM(ws.weight_kg * ws.reps) FILTER (WHERE ws.set_type <> 'warmup'), 1) AS volume_kg_7d,
  MAX(ws.completed_at) AS last_trained_at,
  ROUND(EXTRACT(EPOCH FROM (NOW() - MAX(ws.completed_at))) / 3600.0, 1) AS hours_since_trained
FROM public.workout_sets ws
JOIN public.exercises e ON e.id = ws.exercise_id
WHERE ws.completed_at >= NOW() - INTERVAL '7 days'
GROUP BY ws.user_id, e.muscle_group;
