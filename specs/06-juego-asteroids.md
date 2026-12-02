# SPEC 06 — Juego Asteroids jugable en Next.js

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02, SPEC 03
> **Fecha:** 2026-12-01
> **Objetivo:** Integrar el Asteroids de `references/started-games/02-asteroids/` como juego nuevo `asteroids`, jugable en su canvas dentro de la pantalla CRT de `/juegos/asteroids/jugar` y comunicado con el HUD de React mediante callbacks.

## Por qué existe esta spec

Hasta ahora ninguna pantalla de juego tiene lógica: `/juegos/[slug]/jugar` muestra una maqueta de BLOQUE BUSTER para todos los slugs.
Asteroids es el primer juego real de Arcade Vault y fija cómo se adaptan los siguientes juegos de `references/started-games/` (`03-tetris`, `04-arkanoid`). Más adelante, esta spec servirá de base para una skill que migre juegos.

El juego vive en su propio canvas, con sus controles y su HUD, y la pantalla CRT de la plataforma lo contiene.
Como algunos juegos tienen interfaz propia y la plataforma siempre necesita puntuación, vidas y nivel, hay dos HUD: el del juego, en el canvas, y el de la página, en React.
El juego avisa a React con callbacks cada vez que cambia su estado.
La aplicación, no el juego, decide cuándo se pausa y cuándo se termina la partida.

El original (`game.js`, 510 líneas) es un script con variables globales y listeners que se registran al cargar.
En Next.js eso no sirve tal cual: al navegar con SALIR, los listeners y el bucle `requestAnimationFrame` seguirían vivos.

ASTEROIDS es un juego nuevo del catálogo, con slug `asteroids`.
ROCAS, que ya existe como maqueta (slug `rocas`, portada `cover-rocas`), es otro juego y no cambia.

## Alcance

**Dentro:**

- **Catálogo**
  - Slug `asteroids` añadido a `SLUGS_DE_EJEMPLO` en `componentes/slugs.ts`, así que `/juegos/asteroids` y `/juegos/asteroids/jugar` dejan de dar 404.
  - Tarjeta de ASTEROIDS en la galería `/juegos` (`TarjetaJuego` con `slug="asteroids"`, `titulo="ASTEROIDS"`, categoría `SHOOTER`, portada `cover-asteroids`).
  - Portada nueva `cover-asteroids`, CSS puro en el estilo de las demás portadas y distinta de `cover-rocas`.
  - Ficha `/juegos/asteroids` con datos propios: título `ASTEROIDS` (también en `<title>`), portada `cover-asteroids`, etiquetas, descripción y una línea de controles. Las estadísticas (`stat-strip`) y las mejores puntuaciones siguen siendo de relleno, como en el resto de fichas.
- **Carpeta del juego** `juegos/asteroids/`, en la raíz del repo: motor y componente del juego juntos. Cada juego futuro tendrá su propia carpeta `juegos/<slug>/`.
- **Motor** en TypeScript, sin React, portado de `game.js` con la misma jugabilidad:
  - Nave que rota, propulsa con inercia y frena por fricción; espacio toroidal (los bordes envuelven).
  - Asteroides grandes, medianos y pequeños; al romperse, un grande da dos medianos y un mediano dos pequeños.
  - Puntos: grande 20, mediano 50, pequeño 100.
  - 3 vidas; al perder una, espera y reaparece con invencibilidad temporal (parpadeo).
  - Nivel siguiente al vaciar la pantalla, con `3 + nivel` asteroides grandes.
  - Partículas de explosión.
  - Power-up de triple disparo: 15 % de probabilidad al destruir un asteroide, dura 5 s, desaparece a los 12 s si no se recoge.
  - Mismas constantes que `game.js` (velocidades, radios, tiempos), salvo los colores.
  - Ningún efecto al cargar el módulo: ni `document`, ni `window`, ni listeners. Todo empieza al llamar a `crearPartida`.
- **HUD del juego en el canvas**, se mantiene: puntuación, nivel, iconos de vidas y contador del triple disparo, como en el original, con colores neón.
- **Estados de la partida**, dibujados en el canvas:
  - `inicio`: «PULSA ESPACIO PARA EMPEZAR» con los controles.
  - `jugando` y `muerto` (entre perder una vida y reaparecer), como el original.
  - `fin`: «GAME OVER» con la puntuación final y «ESPACIO PARA REINICIAR».
  - Pausa aparte de los estados (`pausado`), posible solo en `jugando` y `muerto`; el canvas muestra «PAUSA».
- **Pausa implementada en el juego y controlada por la aplicación:** el motor expone `pausar()` y `reanudar()` y nunca se pausa solo. El componente de React los llama desde:
  - el botón PAUSA, cuyo texto cambia a REANUDAR en pausa;
  - las teclas `P` y `Esc`;
  - la autopausa: si la pestaña se oculta (`visibilitychange`) con la partida en `jugando` o `muerto`. Al volver, sigue en pausa hasta que el jugador la quite.
- **Fin de partida:** el botón FIN llama a `terminar()`. El motor avisa con `alTerminarPartida` cuando la partida acaba, sea por perder la última vida o por FIN.
- **Controles del juego**, gestionados por el motor: `←` `→` rotar, `↑` propulsar, `Espacio` disparar / empezar / reiniciar.
  - Mientras el juego está montado, esas teclas y `P` / `Esc` llaman a `preventDefault()` para que la página no haga scroll.
- **Comunicación canvas → React con callbacks:**
  - `alCambiarMarcador(marcador)`: el motor lo llama solo cuando cambia algún campo (estado, pausa, puntuación, vidas o nivel), nunca en cada frame.
  - `alTerminarPartida(resultado)`: una vez por partida, con la puntuación y el nivel finales.
- **Componente de cliente `juegos/asteroids/JuegoAsteroids.tsx`** (`"use client"`), específico de este juego:
  - Pinta la barra `.player-hud` y el `.crt` con el `<canvas>` dentro de `.crt-screen`.
  - Arranca el motor en `useEffect` y lo destruye al desmontar: cancela `requestAnimationFrame` y quita los listeners de `window` y `document`.
  - HUD de React con los datos que llegan por los callbacks: Jugador `INVITADO`, Puntuación, Vidas (un `♥` por vida) y Nivel (dos dígitos).
  - Botones PAUSA y FIN deshabilitados fuera de `jugando` y `muerto`.
  - Enlace SALIR a `/juegos/asteroids`.
  - Tras pulsar un botón con el ratón, el botón pierde el foco, para que `Espacio` no lo vuelva a pulsar.
  - Pie del CRT: `ASTEROIDS · CRT-83 · 60 HZ`.
- **Página de juego aislada por slug:** `/juegos/[slug]/jugar` renderiza `JuegoAsteroids` solo si el slug es `asteroids`, con el título «Jugando ASTEROIDS». El resto de slugs sigue con la maqueta actual, sin cambios.
- **Estilo neón:** mismas formas vectoriales que el original, con los colores de Arcade Vault (cian, magenta, amarillo) y brillo (`shadowBlur`).
- **Canvas:** resolución lógica fija de 800×600, escalado con CSS al ancho de `.crt-screen` (que ya es 4:3) y multiplicado por `devicePixelRatio` para que las líneas se vean nítidas.
- **Móvil:** a 375 px el canvas cabe sin scroll horizontal. En dispositivos sin teclado (`@media (hover: none) and (pointer: coarse)`) se ve bajo el CRT el aviso «ASTEROIDS SE JUEGA CON TECLADO».
- **CSS:** bloque `ASTEROIDS (SPEC 06)` al final de `app/globals.css` con `cover-asteroids`, el ajuste del canvas y el aviso de teclado.
- **Documentación:** en `CLAUDE.md`, Asteroids como primer juego real, la carpeta `juegos/<slug>/` y el patrón motor + componente + callbacks.

**Fuera de alcance (para futuras specs):**

- Guardar puntuaciones (Supabase, `localStorage` o cualquier otro sitio), mejores puntuaciones y Salón de la Fama con datos reales.
- Insertar el juego en la base de datos o mover el catálogo a Supabase.
- Modal de fin de partida en React: el GAME OVER lo dibuja el canvas.
- Componente genérico `JuegoCanvas` que reciba la lógica del juego: se extrae cuando llegue el segundo juego de canvas.
- Skills para migrar juegos de `references/started-games/` o para crear juegos nuevos.
- Controles táctiles.
- Sonido.
- Tarjeta de ASTEROIDS en la home y en `/salon-de-la-fama`.
- Cambios en ROCAS (slug, tarjeta, portada o ficha).
- Estadísticas reales en la ficha.
- Filtros y búsqueda funcionales en la galería.
- Tetris y Arkanoid.
- Mejoras de jugabilidad sobre el original (ovnis, hiperespacio, dificultad nueva).
- Tests automáticos: el proyecto aún no tiene test runner.

## Modelo de datos

No hay persistencia ni datos de servidor: todo vive en memoria mientras la página está abierta.
El catálogo sigue escrito a mano en las páginas, como en las specs anteriores.

```ts
// juegos/asteroids/tipos.ts
export type EstadoAsteroids = "inicio" | "jugando" | "muerto" | "fin";

// Lo que el motor comunica a React.
export interface MarcadorAsteroids {
  estado: EstadoAsteroids;
  pausado: boolean;
  puntuacion: number;
  vidas: number;
  nivel: number;
}

export interface ResultadoPartida {
  puntuacion: number;
  nivel: number;
}

export interface OpcionesPartida {
  alCambiarMarcador: (marcador: MarcadorAsteroids) => void; // solo cuando cambia un campo
  alTerminarPartida: (resultado: ResultadoPartida) => void; // una vez por partida
}

export interface PartidaAsteroids {
  pausar(): void;    // solo hace algo en "jugando" o "muerto"
  reanudar(): void;  // solo hace algo si está pausada
  terminar(): void;  // pasa a "fin" desde "jugando" o "muerto" y llama a alTerminarPartida
  destruir(): void;  // cancela el bucle y quita todos los listeners
}
```

```ts
// juegos/asteroids/motor.ts
export function crearPartida(canvas: HTMLCanvasElement, opciones: OpcionesPartida): PartidaAsteroids;
```

Archivos nuevos en `juegos/asteroids/`:

- `tipos.ts`: tipos de arriba.
- `constantes.ts`: `ANCHO = 800`, `ALTO = 600`, radios, velocidades y puntos por tamaño, constantes del power-up y colores neón.
- `entidades.ts`: clases `Bala`, `Asteroide`, `Nave`, `Particula` y `PowerUp`, con `actualizar(dt)`, `dibujar(ctx)` y `muerto`. Reciben el `CanvasRenderingContext2D` como argumento, sin globals.
- `motor.ts`: estado de la partida, teclado del juego, colisiones, niveles, HUD del canvas, bucle con `dt` limitado a 50 ms, pantallas de inicio, pausa y fin, callbacks y `crearPartida`.
- `JuegoAsteroids.tsx`: componente de cliente con HUD de React, CRT, canvas y control de pausa y fin.

Archivos modificados:

- `componentes/slugs.ts`: `"asteroids"` en `SLUGS_DE_EJEMPLO`.
- `app/juegos/page.tsx`: tarjeta de ASTEROIDS.
- `app/juegos/[slug]/page.tsx`: datos de ASTEROIDS cuando el slug es `asteroids`.
- `app/juegos/[slug]/jugar/page.tsx`: `JuegoAsteroids` cuando el slug es `asteroids`.
- `app/globals.css`: bloque `ASTEROIDS (SPEC 06)`.
- `CLAUDE.md`.

Convenciones: origen de coordenadas arriba a la izquierda, velocidades en píxeles por segundo, ángulos en radianes, `dt` en segundos.

## Plan de implementación

1. **Slug, tarjeta y portada.**
   Añadir `asteroids` a `componentes/slugs.ts`, la tarjeta en `app/juegos/page.tsx` y `cover-asteroids` en el bloque `ASTEROIDS (SPEC 06)` de `app/globals.css`.
   Comprobación: la galería muestra la tarjeta con su portada; `/juegos/asteroids` y `/juegos/asteroids/jugar` responden 200 (todavía con la maqueta); `/juegos/rocas` no cambia.

2. **Ficha de ASTEROIDS.**
   En `app/juegos/[slug]/page.tsx`, título, `<title>`, portada, etiquetas, descripción y línea de controles propios cuando el slug es `asteroids`.
   Comprobación: `/juegos/asteroids` muestra ASTEROIDS; `/juegos/bloque-buster` sigue igual.

3. **Tipos, constantes y entidades.**
   Crear `tipos.ts`, `constantes.ts` y `entidades.ts` en `juegos/asteroids/`, portados de `game.js` con colores neón.
   Nada los importa todavía.
   Comprobación: `npm run lint` y `npx next typegen && npx tsc --noEmit` pasan.

4. **Motor.**
   Crear `motor.ts` con `crearPartida`: teclado del juego, colisiones, niveles, vidas, power-up, HUD del canvas, estados `inicio` / `jugando` / `muerto` / `fin`, pausa, bucle, callbacks y `destruir()`.
   Comprobación: lint y tipos pasan; `motor.ts` no usa `window` ni `document` fuera de `crearPartida`.

5. **Componente y página de juego.**
   Crear `JuegoAsteroids.tsx` con HUD de React, CRT y canvas escalado con `devicePixelRatio`, y usarlo en `/juegos/asteroids/jugar`.
   Comprobación: se juega una partida completa con teclado; los dos HUD muestran la misma puntuación, vidas y nivel; las flechas y el espacio no hacen scroll; SALIR vuelve a la ficha y la consola no muestra errores.

6. **Pausa y fin desde la aplicación.**
   Botones PAUSA y FIN, teclas `P` y `Esc`, autopausa con `visibilitychange` y pérdida de foco de los botones tras el clic.
   Comprobación: los criterios de pausa y fin de abajo se cumplen.

7. **Móvil.**
   Ajuste del canvas a 375 px y aviso «ASTEROIDS SE JUEGA CON TECLADO» en dispositivos táctiles, en el bloque CSS de la spec.
   Comprobación: a 375 px la página de juego no tiene scroll horizontal y el aviso se ve con emulación de móvil.

8. **Documentación.**
   En `CLAUDE.md`: ASTEROIDS es el primer juego real; cada juego vive en `juegos/<slug>/` con un motor sin React ni efectos al cargar y un componente de cliente que lo monta y lo desmonta; el juego avisa a React con `alCambiarMarcador` y `alTerminarPartida`; la aplicación controla la pausa y el fin; las puntuaciones no se guardan todavía.
   Comprobación: `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` pasan.

## Criterios de aceptación

- [ ] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores. *(Pendiente: build sin ejecutar en local (el sandbox bloquea Google Fonts); lo comprueba el `ci` del PR #8.)*
- [ ] El check `ci` del pull request pasa. *(Pendiente: depende del `ci` del PR #8.)*
- [x] `/juegos` muestra la tarjeta ASTEROIDS, categoría SHOOTER, con la portada `cover-asteroids`, y la tarjeta enlaza a `/juegos/asteroids`.
- [x] La tarjeta, la ficha y la página de juego de ROCAS son iguales que al final de la SPEC 05.
- [x] `/juegos/asteroids` muestra el título ASTEROIDS, la portada `cover-asteroids`, su descripción y la línea de controles, y la pestaña del navegador dice ASTEROIDS.
- [x] `/juegos/asteroids/jugar` responde 200 y la pestaña dice «Jugando ASTEROIDS».
- [x] `/juegos/bloque-buster/jugar` sigue mostrando la maqueta de BLOQUE BUSTER.
- [x] El juego se dibuja dentro de `.crt-screen` de la pantalla CRT.
- [x] Al entrar en `/juegos/asteroids/jugar`, el canvas muestra «PULSA ESPACIO PARA EMPEZAR» y no se mueve nada hasta pulsar `Espacio`.
- [x] `←` y `→` rotan la nave, `↑` la propulsa y `Espacio` dispara.
- [x] Mientras la página de juego está abierta, las flechas y `Espacio` no hacen scroll.
- [x] La nave y las balas que salen por un borde aparecen por el opuesto.
- [x] Destruir un asteroide grande suma 20 puntos, uno mediano 50 y uno pequeño 100, y tanto el HUD del canvas como el de la página muestran la nueva puntuación.
- [x] Un asteroide grande se parte en dos medianos y uno mediano en dos pequeños; los pequeños desaparecen.
- [x] La partida empieza con 3 vidas en los dos HUD; chocar con un asteroide quita una en ambos y la nave reaparece parpadeando.
- [x] Al vaciar la pantalla de asteroides, el nivel sube a 2 en los dos HUD (`02` en el de la página) y aparecen 5 asteroides grandes.
- [ ] Recoger el power-up hace que la nave dispare tres balas y el HUD del canvas muestra su contador; a los 5 s vuelve a una bala. *(Pendiente: el power-up aparece, pero no se probó recogerlo.)*
- [ ] Al perder la última vida, el canvas muestra «GAME OVER» con la puntuación final, `alTerminarPartida` se llama una sola vez y PAUSA y FIN se deshabilitan. *(Pendiente: GAME OVER y botones comprobados; la llamada única está garantizada en el código, sin observarla.)*
- [x] En GAME OVER, `Espacio` empieza una partida nueva con 0 puntos, 3 vidas y nivel 1 en los dos HUD.
- [x] PAUSA congela la partida, el canvas muestra «PAUSA» y el botón cambia a REANUDAR; pulsarlo de nuevo la reanuda.
- [x] `P` y `Esc` pausan y reanudan igual que el botón.
- [x] Después de pulsar PAUSA con el ratón, `Espacio` dispara y no vuelve a pulsar el botón.
- [x] FIN durante una partida muestra «GAME OVER» con la puntuación del momento y llama a `alTerminarPartida`.
- [x] PAUSA y FIN están deshabilitados en la pantalla de inicio y en GAME OVER.
- [x] Cambiar de pestaña durante una partida la deja en pausa al volver.
- [x] El motor no escucha `P`, `Esc` ni `visibilitychange`: la pausa solo llega por `pausar()` y `reanudar()`.
- [x] Tras pulsar SALIR y volver a la galería, la consola no muestra errores y las flechas y `Espacio` vuelven a hacer scroll.
- [x] Ningún módulo de `juegos/asteroids/` usa `window` o `document`, ni registra listeners, al cargarse.
- [ ] A 375 px, `/juegos/asteroids/jugar` no tiene scroll horizontal (`document.documentElement.scrollWidth` es 375) y el canvas ocupa el ancho de `.crt-screen`. *(Pendiente: `scrollWidth` es 402 por el botón ☰ de la barra de navegación, en todas las páginas desde antes de esta spec; el canvas sí ocupa `.crt-screen`. Va a su propia spec.)*
- [x] Con emulación de móvil se ve el aviso «ASTEROIDS SE JUEGA CON TECLADO»; en escritorio no.
- [x] Nada se guarda: `localStorage` y las cookies no cambian al jugar.
- [x] `CLAUDE.md` describe ASTEROIDS, la carpeta `juegos/<slug>/` y el patrón motor + componente + callbacks.

## Decisiones

- **Sí:** ASTEROIDS como juego nuevo con slug `asteroids`. ROCAS es otro juego y sigue como maqueta.
- **No:** reutilizar o renombrar `rocas`. No se sobrescribe el juego existente.
- **Sí:** slug en inglés (`asteroids`), aunque las rutas sean en español. Es el nombre del juego.
- **Sí:** dos HUD. El juego mantiene su HUD en el canvas porque cada juego puede tener interfaz propia, y la página siempre muestra puntuación, vidas y nivel.
- **No:** quitar el HUD del canvas para dejar solo el de React.
- **Sí:** callbacks del canvas a React (`alCambiarMarcador`, `alTerminarPartida`) como interfaz de comunicación. Es el contrato que repetirán los siguientes juegos.
- **Sí:** el motor avisa solo cuando cambia el marcador. Un `setState` por frame re-renderizaría 60 veces por segundo.
- **Sí:** la pausa la implementa el juego y la controla la aplicación. El botón PAUSA, `P`, `Esc` y la autopausa viven en el componente y llaman a `pausar()` / `reanudar()`.
- **Sí:** el fin de partida lo notifica el juego con `alTerminarPartida`, también cuando lo provoca FIN. La futura spec de puntuaciones se colgará de ese callback.
- **No:** modal de fin de partida en React. El GAME OVER lo dibuja el canvas; un modal llegará con las puntuaciones, si hace falta.
- **Sí:** componente específico `JuegoAsteroids`. Es lo más simple con un solo juego.
- **No:** componente genérico `JuegoCanvas` todavía. Se extrae cuando llegue el segundo juego de canvas, con dos casos reales delante.
- **Sí:** carpeta `juegos/asteroids/` en la raíz, con motor y componente juntos. Cada juego queda aislado en `juegos/<slug>/`, con nombres en español como `componentes/`.
- **No:** `lib/juegos/` ni `games/`. `lib/` es para servicios como Supabase; `games/` rompería la convención de nombres en español.
- **Sí:** la página de juego elige el componente según el slug. Cada juego queda aislado y los demás slugs no cambian.
- **No:** guardar el juego en la base de datos. El catálogo sigue escrito a mano; no depende de la SPEC 05.
- **No:** `game.js` en `public/` cargado con `<Script>`. Globals, listeners que sobreviven a la navegación y sin tipos.
- **Sí:** pantalla de inicio. La partida no empieza antes de que el jugador esté listo.
- **Sí:** paleta neón con las mismas formas. Encaja con el tema sin cambiar la jugabilidad.
- **Sí:** mismas constantes de jugabilidad que `game.js`. Es una adaptación, no un rediseño.
- **Sí:** power-up de triple disparo. Está en el original; su contador solo se ve en el HUD del canvas.
- **Sí:** `preventDefault()` en las teclas del juego solo mientras está montado. Sin él, flechas y espacio hacen scroll; fuera de la página de juego el teclado se comporta normal.
- **Sí:** quitar el foco de los botones tras el clic. Si no, `Espacio` activa el botón enfocado.
- **Sí:** resolución lógica 800×600 escalada con CSS y `devicePixelRatio`. `.crt-screen` ya es 4:3 y las líneas se ven nítidas en pantallas retina.
- **No:** controles táctiles. Van en su propia spec; aquí solo el aviso de teclado.
- **No:** guardar puntuaciones. Irán con Supabase, tabla y RLS, en su propia spec.
- **No:** sonido. El original no lo tiene.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El bucle o los listeners siguen vivos tras salir de la página y fallan al no encontrar el canvas. | `destruir()` cancela `requestAnimationFrame` y quita todos los listeners; el `useEffect` lo llama al desmontar; criterio de SALIR. |
| En desarrollo, React Strict Mode monta el efecto dos veces y arranca dos bucles. | El limpiado del efecto llama a `destruir()`, así que solo queda un bucle; se comprueba en `npm run dev`. |
| Los dos HUD muestran valores distintos. | El HUD de React solo pinta lo que llega por `alCambiarMarcador`, que el motor emite con sus propios valores; criterios con los dos HUD. |
| `alTerminarPartida` se llama dos veces (última vida y FIN a la vez). | `terminar()` y la muerte final solo actúan desde `jugando` o `muerto`; criterio de una sola llamada. |
| `Espacio` activa el botón enfocado en vez de disparar. | Los botones pierden el foco tras el clic; criterio específico. |
| Las teclas del juego dejan de hacer scroll en otras páginas. | `preventDefault()` está en listeners que se quitan al desmontar; criterio de SALIR. |
| Con Cache Components, el componente de cliente rompe el prerender de la página de juego. | El motor solo corre en `useEffect`, nunca en el render; `npm run build` lo comprueba. |
| `Math.random()` en el render da errores de hidratación. | El motor solo crea asteroides dentro de `crearPartida`, en el navegador. |
| En móvil el juego no se puede jugar. | Aviso de teclado; los controles táctiles van en otra spec. |

## Lo que **no** entra en esta spec

- Guardar puntuaciones y Salón de la Fama real.
- Juego o catálogo en la base de datos.
- Modal de fin de partida en React.
- Componente genérico `JuegoCanvas`.
- Skills para migrar o crear juegos.
- Controles táctiles.
- Sonido.
- ASTEROIDS en la home y en el Salón de la Fama.
- Cambios en ROCAS.
- Estadísticas reales en la ficha.
- Filtros y búsqueda de la galería.
- Tetris y Arkanoid.
- Cambios de jugabilidad sobre el original.
- Tests automáticos.

Cada uno, si llega, va en su propia spec.
