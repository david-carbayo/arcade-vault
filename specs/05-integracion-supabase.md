# SPEC 05 — Integración de Supabase en Next.js

> **Estado:** Implementado
> **Depende de:** SPEC 04
> **Fecha:** 2026-11-30
> **Objetivo:** Conectar la app con Supabase mediante clientes de servidor y de navegador preparados para sesiones con cookies, un proxy que refresca la sesión y un script que comprueba la conexión, sin tablas ni cambios visibles.

## Por qué existe esta spec

Las próximas features (catálogo de juegos, puntuaciones, cuentas) necesitan Supabase.
Esta spec solo prepara la conexión y la base para Auth, para que cada una de esas features se centre en sus datos y su interfaz.
El proyecto de Supabase (`iilmuqsaolssttpfiugv`) existe y tiene el esquema `public` vacío.
El servidor MCP de Supabase ya está en `.mcp.json`, y `.env.template` ya lista variables `SUPABASE_*` (cambio sin commitear, con nombres que esta spec cambia).

Esta spec rompe una regla del proyecto: hasta ahora ninguna variable llevaba `NEXT_PUBLIC_`.
El cliente de navegador de Supabase necesita la URL y la clave publishable en el navegador.
La excepción cubre solo esas dos variables; la clave publishable está pensada para ser pública y la protege RLS.

## Alcance

**Dentro:**

- Dependencias `@supabase/supabase-js`, `@supabase/ssr` y `server-only` en `package.json`.
- Lectura de variables en `lib/supabase/entorno.ts`:
  - `leerEntornoSupabase()` devuelve `{ url, clavePublica }`.
  - Lee `process.env.NEXT_PUBLIC_SUPABASE_URL` y `process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` escritas literalmente, para que Next las inserte en el navegador.
  - Si falta una, lanza un error con el nombre de la variable y nunca su valor.
- Cliente de servidor en `lib/supabase/servidor.ts`:
  - `import "server-only"`.
  - `crearClienteServidor()`, asíncrona: `createServerClient` de `@supabase/ssr` con las cookies de `await cookies()` (`getAll` y `setAll`).
  - `setAll` va dentro de `try/catch`, porque un Server Component no puede escribir cookies; el proxy se encarga de refrescarlas.
- Cliente de navegador en `lib/supabase/navegador.ts`:
  - `crearClienteNavegador()`: `createBrowserClient` de `@supabase/ssr`.
  - Nada lo importa todavía.
- Proxy de sesión:
  - `lib/supabase/proxy.ts` con `actualizarSesion(request)`: crea un cliente ligado a las cookies de la petición y de la respuesta, llama a `supabase.auth.getClaims()` para refrescar la sesión y devuelve la respuesta.
  - `proxy.ts` en la raíz, con `export function proxy` que llama a `actualizarSesion`.
  - `matcher` que excluye `_next/static`, `_next/image`, `favicon.ico` y archivos de imagen.
  - Si faltan las variables o Supabase falla, el proxy deja pasar la petición sin tocar cookies y registra una línea `[supabase]` en el servidor, sin valores secretos.
  - No redirige ni protege rutas: solo refresca la sesión.
- Script de comprobación `scripts/comprobar-supabase.mjs`, lanzado con `npm run supabase:check`:
  - Lee `.env.local` con `node --env-file-if-exists=.env.local`.
  - Pide `GET <NEXT_PUBLIC_SUPABASE_URL>/auth/v1/settings` con la cabecera `apikey`.
  - Respuesta 200: imprime `[supabase] OK` y sale con código 0.
  - Variable ausente, clave rechazada o red caída: imprime `[supabase] ERROR` con el motivo (variable que falta o código HTTP), sin valores secretos, y sale con código 1.
- `.env.template` con `NEXT_PUBLIC_SUPABASE_URL` (con valor, no es secreto), `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SECRET_KEY` (vacías y comentadas).
- Sección «Supabase» en `CLAUDE.md` y cambio de la regla de variables con la excepción.

**Fuera de alcance (para futuras specs):**

- Registro, inicio y cierre de sesión: `/acceso` sigue siendo solo visual.
- Proteger rutas o redirigir según la sesión.
- Proveedores OAuth, correos de Auth y su configuración en el panel de Supabase.
- Tablas, migraciones, la carpeta `supabase/migrations` y tipos generados.
- Mover el catálogo de `componentes/slugs.ts` a una tabla `juegos`.
- Puntuaciones y Salón de la Fama con datos reales.
- Uso de `SUPABASE_SECRET_KEY` en el código.
- Comportamiento de las páginas cuando Supabase falla: ninguna página lee datos todavía.
- Supabase CLI y stack local con Docker.
- Variables en el entorno de despliegue.

## Modelo de datos

No hay tablas ni estructuras de datos nuevas.
La sesión de Supabase Auth vive en las cookies que gestiona `@supabase/ssr` (prefijo `sb-`); esta spec no define su formato.

Variables de entorno:

- `NEXT_PUBLIC_SUPABASE_URL`: `https://iilmuqsaolssttpfiugv.supabase.co`. Pública.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: clave `sb_publishable_…`. Pública; la protege RLS.
- `SUPABASE_SECRET_KEY`: clave `sb_secret_…`. Solo servidor, nunca con `NEXT_PUBLIC_`. Solo documentada; esta spec no la usa.

Archivos nuevos:

- `lib/supabase/entorno.ts`: `leerEntornoSupabase(): { url: string; clavePublica: string }`.
- `lib/supabase/servidor.ts`: `crearClienteServidor(): Promise<SupabaseClient>`.
- `lib/supabase/navegador.ts`: `crearClienteNavegador(): SupabaseClient`.
- `lib/supabase/proxy.ts`: `actualizarSesion(request: NextRequest): Promise<NextResponse>`.
- `proxy.ts`: proxy de Next 16 (antes `middleware`).
- `scripts/comprobar-supabase.mjs`: script de comprobación.

Archivos modificados:

- `package.json`: dependencias y script `"supabase:check": "node --env-file-if-exists=.env.local scripts/comprobar-supabase.mjs"`.
- `.env.template`: variables de Supabase con sus nombres definitivos.
- `CLAUDE.md`: sección «Supabase» y excepción a la regla de variables.

## Plan de implementación

1. **Dependencias.**
   Instalar `@supabase/supabase-js`, `@supabase/ssr` y `server-only`.
   Comprobación: `npm run build` pasa y las rutas responden igual que al final de la SPEC 04.

2. **Variables y clientes.**
   Crear `lib/supabase/entorno.ts`, `lib/supabase/servidor.ts` y `lib/supabase/navegador.ts`, según el alcance.
   Nada los importa todavía.
   Comprobación: `npx next typegen && npx tsc --noEmit` y `npm run build` pasan sin variables de entorno.

3. **Proxy de sesión.**
   Crear `lib/supabase/proxy.ts` y `proxy.ts` en la raíz.
   Comprobación: sin variables, todas las rutas responden igual y el servidor registra la línea `[supabase]`; con variables, todas las rutas responden igual y una petición sin cookies `sb-` no recibe `Set-Cookie`.

4. **Script de comprobación.**
   Crear `scripts/comprobar-supabase.mjs` y el script `supabase:check` en `package.json`.
   Comprobación: sin `.env.local` o con las variables vacías, imprime `[supabase] ERROR` con la variable que falta y sale con 1; con las variables rellenas, imprime `[supabase] OK`.

5. **Documentación.**
   Actualizar `.env.template` con los nombres definitivos.
   En `CLAUDE.md`:
   - Sección «Supabase»: los tres clientes de `lib/supabase/`, el proxy, `npm run supabase:check`, las tres variables, que la clave secreta se salta RLS y no se usa todavía, que toda tabla futura activa RLS con políticas explícitas, y que Auth y tablas llegarán en otras specs.
   - Regla de variables: solo servidor, salvo `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
   Comprobación: `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` pasan.

## Criterios de aceptación

- [x] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores, también sin variables de entorno.
- [x] El check `ci` del pull request pasa.
- [x] Sin variables de entorno, todas las rutas responden igual que al final de la SPEC 04.
- [x] Con las variables rellenas, todas las rutas responden igual que al final de la SPEC 04.
- [x] Con las variables rellenas, una petición sin cookies `sb-` no recibe ninguna cabecera `Set-Cookie`.
- [x] Sin variables, el log del servidor muestra una línea `[supabase]` con el nombre de la variable que falta y ningún valor secreto.
- [x] `package.json` incluye `@supabase/supabase-js`, `@supabase/ssr` y `server-only` en `dependencies`.
- [x] `lib/supabase/servidor.ts` importa `server-only`.
- [x] Ningún módulo de `lib/supabase/` crea un cliente al cargarse: los clientes solo se crean dentro de sus funciones.
- [x] `proxy.ts` existe en la raíz, exporta `proxy` y no hay ningún `middleware.ts`.
- [x] Con las variables rellenas en `.env.local`, `npm run supabase:check` imprime `[supabase] OK` y sale con código 0.
- [x] Con `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` vacía, `npm run supabase:check` imprime `[supabase] ERROR` con el nombre de la variable y sale con código 1.
- [x] Con una clave inventada, `npm run supabase:check` imprime `[supabase] ERROR` con el código HTTP y sale con código 1.
- [x] Ninguna salida del script contiene el valor de una clave.
- [x] `grep -r SUPABASE_SECRET_KEY .next/static` no devuelve nada.
- [x] `.env.template` está en git con `NEXT_PUBLIC_SUPABASE_URL` rellena y las dos claves vacías; `git check-ignore .env.local` lo marca como ignorado.
- [x] `CLAUDE.md` tiene la sección «Supabase» y la regla de variables recoge la excepción.

## Decisiones

- **Sí:** integración y base de Auth, sin interfaz. El usuario quiere la conexión y las cookies listas antes de decidir tablas, cuentas o puntuaciones.
- **No:** login real en esta spec. Va en su propia spec, sobre esta base.
- **No:** tablas, catálogo `juegos` o puntuaciones en esta spec. Cada uno va en su propia spec.
- **Sí:** `@supabase/ssr` además de `@supabase/supabase-js`. Gestiona la sesión en cookies, que es lo que piden el servidor y el proxy.
- **Sí:** proxy que refresca la sesión en cada petición. Sin él, un token caducado no se renueva en los Server Components, que no pueden escribir cookies.
- **No:** que el proxy proteja o redirija rutas. No hay cuentas todavía.
- **Sí:** `proxy.ts` y no `middleware.ts`. En Next 16 `middleware` está obsoleto y se llama `proxy`.
- **Sí:** `getClaims()` en el proxy. Valida el token sin pedir el usuario a Supabase en cada petición y lo refresca si hace falta.
- **Sí:** el proxy deja pasar la petición si faltan variables o Supabase falla. La web no puede caerse por Supabase mientras ninguna página dependa de él.
- **Sí:** excepción `NEXT_PUBLIC_` para la URL y la clave publishable. El cliente de navegador las necesita; la clave publishable es pública por diseño y la protege RLS.
- **No:** `NEXT_PUBLIC_` para ninguna otra variable. `SUPABASE_SECRET_KEY`, `RESEND_API_KEY` y `CONTACTO_DESTINO` siguen solo en el servidor.
- **No:** clave secreta en el código. Se salta RLS; un fallo expondría toda la base de datos.
- **Sí:** las mismas dos variables en servidor y navegador. Una sola fuente; no hace falta duplicarlas sin prefijo.
- **Sí:** `lib/supabase/`. Separa la lógica de datos de `componentes/`, que es solo interfaz.
- **Sí:** `server-only` en el cliente de servidor. Si un componente de cliente lo importa, el build falla en vez de llevarse `next/headers` al navegador.
- **Sí:** crear los clientes dentro de las funciones. Mismo patrón que Resend en la SPEC 04; el build y el CI funcionan sin variables.
- **Sí:** script `npm run supabase:check`. Verifica la conexión sin añadir nada a la web.
- **No:** ruta `/api/estado`. Sería otra URL pública que proteger.
- **Sí:** el script llama a `/auth/v1/settings` con `fetch`. Responde 200 solo si la URL y la clave son válidas, y no necesita ninguna tabla.
- **No:** que el script importe `lib/supabase/`. TypeScript y `server-only` no se cargan en un `node` sin Next; el script repite la lectura de las dos variables.
- **Sí:** `--env-file-if-exists`. Sin `.env.local`, el script llega a su propio mensaje de error en vez de fallar en Node.
- **Sí:** script fuera del CI. El CI no tiene las claves.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| La clave secreta acaba en el bundle del cliente. | Nunca lleva `NEXT_PUBLIC_` y ningún módulo la lee; criterio con `grep` sobre `.next/static`. |
| Una spec futura usa la clave publishable sin activar RLS en una tabla, y la tabla queda abierta a cualquiera. | `CLAUDE.md` indica que toda tabla nueva activa RLS con políticas explícitas. |
| El proxy rompe la web cuando faltan variables, como en el CI. | El proxy deja pasar la petición; criterio de rutas sin variables. |
| El proxy añade latencia a todas las peticiones. | `getClaims()` no llama a Supabase sin cookies `sb-`; el `matcher` excluye estáticos e imágenes. |
| Leer `cookies()` vuelve dinámicas las páginas con Cache Components. | Ninguna página llama a `crearClienteServidor()` en esta spec; las specs que lo usen revisan la documentación de Cache Components. |
| Las variables `NEXT_PUBLIC_` se insertan al compilar: un build sin ellas deja el cliente de navegador sin URL. | `leerEntornoSupabase()` lanza un error claro; el entorno de despliegue va en otra spec. |
| El sandbox de Claude Code bloquea la lectura de `.env.local`, así que el agente no puede probar con las claves reales. | El usuario ejecuta los criterios que necesitan `.env.local`; el agente cubre el resto sin variables. |
| Supabase cambia el endpoint `/auth/v1/settings`. | El fallo se ve como `[supabase] ERROR` con su código HTTP; el script se ajusta en una línea. |

## Lo que **no** entra en esta spec

- Registro, login y cierre de sesión.
- Rutas protegidas y redirecciones.
- OAuth y configuración de Auth en el panel.
- Tablas, migraciones y tipos generados.
- Catálogo de juegos en Supabase.
- Puntuaciones y Salón de la Fama con datos reales.
- Clave secreta en el código.
- Supabase CLI y Docker.
- Variables en el entorno de despliegue.

Cada uno, si llega, va en su propia spec.
