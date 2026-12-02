# Juegos implementados

Listado de todos los juegos de Arcade Vault. Al añadir un juego nuevo, añade su fila en las dos tablas y su `INSERT INTO games` en `supabase/migrations/`.

| ID          | Título    | Categoría | Color  | Descripción breve                                       |
| ----------- | --------- | --------- | ------ | ------------------------------------------------------- |
| `asteroids` | ASTEROIDS | SHOOTER   | yellow | Pulveriza rocas en gravedad cero.                       |
| `tetris`    | TETRIS    | PUZZLE    | cyan   | Apila tetrominos antes de que el techo te aplaste.      |
| `arkanoid`  | ARKANOID  | ARCADE    | cyan   | Rompe todos los bloques antes de perder tus 3 vidas.    |
| `snake`     | SNAKE     | ARCADE    | green  | Come frutas, crece y no te muerdas la cola.             |
| `frogger`   | FROGGER   | ARCADE    | green  | Cruza la carretera y el río sin convertirte en papilla. |

## Dónde vive cada juego

| ID          | Ruta de juego           | Componente canvas                    | Spec                                                                           | Portada         | Skins                      | Táctil |
| ----------- | ----------------------- | ------------------------------------ | ------------------------------------------------------------------------------ | --------------- | -------------------------- | ------ |
| `asteroids` | `/games/asteroids/play` | `components/games/AsteroidsGame.tsx` | `specs/05-asteroids-game.md`                                                   | `cover-rocas`   | classic, retro, neon       | Sí     |
| `tetris`    | `/games/tetris/play`    | `components/games/TetrisGame.tsx`    | `specs/07-tetris-game.md`                                                      | `cover-tetro`   | retro, neon, pastel, pixel | Sí     |
| `arkanoid`  | `/games/arkanoid/play`  | `components/games/ArkanoidGame.tsx`  | `specs/08-arkanoid-game.md`                                                    | `cover-bricks`  | classic, retro, neon       | Sí     |
| `snake`     | `/games/snake/play`     | `components/games/SnakeGame.tsx`     | `specs/09-snake-game.md`                                                       | `cover-snake`   | classic, retro, neon       | Sí     |
| `frogger`   | `/games/frogger/play`   | `components/games/FroggerGame.tsx`   | `specs/game-jam/frogger/01-frogger-core.md`, `specs/12-frogger-performance.md` | `cover-frogger` | classic, retro, neon       | Sí     |

Todos tienen ficha y top 10 en `/games/<id>` y leaderboard en `/hall-of-fame`. El estado detallado de los skins está en `references/game-with-themes.md`.

## Con spec pero sin implementar

| ID               | Spec                                          |
| ---------------- | --------------------------------------------- |
| `space-invaders` | `specs/game-jam/space-invaders/` (core y SFX) |

## Antiguos placeholders

Juegos de la maqueta original que nunca se implementaron. Sus URLs `/juegos/<id>` redirigen (ver `next.config.ts`):

| Placeholder     | Redirige a  |
| --------------- | ----------- |
| `bloque-buster` | `arkanoid`  |
| `caida`         | `tetris`    |
| `serpentina`    | `snake`     |
| `rocas`         | `asteroids` |
| `ranaria`       | `frogger`   |
| `gloton`        | `/games`    |
| `invasores`     | `/games`    |
| `duelo-pixel`   | `/games`    |
