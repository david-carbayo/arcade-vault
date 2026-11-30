# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault is an online platform for playing games and competing for the highest score. So far it is a visual MVP (SPECs 01, 02 and 04) with placeholder content and no data, game logic or accounts: a landing page at `/`, the game gallery at `/juegos`, the detail, player, hall of fame and sign-in screens, and an About page at `/acerca-de` whose contact form is the only server logic (see "Contact form and environment"), plus the Supabase connection with no tables yet (SPEC 05, see "Supabase"). `/juegos/[slug]` and `/juegos/[slug]/jugar` only accept the slugs in `componentes/slugs.ts`; anything else is a 404.

Work follows Spec Driven Development with the `/spec` and `/spec-impl` skills from [Klerith/fernando-skills](https://github.com/Klerith/fernando-skills) (`npx skills@latest add Klerith/fernando-skills`). Write a spec first, then implement from it; follow the practices that repo recommends.

## Commands

```bash
npm run dev     # dev server (Turbopack), http://localhost:3000
npm run build   # production build; also type-checks
npm run start   # serve the production build
npm run lint    # ESLint (flat config, eslint-config-next core-web-vitals + typescript)
npx next typegen && npx tsc --noEmit  # type-check only (typegen creates LayoutProps/PageProps)
```

There is no test runner set up yet.

## Workflow and CI

- `main` is protected: every change goes through a pull request from its own branch, and the `ci` check must pass with the branch up to date. Direct and force pushes to `main` are refused, admins included.
- `.github/workflows/ci.yml` (job `ci`) runs `npm ci`, `npm run lint`, `npx next typegen && npx tsc --noEmit` and `npm run build` on Node 22. Run the same commands locally before pushing.

## Visual style

The app's look is a dark retro-arcade/neon theme, ported verbatim from `references/templates/styles.css` into `app/globals.css`, followed by the home and About page blocks (`HOME PAGE`, `ACTIVITY`, `PRICING`, `ABOUT PAGE`) from `references/templates/home-about/styles.css` (CSS variables such as `--bg`, `--ink`, `--cyan`, `--magenta`, `--yellow`; perspective grid, scanlines, neon glows and pure-CSS game covers such as `cover-bricks`). Keep the prototype's class names (`av-nav`, `card`, `btn`, `lb-row`…) and build new UI from the existing classes before adding CSS. The only changes from the template are that `--pixel` and `--mono` point at the `next/font` variables, and a short `CONTACT ERROR (SPEC 04)` block at the end for the red error terminal, which the template does not have.

Fonts are loaded in `app/layout.tsx` with `next/font/google` (no requests to Google Fonts): Press Start 2P (`--font-press-start`, pixel headings), JetBrains Mono (`--font-jetbrains-mono`, body text) and Courier Prime (`--font-courier-prime`, fallback). The layout mirrors the template's body: `.av-bg`, `.av-noise` and a `#root` wrapper that the CSS relies on for stacking.

Shared components live in `componentes/` with Spanish PascalCase names (`BarraNavegacion.tsx`, `TarjetaJuego.tsx`…), imported as `@/componentes/...`. Routes and UI text are in Spanish.

`references/templates/` stays as the visual reference: `Arcade Vault.html` with its `.jsx` screens (React from unpkg, so serve the folder over HTTP to view it). `references/templates/home-about/` is the reference for the home page and for the About page (`about.jsx` and the `ABOUT PAGE` CSS block); `arcade-vault-standalone.html` there is a single-file build of the whole prototype. The sections of the home and the About page fade in on scroll through `componentes/Revelar.tsx`, which adds `in` to `.reveal` elements. It is excluded from ESLint and its mixed Spanish/English names should not be copied.

## Contact form and environment

- `/acerca-de` (`app/acerca-de/page.tsx`) renders `componentes/FormularioContacto.tsx`, a client component that posts to the Server Action `enviarContacto` in `app/acerca-de/acciones.ts` through `useActionState`. The action validates on the server, ignores submissions with the hidden honeypot field `web` filled in, and sends a plain-text email with Resend (`resend` package) from `onboarding@resend.dev` to `CONTACTO_DESTINO`, with `replyTo` set to the visitor.
- The Resend client is created inside the action, never at module load, so `npm run build` and CI work without a key. Missing variables or a Resend error return the error state and log a `[contacto]` line on the server, never the key.
- Environment variables are server-only (never `NEXT_PUBLIC_`), except `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, which the Supabase browser client needs and which are public by design (see "Supabase"). Copy `.env.template` to `.env.local` (ignored by git; `.env*` is ignored except `.env.template`) and fill in `RESEND_API_KEY`, `CONTACTO_DESTINO` and the Supabase keys. Without a verified domain in Resend, `CONTACTO_DESTINO` must be the email of the Resend account; otherwise Resend refuses the send.

## Supabase

- SPEC 05 connects the app to the Supabase project `iilmuqsaolssttpfiugv`. There are no tables and no Auth screens yet: `/acceso` is still visual only. Auth, tables and data arrive in their own specs.
- `lib/supabase/` holds the clients, all created inside their functions, never at module load, so build and CI work without variables:
  - `entorno.ts`: `leerEntornoSupabase()` reads the two `NEXT_PUBLIC_` variables by their literal names (so Next inlines them in the browser) and throws an error naming the missing variable, never its value.
  - `servidor.ts`: `crearClienteServidor()`, async, for Server Components, Server Actions and Route Handlers. It imports `server-only` and binds to `await cookies()`; its `setAll` is wrapped in `try/catch` because Server Components cannot write cookies.
  - `navegador.ts`: `crearClienteNavegador()` for client components.
  - `proxy.ts`: `actualizarSesion(request)`, used by the root `proxy.ts` (Next 16's name for `middleware`; there is no `middleware.ts`). It refreshes the session cookies with `supabase.auth.getClaims()` on every request except static files and images. It never redirects or protects routes. If the variables are missing or Supabase fails, the request goes through untouched and the server logs a `[supabase]` line without secrets.
- A page that calls `crearClienteServidor()` reads `cookies()` and becomes dynamic under Cache Components: check the Cache Components docs before using it in a page.
- `npm run supabase:check` (`scripts/comprobar-supabase.mjs`, loads `.env.local` if it exists) calls `GET /auth/v1/settings` with the publishable key: it prints `[supabase] OK` and exits 0, or `[supabase] ERROR` with the missing variable or the HTTP code and exits 1. It is not part of CI, which has no keys.
- Variables (in `.env.template`):
  - `NEXT_PUBLIC_SUPABASE_URL`: the project URL. Public.
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: `sb_publishable_…`. Public by design; Row Level Security limits what it can do.
  - `SUPABASE_SECRET_KEY`: `sb_secret_…`. Bypasses Row Level Security, so it is server-only, never `NEXT_PUBLIC_`, and no code uses it yet.
- Every future table must enable Row Level Security with explicit policies: with the publishable key in the browser, a table without RLS is open to anyone.

## Stack and configuration

- Next.js 16.4 (App Router, `app/`), React 19.3, TypeScript strict. Path alias `@/*` maps to the repo root.
- Read the version-matched docs in `node_modules/next/dist/docs/` (`01-app`, `02-pages`, `03-architecture`) before using any Next.js API; do not rely on memory.
- `next.config.ts` turns on `cacheComponents`, `partialPrefetching` and `experimental.agentFeedback`. With Cache Components, data fetching and caching follow the `"use cache"` / Suspense model, so check the docs before adding dynamic data or route config.
- Tailwind CSS v4 is wired through the `@tailwindcss/turbopack` loader in `next.config.ts` (there is no PostCSS config). It is installed but not imported: `app/globals.css` has no `@import "tailwindcss"`, because its preflight could override the ported styles. Theme tokens are the plain CSS variables on `:root` in `app/globals.css`.
- Route props use the generated global types (e.g. `LayoutProps<"/">`, `PageProps<"/…">`) rather than hand-written prop types.
