# SPEC 04 — Página «Acerca de» con formulario de contacto por Resend

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-11-30
> **Objetivo:** Crear `/acerca-de` a partir de `references/templates/home-about/about.jsx`, con un formulario de contacto que envía el mensaje por correo con Resend.

## Por qué existe esta spec

La SPEC 02 dejó fuera la página «Acerca de» y su enlace en la barra, y comprobaba que `/acerca-de` devolvía 404.
Esta spec la construye y es la primera que añade lógica de servidor real: el formulario de contacto envía un correo.
El criterio de la SPEC 02 sobre `/acerca-de` → 404 deja de aplicar.

## Alcance

**Dentro:**

- Página `/acerca-de`, portada de `about.jsx`:
  1. Hero: «▸ ACERCA DE», «ACERCA DE ARCADE VAULT», la misión y 3 tarjetas destacadas con iconos pixelados (corazón, navegador, planta).
  2. Franja divisoria pixelada animada.
  3. Sección «CONTÁCTANOS»: texto de introducción, 3 avisos con LED y el formulario (nombre, correo electrónico, mensaje).
- Las secciones con `reveal` aparecen al hacer scroll con `componentes/Revelar.tsx`, como en la home.
- Enlace «Acerca de» en la barra, después de «Salón de la Fama», en escritorio y menú móvil; activo solo en `/acerca-de`.
- Bloque `ABOUT PAGE` de `references/templates/home-about/styles.css` añadido al final de `app/globals.css`, copiado tal cual.
- Envío del formulario con una Server Action y `useActionState`:
  - Validación en el navegador: campos obligatorios y `type="email"`; si falta algo, el formulario vibra (`shake`) como en la plantilla.
  - Validación en el servidor: nombre de 1 a 60 caracteres, correo válido de hasta 254, mensaje de 10 a 2000.
  - Campo trampa oculto (honeypot): si llega relleno, se responde éxito sin enviar correo.
  - Envío con Resend: `from` `Arcade Vault <onboarding@resend.dev>`, `to` el valor de `CONTACTO_DESTINO`, `replyTo` el correo del visitante, texto plano.
- Estados de la interfaz:
  - Enviando: el botón muestra «ENVIANDO…» y queda desactivado.
  - Éxito: la terminal verde de la plantilla con «GRACIAS, <NOMBRE>.» y «ENVIAR OTRO MENSAJE».
  - Error: la misma terminal en rojo con «[ERROR]» y un mensaje claro; el formulario conserva lo escrito y permite reintentar.
- Variables de entorno `RESEND_API_KEY` y `CONTACTO_DESTINO` en `.env.local` (ya creado, fuera de git). Las rellena el usuario.
- Plantilla `.env.template` en git, con las dos variables vacías y comentadas, y la excepción `!.env.template` en `.gitignore`. Ya creadas antes de implementar; entran en el paso 5.
- Dependencia `resend` en `package.json`.

**Fuera de alcance (para futuras specs):**

- Dominio propio verificado en Resend y remitente propio.
- Correo con HTML o plantillas React Email.
- Límite de envíos por IP, captcha u otras protecciones más allá del campo trampa.
- Guardar los mensajes en una base de datos.
- Correo de confirmación al visitante.
- Configurar las variables en un entorno de despliegue.
- Los ajustes de móvil de la SPEC 03.

## Modelo de datos

No hay persistencia. La única estructura nueva es el estado que devuelve la Server Action a `useActionState`:

```ts
// app/acerca-de/acciones.ts
type EstadoContacto =
  | { estado: "inicial" }
  | { estado: "enviado"; nombre: string }
  | { estado: "error"; mensaje: string; valores: { nombre: string; correo: string; mensaje: string } };
```

Campos del formulario (`name` de cada input): `nombre`, `correo`, `mensaje` y el campo trampa `web`.

Correo que se envía:

- Asunto: `Arcade Vault · Contacto de <nombre>`.
- Cuerpo en texto plano: nombre, correo y mensaje, uno por línea.

Variables de entorno (solo servidor, nunca con prefijo `NEXT_PUBLIC_`):

- `RESEND_API_KEY`: clave de la API de Resend.
- `CONTACTO_DESTINO`: dirección que recibe los mensajes; sin dominio verificado debe ser la de la cuenta de Resend.

Archivos nuevos:

- `app/acerca-de/page.tsx`: página (servidor).
- `app/acerca-de/acciones.ts`: Server Action `enviarContacto(estadoPrevio, formData)`.
- `componentes/FormularioContacto.tsx`: formulario (cliente) con `useActionState`, vibración y terminales de éxito y error.
- `componentes/IconoDestacado.tsx`: los 3 iconos pixelados (`HEART`, `BROWSER`, `PLANT`).

## Plan de implementación

1. **Estilos del About.**
   Añadir al final de `app/globals.css` el bloque `ABOUT PAGE` de `references/templates/home-about/styles.css`, localizado por su comentario de cabecera y copiado tal cual.
   Comprobación: `npm run build` pasa y las pantallas actuales no cambian.

2. **Página `/acerca-de` estática y enlace en la barra.**
   Crear `componentes/IconoDestacado.tsx` y `app/acerca-de/page.tsx` con el hero, la franja divisoria, la introducción de contacto y el formulario solo visual (sin enviar), más `<Revelar />`.
   Añadir «Acerca de» a `componentes/BarraNavegacion.tsx`.
   Comprobación: `/acerca-de` responde 200, coincide con la plantilla a 1440 px y la barra marca «Acerca de» como activo.

3. **Formulario con Server Action, sin correo todavía.**
   Crear `app/acerca-de/acciones.ts` con `enviarContacto`: valida en el servidor, gestiona el campo trampa y devuelve `EstadoContacto`, todavía sin llamar a Resend.
   Crear `componentes/FormularioContacto.tsx` con `useActionState`: vibración si faltan campos, botón «ENVIANDO…» y terminales de éxito y error.
   Comprobación: un envío válido muestra la terminal de éxito con el nombre; un mensaje de 5 caracteres muestra la terminal de error y conserva lo escrito.

4. **Envío real con Resend.**
   Instalar `resend`. En `enviarContacto`, crear el cliente de Resend dentro de la acción (no al cargar el módulo) y enviar el correo.
   Si falta `RESEND_API_KEY` o `CONTACTO_DESTINO`, o Resend devuelve error, la acción devuelve `estado: "error"` y registra el detalle en el servidor sin mostrar la clave.
   Comprobación: con las variables vacías, el formulario muestra la terminal de error; con las variables rellenas, el correo llega a `CONTACTO_DESTINO`.

5. **Documentación.**
   Añadir al repositorio `.env.template` y el cambio de `.gitignore` (`!.env.template`).
   En `CLAUDE.md`: la página `/acerca-de`, la Server Action, que las variables se copian de `.env.template` a `.env.local`, y que sin dominio verificado `CONTACTO_DESTINO` debe ser el correo de la cuenta de Resend.
   Comprobación: `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` pasan con `.env.local` vacío.

## Criterios de aceptación

- [x] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores, también sin variables de entorno.
- [x] El check `ci` del pull request pasa.
- [x] `/acerca-de` responde 200 en `npm run dev`, y el resto de rutas siguen respondiendo como al final de la SPEC 02.
- [x] A 1440 px, `/acerca-de` coincide con la pantalla «Acerca de» de `arcade-vault-standalone.html` en orden de secciones, textos y medidas, salvo los estados de error y envío, que la plantilla no tiene.
- [x] La barra muestra «Inicio», «Biblioteca», «Salón de la Fama» y «Acerca de», en escritorio y menú móvil; «Acerca de» está activo solo en `/acerca-de`.
- [x] Tras bajar hasta el final de `/acerca-de`, ninguna sección `.reveal` queda invisible.
- [x] Enviar con un campo vacío no llama al servidor y hace vibrar el formulario.
- [x] Un mensaje de menos de 10 caracteres, enviado saltándose la validación del navegador, muestra la terminal de error y conserva lo escrito.
- [x] Con `RESEND_API_KEY` vacía, un envío válido muestra la terminal de error y el log del servidor indica que falta la variable, sin mostrar valores secretos.
- [x] Con las variables rellenas, un envío válido muestra la terminal de éxito con el nombre en mayúsculas y el correo llega a `CONTACTO_DESTINO` con `replyTo` del visitante.
- [x] Un envío con el campo trampa `web` relleno muestra éxito y no envía correo.
- [x] Mientras se envía, el botón muestra «ENVIANDO…» y está desactivado.
- [x] «ENVIAR OTRO MENSAJE» vuelve al formulario vacío.
- [x] La clave de Resend no aparece en ningún archivo del cliente: `grep -r RESEND_API_KEY .next/static` no devuelve nada.
- [x] `globals.css` no contiene los bloques `GAMEPAD` ni `Theme variants`.
- [x] `git check-ignore .env.local` lo marca como ignorado; `.env.template` está en git y sus variables no tienen valor.

## Decisiones

- **Sí:** ruta `/acerca-de`. Las rutas del proyecto están en español.
- **Sí:** «Acerca de» en la barra tras «Salón de la Fama». Ahora la página existe.
- **Sí:** Server Action con `useActionState`. Patrón recomendado por la documentación de Next 16 para formularios; sin endpoint público extra y con estado pendiente integrado.
- **No:** Route Handler `POST /api/contacto`. Más código y otra URL que proteger.
- **Sí:** remitente `onboarding@resend.dev` y destino la cuenta de Resend. Funciona sin verificar un dominio.
- **No:** dominio propio verificado. Requiere DNS; va en otra spec si se necesita.
- **Sí:** variables en `.env.local`, rellenado por el usuario. La clave nunca entra en git ni pasa por el agente.
- **Sí:** `.env.template` versionado, sin valores. Documenta qué variables hacen falta sin exponer secretos; `.env*` sigue ignorado salvo esa excepción.
- **Sí:** crear el cliente de Resend dentro de la acción. Así `npm run build` y el CI funcionan sin clave.
- **Sí (propuesta por defecto, no confirmada en las preguntas):** validación en cliente y servidor con límites de longitud.
- **Sí (propuesta por defecto, no confirmada en las preguntas):** terminal de error en rojo que conserva lo escrito.
- **Sí (propuesta por defecto, no confirmada en las preguntas):** campo trampa contra spam.
- **Sí (propuesta por defecto, no confirmada en las preguntas):** correo en texto plano.
- **Sí:** mergear el PR 5 antes de empezar y dejar la SPEC 03 en espera. Esta spec no depende de ella.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Sin dominio verificado, Resend rechaza envíos a cualquier dirección que no sea la de la cuenta. | `CONTACTO_DESTINO` documentado como el correo de la cuenta de Resend; el rechazo acaba en la terminal de error, no en un fallo de la página. |
| La clave de Resend acaba en el bundle del cliente. | Solo se lee en `acciones.ts` (`'use server'`), sin prefijo `NEXT_PUBLIC_`; criterio con `grep` sobre `.next/static`. |
| Crear el cliente de Resend al cargar el módulo rompe el build sin clave. | El cliente se crea dentro de la acción; criterio de build sin variables. |
| El formulario se usa para enviar spam y gasta el cupo de Resend. | Campo trampa; límites de longitud; protección más fuerte en otra spec. |
| El correo del visitante en `replyTo` llega mal formado. | Validación de formato y longitud en el servidor antes de enviar. |

## Lo que **no** entra en esta spec

- Dominio propio y remitente propio.
- Correo con HTML o React Email.
- Límite por IP o captcha.
- Guardar mensajes.
- Correo de confirmación al visitante.
- Variables en el entorno de despliegue.
- Los ajustes de móvil de la SPEC 03.

Cada uno, si llega, va en su propia spec.
