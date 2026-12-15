import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { endurecerCookie } from "./cookies";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/** Cliente de Supabase con la sesión del usuario (cookies). Lee el esquema tif. */
export async function crearCliente() {
  const almacen = await cookies();
  return createServerClient<Database, "tif">(SUPABASE_URL, SUPABASE_ANON_KEY, {
    db: { schema: "tif" },
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => almacen.set(name, value, endurecerCookie(options)));
        } catch {
          // Desde un Server Component no se pueden escribir cookies: el proxy refresca la sesión.
        }
      },
    },
  });
}
