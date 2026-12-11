import type { Metadata } from "next";
import { FormularioLogin } from "./formulario";

export const metadata: Metadata = { title: "Ingresar · TIF" };

export default function PaginaLogin() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-[380px] rounded-[20px] bg-card p-6 shadow-card">
        <p className="text-[11px] font-medium tracking-[0.04em] text-text-3 uppercase">Trabajo Integrador Final</p>
        <h1 className="mt-2 font-display text-[28px] leading-tight font-bold tracking-[-0.03em]">
          Análisis de operaciones
        </h1>
        <p className="mt-2 text-text-2">Ingresá con el usuario y la contraseña que te enviaron.</p>
        <FormularioLogin />
      </div>
    </main>
  );
}
