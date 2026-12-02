# game-planner — memoria

Índice de lo aprendido. Conciso; si un tema crece, muévelo a su propio fichero y enlázalo aquí.

## Estado conocido (2026-12-02)

- Catálogo: asteroids, tetris, arkanoid, snake, frogger. Detalle en `references/implemented-games.md`.
- `space-invaders` tiene spec (game-jam, core + SFX) pero no está implementado.
- 2026-12-02: el `main` del repo se sustituyó por el proyecto del curso; la versión anterior (rutas `/juegos`) está en la rama `backup/main-anterior`. No planificar sobre esa versión.

## Restricciones comprobadas

- `games.cat` solo admite ARCADE, PUZZLE, SHOOTER; `games.color` solo cyan, magenta, yellow, green (CHECK en `supabase/migrations/20261202_reset_games_scores.sql` y `GameRow`). Frogger se diseñó con `lime` y hubo que pasarlo a `green`.
- Muchas sugerencias antiguas del registro (2026-05-20) usan categorías (MAZE, SPORTS, RACING…) y colores (lime, purple, orange…) que hoy no existen: tratarlas como "requiere ampliar esquema".

## Preferencias del usuario

- (Sin datos todavía. Anota aquí lo que el usuario acepte o descarte y por qué.)

## Lecciones de implementación

- Frogger: ~1.350 líneas y un spec de performance aparte (spec 12); el juego más caro hasta ahora.
- Snake: ~550 líneas; referencia de juego barato.
