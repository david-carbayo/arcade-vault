-- Reset `games` and `scores` to the schema the app expects (spec 06),
-- seed every implemented game, and apply the RLS policies from spec 14.
--
-- Why: the Supabase project in .env.local had a different `games` table
-- (Spanish columns: slug, titulo, descripcion_corta, categoria, portada...),
-- so /games crashed (g.title undefined) and /games/<id> returned 404.
--
-- DESTRUCTIVE: drops both tables. Any existing rows in `games` and `scores`
-- are lost. Run it in the Supabase SQL Editor, in one go.

BEGIN;

DROP TABLE IF EXISTS public.scores CASCADE;
DROP TABLE IF EXISTS public.games CASCADE;

-- ─── games ────────────────────────────────────────────────────────────────
CREATE TABLE public.games (
  id         text PRIMARY KEY,
  title      text NOT NULL,
  short      text NOT NULL,
  long       text NOT NULL,
  cat        text NOT NULL CHECK (cat IN ('ARCADE', 'PUZZLE', 'SHOOTER')),
  cover      text NOT NULL,
  color      text NOT NULL CHECK (color IN ('cyan', 'magenta', 'yellow', 'green')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ─── scores ───────────────────────────────────────────────────────────────
CREATE TABLE public.scores (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id     text NOT NULL REFERENCES public.games (id) ON DELETE CASCADE,
  player_name text NOT NULL,
  score       int  NOT NULL CHECK (score >= 0),
  user_id     uuid,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX scores_game_score_idx ON public.scores (game_id, score DESC);

-- ─── seed ─────────────────────────────────────────────────────────────────
-- created_at is staggered so the catalogue keeps this order
-- (pages sort by created_at ascending).
INSERT INTO public.games (id, title, short, long, cat, cover, color, created_at) VALUES
  ('asteroids', 'ASTEROIDS', 'Pulveriza rocas en gravedad cero.',
   'Tu nave triangular flota en vacío absoluto. Dispara y rota para dividir rocas en fragmentos cada vez más pequeños. Supera niveles y acumula puntos antes de que los asteroides te alcancen.',
   'SHOOTER', 'cover-rocas', 'yellow', now() - interval '5 minutes'),
  ('tetris', 'TETRIS', 'Apila tetrominos antes de que el techo te aplaste.',
   'Siete piezas, diez columnas, una sola regla: no dejes que el tablero llegue arriba. Gira y encaja tetrominos para completar líneas y ganar puntos; cada nivel te las acelera un poco más.',
   'PUZZLE', 'cover-tetro', 'cyan', now() - interval '4 minutes'),
  ('arkanoid', 'ARKANOID', 'Rompe todos los bloques antes de perder tus 3 vidas.',
   'Controla la paleta y rebota la pelota para destruir todos los bloques. Cinco niveles con patrones distintos y velocidad creciente ponen a prueba tus reflejos. Completa el nivel 5 sin agotar tus vidas para ganar.',
   'ARCADE', 'cover-bricks', 'cyan', now() - interval '3 minutes'),
  ('snake', 'SNAKE', 'Come frutas, crece y no te muerdas la cola.',
   'Guía a la serpiente por el tablero comiendo frutas que aparecen aleatoriamente. Cada fruta que comes hace crecer tu cuerpo y sube tu puntuación. La partida termina si chocas contra una pared o contra ti mismo.',
   'ARCADE', 'cover-snake', 'green', now() - interval '2 minutes'),
  -- Spec says 'lime'; GameRow only allows cyan/magenta/yellow/green, so 'green'.
  ('frogger', 'FROGGER', 'Cruza la carretera y el río sin convertirte en papilla.',
   'Guía a tu rana a través de una carretera repleta de coches y un río de troncos y tortugas flotantes. Llena las cinco bocas del otro lado para completar la ronda; cada nivel acelera el tráfico y acorta el tiempo. Tres vidas y mucho asfalto por delante.',
   'ARCADE', 'cover-frogger', 'green', now() - interval '1 minute');

-- ─── RLS (spec 14) ────────────────────────────────────────────────────────
ALTER TABLE public.games  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;

-- games: public read only; no client may change the catalogue.
CREATE POLICY "public_read_games"
  ON public.games FOR SELECT
  TO anon, authenticated
  USING (true);

-- scores: public leaderboard.
CREATE POLICY "public_read_scores"
  ON public.scores FOR SELECT
  TO anon, authenticated
  USING (true);

-- scores: a signed-in user may insert only their own score.
CREATE POLICY "authenticated_insert_own_score"
  ON public.scores FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

COMMIT;
