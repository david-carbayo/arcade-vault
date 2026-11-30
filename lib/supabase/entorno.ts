export type EntornoSupabase = { url: string; clavePublica: string };

// Each variable is read with its literal name so that Next inlines the value
// into the browser bundle; a dynamic lookup like process.env[nombre] would not be.
export function leerEntornoSupabase(): EntornoSupabase {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // The error names the missing variable, never a value.
  if (!url) {
    throw new Error("Falta la variable de entorno NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!clavePublica) {
    throw new Error("Falta la variable de entorno NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  }

  return { url, clavePublica };
}
