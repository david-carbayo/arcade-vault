// Checks the connection to Supabase without touching the site.
// Run it with `npm run supabase:check`, which loads .env.local if it exists.
// It repeats the reading of the two variables instead of importing lib/supabase/,
// because TypeScript and server-only do not load in plain node.
// No output ever includes the value of a key.

function fallar(motivo) {
  console.error(`[supabase] ERROR: ${motivo}`);
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const clavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url) fallar("falta la variable NEXT_PUBLIC_SUPABASE_URL");
if (!clavePublica) fallar("falta la variable NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");

let respuesta;
try {
  // Answers 200 only when the URL and the key are valid, and needs no table.
  respuesta = await fetch(new URL("/auth/v1/settings", url), {
    headers: { apikey: clavePublica },
  });
} catch (error) {
  fallar(`no se pudo conectar con Supabase (${error instanceof Error ? error.message : "error de red"})`);
}

if (respuesta.status !== 200) {
  fallar(`Supabase respondió con el código HTTP ${respuesta.status}`);
}

console.log("[supabase] OK");
