"use server";

import { redirect } from "next/navigation";
import { crearCliente } from "@/lib/supabase/server";

// Supabase Auth identifica a cada cuenta por email. Para entrar con un nombre de usuario
// (por ejemplo "admin2026"), la cuenta se crea en Supabase como "admin2026@tif.local".
const DOMINIO_USUARIOS = "tif.local";

export type EstadoLogin = { error: string | null; usuario: string };

export async function iniciarSesion(_previo: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const usuario = String(formData.get("usuario") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!usuario || !password) return { error: "Completá el usuario y la contraseña.", usuario };

  const email = usuario.includes("@") ? usuario : `${usuario}@${DOMINIO_USUARIOS}`;
  const supabase = await crearCliente();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: "El usuario o la contraseña no son correctos.", usuario };
  }
  redirect("/");
}

export async function cerrarSesion() {
  const supabase = await crearCliente();
  await supabase.auth.signOut();
  redirect("/login");
}
