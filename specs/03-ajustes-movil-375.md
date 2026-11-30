# SPEC 03 — Ajustes de móvil a 375 px

> **Estado:** Borrador
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-11-27
> **Objetivo:** Eliminar el scroll horizontal y los textos superpuestos de todas las pantallas a 375 px con CSS, sin cambiar el diseño de escritorio.

## Por qué existe esta spec

La SPEC 01 dio por cumplido «a 375 px no hay scroll horizontal», pero la comprobación comparaba con `innerWidth`, que crece con el desborde.
En realidad todas las páginas miden 402 px a 375 px de ancho.
La SPEC 02 lo detectó y cerró ese criterio con una excepción, dejando el arreglo para esta spec.
Las causas vienen del CSS de la plantilla, que también desborda.

Medido con los arreglos de esta spec simulados, a 375 px solo queda un desborde más: la tabla del Salón de la Fama.

## Alcance

**Dentro:**

- **Barra de navegación:** por debajo de 520 px se oculta el botón «Iniciar Sesión» de la barra. Sigue disponible en el menú ≡.
- **Textos bajo la CRT del reproductor:** por debajo de 720 px, «SEÑAL OK», el nombre del juego y «CARGA · 1MB» pueden saltar de línea, centrados y con separación, sin pisarse.
- **Tabla del Salón de la Fama:** por debajo de 520 px se oculta la columna «FECHA»; quedan RANGO, JUGADOR y PUNTUACIÓN. Las fechas del podio siguen visibles.
- Todos los arreglos van en un bloque nuevo al final de `app/globals.css`: `/* ===== ajustes móvil (SPEC 03) ===== */`.
- Documentar en `CLAUDE.md` el bloque de ajustes y la limitación de la letra «Ó» en Press Start 2P.

**Fuera de alcance (para futuras specs):**

- Desbordes a 320 px, medidos con los arreglos de esta spec aplicados:
  - `/`: tarjetas de «Actividad en vivo» (`.ac-head`), 55 px.
  - `/juegos/[slug]`: portada del detalle (`.detail-cover`), 37 px.
  - `/juegos/[slug]/jugar`: botones del HUD (`.hud-actions`), 16 px.
  - `/salon-de-la-fama`: tabla, 70 px.
- Corregir la letra «Ó» de Press Start 2P, que se dibuja igual que «ó». Á, É, Í, Ú, Ü y Ñ se dibujan bien. Arreglarla exige una fuente local con `unicode-range` o cambiar de fuente.
- Cualquier cambio de diseño en escritorio.
- Modificar los bloques portados de `globals.css` o las SPEC 01 y 02 ya implementadas.

## Modelo de datos

Esta feature no introduce estructuras de datos.
Solo añade reglas CSS dentro de `@media` y una nota en `CLAUDE.md`.

## Plan de implementación

1. **Barra de navegación.**
   Crear al final de `app/globals.css` el bloque `/* ===== ajustes móvil (SPEC 03) ===== */` con una regla que, por debajo de 520 px, oculta `.av-nav .auth-btn`.
   Comprobación: a 375 px el botón ≡ queda dentro de la pantalla y «Iniciar Sesión» aparece en el menú ≡; a 600 px el botón «Iniciar Sesión» sigue en la barra.

2. **Textos bajo la CRT.**
   Añadir al bloque una regla que, por debajo de 720 px, aplica a `.crt-bottom` salto de línea (`flex-wrap: wrap`), centrado y separación entre elementos.
   Comprobación: a 375 px los tres textos de `/juegos/bloque-buster/jugar` no se solapan.

3. **Tabla del Salón de la Fama.**
   Añadir al bloque una regla que, por debajo de 520 px, deja la rejilla de `.hall-table .th` y `.hall-table .tr` en 3 columnas y oculta la cuarta celda de la cabecera y `.dt`.
   Comprobación: a 375 px `/salon-de-la-fama` no tiene scroll horizontal y la tabla muestra 3 columnas; a 600 px muestra 4.

4. **Documentación.**
   En `CLAUDE.md`, sección «Visual style»: los arreglos de móvil van en el bloque `ajustes móvil` al final de `globals.css`, los bloques portados no se editan, y Press Start 2P dibuja «Ó» como «ó».
   Comprobación: `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` pasan.

## Criterios de aceptación

- [ ] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] El check `ci` del pull request pasa.
- [ ] A 375 px, en `/`, `/juegos`, `/juegos/bloque-buster`, `/juegos/bloque-buster/jugar`, `/salon-de-la-fama`, `/acceso` y `/juegos/xyz`, `document.documentElement.scrollWidth` es igual a `clientWidth`.
- [ ] A 375 px, el borde derecho del botón ≡ queda dentro de `clientWidth`.
- [ ] A 375 px, el menú ≡ contiene «Iniciar Sesión» y lleva a `/acceso`.
- [ ] A 600 px, el botón «Iniciar Sesión» de la barra es visible.
- [ ] A 375 px, las cajas de los tres textos de `.crt-bottom` no se solapan entre sí.
- [ ] A 375 px, la tabla del Salón muestra 3 columnas y ninguna celda de fecha visible; a 600 px muestra las 4.
- [ ] A 1440 px, la home sigue midiendo 3781 px de alto y la barra muestra «Iniciar Sesión», igual que antes de esta spec.
- [ ] En `app/globals.css`, todo lo que hay antes del bloque `ajustes móvil (SPEC 03)` es idéntico a como estaba al empezar la spec.
- [ ] Ninguna pantalla muestra errores en la consola del navegador.

## Decisiones

- **Sí:** garantizar 375 px y dejar 320 px para otra spec. 320 px suma 4 arreglos en 4 pantallas; separarlos mantiene esta spec pequeña y verificable.
- **Sí:** ocultar «Iniciar Sesión» de la barra por debajo de 520 px. Ya está en el menú ≡ y deja la barra con logo y ≡.
- **No:** compactar la barra manteniendo los tres elementos. Más frágil en anchos pequeños.
- **Sí:** permitir salto de línea en los textos de la CRT. Conserva los tres textos.
- **No:** ocultar el texto del medio ni apilar los tres. Pierde información o alarga la pantalla sin necesidad.
- **Sí:** ocultar la columna FECHA de la tabla del Salón en móvil. El podio ya muestra fechas y evita volver a desbordar.
- **No:** compactar las 4 columnas. La cabecera en letra pixel no cabe sin reducirla mucho.
- **Sí:** dejar documentada la letra «Ó» en lugar de arreglarla. Es un fallo de la fuente; `next/font` no permite excluir un glifo.
- **Sí:** un bloque CSS nuevo al final de `globals.css`. Los bloques portados siguen idénticos a la plantilla y se pueden comparar con `diff`.
- **Sí:** no tocar las SPEC 01 y 02. Esta spec explica en «Por qué existe» qué corrige de ellas.
- **Sí:** medir el scroll con `scrollWidth` frente a `clientWidth`, no frente a `innerWidth`. Es el error que dejó pasar el desborde en la SPEC 01.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Un arreglo de móvil cambia el escritorio. | Todas las reglas van dentro de `@media (max-width: …)`; criterio de 1440 px con la altura de la home y la barra. |
| La pestaña del navegador integrado está en segundo plano y no pinta fotogramas, y las medidas salen mal. | Medir en una pestaña al frente o en un `iframe` de ancho fijo, como en la fase de preguntas. |
| Ocultar `.dt` deja la cabecera con 4 celdas y el cuerpo con 3. | La regla oculta también la cuarta celda de `.th`. |

## Lo que **no** entra en esta spec

- Desbordes a 320 px.
- Corregir la letra «Ó».
- Cambios de escritorio.
- Editar los bloques portados del CSS o las specs anteriores.

Cada uno, si llega, va en su propia spec.
