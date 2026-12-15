import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { endurecerCookie } from "@/lib/supabase/cookies";

// Toda ruta exige sesión salvo /login. La base además protege los datos con RLS:
// sin sesión, la clave anon no puede leer nada del esquema tif.
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (lista) => {
          lista.forEach(({ name, value }) => request.cookies.set(name, value));
          respuesta = NextResponse.next({ request });
          lista.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, endurecerCookie(options)));
        },
      },
    },
  );

  // getClaims valida el JWT (y lo refresca si venció). No usar getSession en el servidor.
  const { data } = await supabase.auth.getClaims();
  const conSesion = Boolean(data?.claims?.sub);
  const enLogin = request.nextUrl.pathname === "/login";

  if (!conSesion && !enLogin) {
    return redirigir(request, "/login", respuesta);
  }
  if (conSesion && enLogin) {
    return redirigir(request, "/", respuesta);
  }
  return respuesta;
}

function redirigir(request: NextRequest, ruta: string, base: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = ruta;
  url.search = "";
  const r = NextResponse.redirect(url);
  base.cookies.getAll().forEach((c) => r.cookies.set(c));
  return r;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt).*)"],
};
