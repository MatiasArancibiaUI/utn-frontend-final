"use server";

import { redirect } from "next/navigation";
import { crearCliente } from "@/lib/supabase/server";

// Supabase Auth identifica a cada cuenta por email. Para entrar con un nombre de usuario,
// la cuenta se crea en Supabase como "<usuario>@tif.local".
const DOMINIO_USUARIOS = "tif.local";

// Lo que se acepta en el formulario. Supabase Auth no arma SQL con estos valores (es una API con
// consultas parametrizadas), pero igual se rechaza todo lo que no tenga forma de usuario o email.
const USUARIO = /^[a-z0-9][a-z0-9._-]{2,63}$/i;
const EMAIL = /^[^\s@<>"'`;\\]{1,64}@[a-z0-9.-]{1,190}\.[a-z]{2,24}$/i;
const LARGO_MAXIMO_PASSWORD = 128;

// Un solo mensaje para cualquier falla: no revela si el usuario existe, si la contraseña estaba
// mal o si la cuenta no está autorizada a leer el dashboard.
const ERROR_CREDENCIALES = "El usuario o la contraseña no son correctos.";

export type EstadoLogin = { error: string | null; usuario: string };

export async function iniciarSesion(_previo: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const usuario = texto(formData.get("usuario")).trim().slice(0, 254);
  const password = texto(formData.get("password"));
  const captchaToken = texto(formData.get("cf-turnstile-response")) || undefined;

  if (!usuario || !password) return { error: "Completá el usuario y la contraseña.", usuario };
  if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !captchaToken) {
    return { error: "Completá la verificación de seguridad.", usuario };
  }

  const email = usuario.includes("@") ? usuario.toLowerCase() : `${usuario.toLowerCase()}@${DOMINIO_USUARIOS}`;
  const formaValida = usuario.includes("@") ? EMAIL.test(usuario) : USUARIO.test(usuario);
  if (!formaValida || password.length > LARGO_MAXIMO_PASSWORD) return fallar(usuario);

  const supabase = await crearCliente();
  const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
  if (error) {
    if (error.code === "captcha_failed") {
      return { error: "No se pudo completar la verificación de seguridad. Probá de nuevo.", usuario };
    }
    return fallar(usuario);
  }

  // Tener una cuenta no alcanza: solo entran las cuentas de tif.lectores. Si no está autorizada
  // (o la consulta falla), se cierra la sesión que se acaba de abrir.
  const { data: esLector, error: errorLector } = await supabase.rpc("es_lector");
  if (errorLector || esLector !== true) {
    await supabase.auth.signOut();
    return fallar(usuario);
  }

  redirect("/");
}

export async function cerrarSesion() {
  const supabase = await crearCliente();
  await supabase.auth.signOut();
  redirect("/login");
}

function texto(valor: FormDataEntryValue | null) {
  return typeof valor === "string" ? valor : "";
}

/** Respuesta ante cualquier falla: el mismo mensaje y una demora, para frenar intentos automáticos. */
async function fallar(usuario: string): Promise<EstadoLogin> {
  await new Promise((r) => setTimeout(r, 600 + Math.floor(Math.random() * 400)));
  return { error: ERROR_CREDENCIALES, usuario };
}
