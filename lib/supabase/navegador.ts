import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { leerEntornoSupabase } from "./entorno";

export function crearClienteNavegador(): SupabaseClient {
  const { url, clavePublica } = leerEntornoSupabase();
  return createBrowserClient(url, clavePublica);
}
