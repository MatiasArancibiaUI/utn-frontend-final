"use client";

import { useActionState } from "react";
import { iniciarSesion, type EstadoLogin } from "@/app/acciones";

const inicial: EstadoLogin = { error: null, usuario: "" };

export function FormularioLogin() {
  const [estado, accion, enviando] = useActionState(iniciarSesion, inicial);

  return (
    <form action={accion} className="mt-6 flex flex-col gap-4">
      <Campo label="Usuario o email" name="usuario" type="text" autoComplete="username" defaultValue={estado.usuario} />
      <Campo label="Contraseña" name="password" type="password" autoComplete="current-password" />
      {estado.error && (
        <p role="alert" className="rounded-[10px] bg-danger/10 px-3 py-2 text-[12px] text-danger">
          {estado.error}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando}
        className="h-9 rounded-[10px] bg-blue font-medium text-white transition hover:brightness-110 disabled:opacity-60"
      >
        {enviando ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}

function Campo(props: { label: string; name: string; type: string; autoComplete: string; defaultValue?: string }) {
  const { label, ...input } = props;
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] text-text-2">{label}</span>
      <input
        {...input}
        required
        className="h-10 rounded-[10px] bg-control px-3 text-text shadow-[inset_0_0_0_1px_var(--line-strong)] outline-none placeholder:text-text-3 focus:shadow-[inset_0_0_0_1px_var(--accent)]"
      />
    </label>
  );
}
