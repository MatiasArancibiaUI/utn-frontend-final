"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  IoAnalyticsOutline,
  IoFlaskOutline,
  IoGridOutline,
  IoListOutline,
  IoLogOutOutline,
  IoPieChartOutline,
} from "react-icons/io5";
import { cerrarSesion } from "@/app/acciones";

type Item = { href: string; texto: string; corto: string; icono: ReactNode };

const GRUPOS: { titulo: string; items: Item[] }[] = [
  {
    titulo: "Análisis",
    items: [
      { href: "/", texto: "Resumen", corto: "Resumen", icono: <IoGridOutline /> },
      { href: "/activos-y-plazos", texto: "Activos y plazos", corto: "Activos", icono: <IoPieChartOutline /> },
      { href: "/forma-de-operar", texto: "Forma de operar", corto: "Operar", icono: <IoAnalyticsOutline /> },
    ],
  },
  {
    titulo: "Datos",
    items: [
      { href: "/operaciones", texto: "Operaciones", corto: "Tabla", icono: <IoListOutline /> },
      { href: "/modelo-y-datos", texto: "Modelo y datos", corto: "Modelo", icono: <IoFlaskOutline /> },
    ],
  },
];

function useActivo() {
  const ruta = usePathname();
  return (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href));
}

function BotonSalir({ compacto = false }: { compacto?: boolean }) {
  return (
    <form action={cerrarSesion}>
      <button
        type="submit"
        aria-label="Cerrar sesión"
        className={`flex items-center gap-3 rounded-[10px] text-text-2 transition hover:bg-active hover:text-text ${
          compacto ? "size-9 justify-center" : "h-10 w-full px-3"
        }`}
      >
        <IoLogOutOutline className="text-[18px]" aria-hidden />
        {!compacto && <span>Cerrar sesión</span>}
      </button>
    </form>
  );
}

/** Sidebar de escritorio (240 px): marco rail con interior rail-inner. */
export function Sidebar() {
  const activo = useActivo();
  return (
    <aside className="sticky top-0 hidden h-screen w-[240px] shrink-0 bg-rail p-2 md:block">
      <div className="flex h-full flex-col rounded-[16px] bg-rail-inner p-3">
        <div className="px-3 pt-2 pb-6">
          <p className="font-display text-[15px] font-semibold tracking-[-0.01em]">Análisis de operaciones</p>
          <p className="text-[11px] text-text-3">Trabajo Integrador Final</p>
        </div>
        <nav aria-label="Secciones" className="flex flex-col gap-6">
          {GRUPOS.map((g) => (
            <div key={g.titulo}>
              <p className="px-3 pb-2 text-[11px] font-medium tracking-[0.04em] text-text-3 uppercase">{g.titulo}</p>
              <ul className="flex flex-col gap-0.5">
                {g.items.map((i) => (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      aria-current={activo(i.href) ? "page" : undefined}
                      className={`flex h-10 items-center gap-3 rounded-[10px] px-3 transition ${
                        activo(i.href) ? "bg-active text-text" : "text-text-2 hover:bg-active/60 hover:text-text"
                      }`}
                    >
                      <span className={`text-[18px] ${activo(i.href) ? "text-accent" : ""}`} aria-hidden>
                        {i.icono}
                      </span>
                      {i.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mt-auto border-t border-line pt-3">
          <BotonSalir />
        </div>
      </div>
    </aside>
  );
}

/** Mobile: barra superior con salir y tabs abajo. */
export function NavegacionMovil() {
  const activo = useActivo();
  return (
    <>
      <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-line bg-bg/90 px-4 backdrop-blur md:hidden">
        <p className="font-display text-[14px] font-semibold">Análisis de operaciones</p>
        <BotonSalir compacto />
      </div>
      <nav
        aria-label="Secciones"
        className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-line bg-rail pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {GRUPOS.flatMap((g) => g.items).map((i) => (
          <Link
            key={i.href}
            href={i.href}
            aria-current={activo(i.href) ? "page" : undefined}
            className={`flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${
              activo(i.href) ? "text-accent" : "text-text-3"
            }`}
          >
            <span className="text-[20px]" aria-hidden>{i.icono}</span>
            {i.corto}
          </Link>
        ))}
      </nav>
    </>
  );
}
