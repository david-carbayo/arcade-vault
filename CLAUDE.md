# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault — online gaming platform where users play classic arcade games and compete for points on per-game leaderboards. Uses **Spec Driven Design** via the `/spec` and `/spec-impl` skills from `npx skills@latest add Klerith/fernando-skills` (see `skills-lock.json`).

## Repository

- `origin` — `david-carbayo/arcade-vault` (this repo). `main` is protected: changes go in through a PR, and the `ci` check must pass. No force-pushes.
- `upstream` — `Klerith/arcade-vault`, the course repo this project is based on. Pull course changes with `git fetch upstream`.
- `backup/main-anterior` — the previous, independent implementation (specs 01–05, Spanish `/juegos` routes), kept for reference.

## Stack

- **Next.js 16.2.6** with App Router — read `node_modules/next/dist/docs/` before writing Next.js code; APIs differ from training data. Middleware is `proxy.ts` (Next 16 name).
- **React 19.2.4** — the ESLint config includes the React Compiler rules: no `setState` called synchronously inside effects, no reading `ref.current` during render.
- **Tailwind CSS v4** (PostCSS plugin via `@tailwindcss/postcss`)
- **TypeScript**
- **Supabase** (`@supabase/ssr`, `@supabase/supabase-js`) — auth + scores persistence
- **Resend** — contact form email delivery

No test runner configured.

## Commands

- `npm run dev` — dev server on `localhost:3000`. To open it from another device on the LAN, add that origin to `allowedDevOrigins` in `next.config.ts`, or HMR fails.
- `npm run lint` — ESLint (ignores `references/`).
- `npm run build` — production build.
- `npm run format` / `npm run format:check` — Prettier.

CI (`.github/workflows/ci.yml`, job `ci`) runs `npm ci`, `npm run lint`, `npx next typegen && npx tsc --noEmit` and `npm run build`, with **no** env vars. Code must build without `.env.local`: read secrets inside handlers, never at module load.

A project hook (`.claude/hooks/format-and-lint.sh`, PostToolUse on Write/Edit) strips trailing whitespace and runs Prettier on edited files.

## Environment

`.env.local` (template: `.env.template`):

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — public, limited by RLS.
- `SUPABASE_DB_PASSWORD` — server only.
- `RESEND_API_KEY` — server only.
- `CONTACTO_DESTINO` — address that receives the contact form.

## Skills

Usa siempre `/frontend-design` para diseñar la interfaz de usuario.

- **`/spec`**, **`/spec-impl`** — spec-driven flow (from `Klerith/fernando-skills`, in `.agents/skills/`, symlinked into `.claude/skills/`).
- **`/spec-impl-game`** (skill local en `.agents/skills/spec-impl-game/`) — variante de `/spec-impl` para specs de juegos: sigue el mismo flujo (Fases 1–4) y al terminar la implementación encadena automáticamente `@skin-designer` y luego `@mobile-porter` de forma secuencial.
- **`/add-game`** (`.claude/skills/add-game/`) — genera el spec de un juego nuevo (componente canvas, play-page, fila en la tabla `games`, modal de leaderboard) a partir de una carpeta de `references/started-games/` o de una descripción. Solo escribe `specs/NN-<slug>-game.md`, no código.

## Agentes

- **`game-planner`** — planifica el catálogo y decide qué juego encaja como siguiente: puntúa candidatos (diversidad, encaje técnico, móvil, reconocimiento, coste, preferencias) contra las restricciones reales de la plataforma y recomienda uno. Tiene memoria de proyecto en `.claude/agent-memory/game-planner/` (preferencias, motivos de descarte, lecciones) y lleva el registro de decisiones en `references/game-suggestions-todo.md`. Úsalo con "qué juego sigue" o "¿encaja X?", y avísale cuando aceptes, descartes o termines un juego. Detalle: `.claude/agents/game-planner.md`.
- **`game-jam`** — dado un tema, genera ≥2 specs completos en `specs/game-jam/<game-id>/`. Úsalo con "game jam: \<tema\>". Detalle: `.claude/agents/game-jam.md`.
- **`skin-designer`** — aplica los 3 skins canónicos (classic, retro, neon) a un juego. Úsalo con "aplica skins a \<juego\>". Detalle: `.claude/agents/skin-designer.md`.
- **`mobile-porter`** — añade controles táctiles (spec 10) a un juego sin tocar el componente canvas. Úsalo con "porta \<juego\> a mobile". Detalle: `.claude/agents/mobile-porter.md`.
- **`game-performance-booster`** — audita y corrige los 7 patrones de performance (spec 12) en un juego. Úsalo con "optimiza \<juego\>". Detalle: `.claude/agents/game-performance-booster.md`.
- **`security-auditor`** — audita seguridad de DB Supabase (RLS, políticas, advisors) y app Next.js (headers, proxy.ts, secretos, deps). Solo lectura. Bitácora en `references/security/audit-log.md`. Úsalo con "audita seguridad". Detalle: `.claude/agents/security-auditor.md`.

## Architecture

App Router exclusively — no `pages/` directory.

### Routes (`app/`)

- `layout.tsx` — root layout (Geist fonts, global CSS, `UserContext` provider, `Nav`)
- `page.tsx` — home / landing (reads `games` from Supabase)
- `about/` — about + contact form
- `api/contact/` — Resend-backed contact endpoint
- `auth/` — Supabase auth page, plus `auth/callback/` (route handler) and `auth/reset-password/`
- `games/` — games index (`GamesGrid.tsx`, reads `games` from Supabase) + per-game play routes: `arkanoid`, `asteroids`, `frogger`, `snake`, `tetris` (see `references/implemented-games.md` to check which games exist and how to add new ones)
- `games/[id]/` — game detail and top-10 leaderboard; `games/[id]/play/` is a demo player for games without their own route
- `hall-of-fame/` — leaderboards per game
- `pokemon-counter/` — standalone demo page, not part of the arcade
- `context/UserContext.tsx` — client-side auth user context (`user`, `username`)
- `data/` — legacy static catalogue (`games.ts`, `scores.ts`); nothing imports it since spec 06, the catalogue lives in Supabase
- `RevealObserver.tsx` — scroll-reveal animations

`next.config.ts` also holds security headers and 308 redirects from the old Spanish placeholder URLs (`/juegos/<id>`, `/juegos/<id>/jugar`) to `/games`.

`proxy.ts` redirects signed-in users away from `/auth` (detects any `sb-<ref>-auth-token` cookie).

### Shared code

- `components/Nav.tsx` — top navigation
- `components/MobileGamepad.tsx` + `MobileGamepad.module.css` — gamepad táctil reutilizable
- `components/games/` — canvas game implementations (`ArkanoidGame`, `AsteroidsGame`, `FroggerGame`, `SnakeGame`, `TetrisGame`)
- `lib/supabase/` — `client.ts` (browser), `server.ts` (RSC/route handlers), `types.ts` (DB types: `GameRow`, `ScoreRow`)
- `lib/useStoredValue.ts` — `localStorage`-backed state via `useSyncExternalStore` (hydration-safe). Use it for per-player preferences such as the skin (`<game>-skin`) and player name (`av_player_name`).
- `public/` — sprite sheets (`spritesheet-breakout.png`, `fruits.png`) and audio (`ball-bounce.mp3`, `break-sound.mp3`)

### Database (Supabase)

- `games` — `id` (text PK, the URL slug), `title`, `short`, `long`, `cat` (`ARCADE` | `PUZZLE` | `SHOOTER`), `cover` (CSS class), `color` (`cyan` | `magenta` | `yellow` | `green`), `created_at` (catalogue order).
- `scores` — `id`, `game_id` (FK → `games.id`), `player_name`, `score`, `user_id`, `created_at`.
- RLS (spec 14): public read on both; insert into `scores` only by signed-in users for their own `user_id`. Clients cannot change `games`.
- SQL lives in `supabase/migrations/`. `20261202_reset_games_scores.sql` recreates both tables, seeds the 5 games and applies RLS (destructive). A new game needs its own `INSERT INTO games` there too.

### Specs

`specs/` holds the spec-driven design history (01–15), plus `specs/game-jam/` for thematic jams. `references/` holds design templates, started-game prototypes, the implemented-games list, skin progress and security notes.

## Conventions

- Server Components by default; add `"use client"` only when needed (game canvases, auth context, interactive forms).
- New routes: folder under `app/` with `page.tsx`.
- Shared UI in `components/`; game logic colocated in `components/games/<Game>.tsx`.
- Supabase: import from `lib/supabase/server` in RSC / route handlers, `lib/supabase/client` in client components.
- New games follow the existing pattern: spec in `specs/`, canvas component in `components/games/`, route under `app/games/<name>/play/`, row in `games` (migration), score writes through `lib/supabase`, entry in `references/implemented-games.md`.
- Play pages: HUD values update through refs (no re-render per frame); state that the modal shows (final score) goes in React state, set in the game-over callback.
