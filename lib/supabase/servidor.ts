import "server-only";

import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import { leerEntornoSupabase } from "./entorno";

// A new client per request: never create one at module load.
export async function crearClienteServidor(): Promise<SupabaseClient> {
  const { url, clavePublica } = leerEntornoSupabase();
  const almacen = await cookies();

  return createServerClient(url, clavePublica, {
    cookies: {
      getAll() {
        return almacen.getAll();
      },
      setAll(cookiesNuevas) {
        try {
          cookiesNuevas.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // A Server Component cannot write cookies. The proxy refreshes the
          // session on every request, so the write can be skipped here.
        }
      },
    },
  });
}
