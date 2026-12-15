"use client";

import Script from "next/script";
import { useActionState, useEffect, useRef } from "react";
import { iniciarSesion, type EstadoLogin } from "@/app/acciones";

const inicial: EstadoLogin = { error: null, usuario: "" };

// Cloudflare Turnstile: verifica que quien intenta entrar es una persona. Sin la variable, el
// formulario funciona igual (por ejemplo, en desarrollo local).
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type Turnstile = {
  render: (contenedor: HTMLElement, opciones: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

export function FormularioLogin() {
  const [estado, accion, enviando] = useActionState(iniciarSesion, inicial);

  return (
    <form action={accion} className="mt-6 flex flex-col gap-4" autoComplete="on">
      <Campo
        label="Usuario o email"
        name="usuario"
        type="text"
        autoComplete="username"
        maxLength={254}
        defaultValue={estado.usuario}
      />
      <Campo label="Contraseña" name="password" type="password" autoComplete="current-password" maxLength={128} />
      {SITE_KEY && <Captcha siteKey={SITE_KEY} intento={estado} />}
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

/** Widget de Turnstile. Agrega al formulario el campo cf-turnstile-response, que valida Supabase Auth. */
function Captcha({ siteKey, intento }: { siteKey: string; intento: EstadoLogin }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);

  const montar = () => {
    if (!contenedor.current || !window.turnstile || widget.current) return;
    widget.current = window.turnstile.render(contenedor.current, {
      sitekey: siteKey,
      language: "es",
      theme: "auto",
      size: "flexible",
    });
  };

  useEffect(() => {
    montar();
    return () => {
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cada token sirve una sola vez: después de un intento fallido hay que pedir otro.
  useEffect(() => {
    if (intento.error && widget.current && window.turnstile) window.turnstile.reset(widget.current);
  }, [intento]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={montar}
      />
      <div ref={contenedor} className="min-h-[65px]" />
    </>
  );
}

function Campo(props: {
  label: string;
  name: string;
  type: string;
  autoComplete: string;
  maxLength: number;
  defaultValue?: string;
}) {
  const { label, ...input } = props;
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] text-text-2">{label}</span>
      <input
        {...input}
        required
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="h-10 rounded-[10px] bg-control px-3 text-text shadow-[inset_0_0_0_1px_var(--line-strong)] outline-none placeholder:text-text-3 focus:shadow-[inset_0_0_0_1px_var(--accent)]"
      />
    </label>
  );
}
