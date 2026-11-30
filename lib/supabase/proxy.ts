import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { leerEntornoSupabase } from "./entorno";

// Refreshes the Supabase session on every request. It never redirects or
// protects routes. If the variables are missing or Supabase fails, the request
// goes through untouched, so the site never goes down because of Supabase.
export async function actualizarSesion(request: NextRequest): Promise<NextResponse> {
  try {
    const { url, clavePublica } = leerEntornoSupabase();
    let respuesta = NextResponse.next({ request });

    const supabase = createServerClient(url, clavePublica, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesNuevas, cabeceras) {
          // Server Components read the request cookies, so they get the
          // refreshed session too; the browser gets it from the response.
          cookiesNuevas.forEach(({ name, value }) => request.cookies.set(name, value));
          respuesta = NextResponse.next({ request });
          cookiesNuevas.forEach(({ name, value, options }) =>
            respuesta.cookies.set(name, value, options),
          );
          // No-cache headers, so a CDN never serves one user's session to another.
          Object.entries(cabeceras).forEach(([clave, valor]) => respuesta.headers.set(clave, valor));
        },
      },
    });

    // Validates the token and refreshes it if needed. Without "sb-" cookies it
    // makes no call to Supabase and writes no cookies.
    const { error } = await supabase.auth.getClaims();
    if (error) {
      console.error(`[supabase] No se pudo validar la sesión: ${error.message}`);
      return NextResponse.next({ request });
    }

    return respuesta;
  } catch (error) {
    const motivo = error instanceof Error ? error.message : "error desconocido";
    console.error(`[supabase] Sesión sin refrescar: ${motivo}`);
    return NextResponse.next({ request });
  }
}
