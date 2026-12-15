import type { CookieOptions } from "@supabase/ssr";

// La sesión vive solo en cookies que el navegador no deja leer a JavaScript (httpOnly): un script
// inyectado no podría robar el token. El front no usa el cliente de Supabase en el navegador.
//
// @supabase/ssr las crea por 400 días. Acá duran 8 horas desde el último refresco del token
// (que pasa como mucho una vez por hora de uso): sin actividad, la sesión se cierra sola.
const DURACION_SESION = 8 * 60 * 60;

export function endurecerCookie(options: CookieOptions = {}): CookieOptions {
  const borrando = options.maxAge === 0;
  return {
    ...options,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(borrando ? {} : { maxAge: DURACION_SESION }),
  };
}
