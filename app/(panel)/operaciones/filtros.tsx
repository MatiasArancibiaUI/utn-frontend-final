"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { IoSearchOutline } from "react-icons/io5";

type Valores = { sector: string; resultado: string; plazo: string; ticker: string };

export function Filtros({ valores, sectores }: { valores: Valores; sectores: string[] }) {
  const router = useRouter();
  const ruta = usePathname();
  const [pendiente, iniciar] = useTransition();
  const [ticker, setTicker] = useState(valores.ticker);

  const aplicar = (cambios: Partial<Valores>) => {
    const p = new URLSearchParams();
    const todo = { ...valores, ...cambios };
    (Object.keys(todo) as (keyof Valores)[]).forEach((k) => todo[k] && p.set(k, todo[k]));
    iniciar(() => router.replace(p.size ? `${ruta}?${p}` : ruta, { scroll: false }));
  };

  // Búsqueda por ticker con una pequeña demora mientras se escribe
  useEffect(() => {
    if (ticker === valores.ticker) return;
    const t = setTimeout(() => aplicar({ ticker }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticker]);

  const select =
    "h-10 rounded-[10px] bg-control px-3 text-text shadow-[inset_0_0_0_1px_var(--line-strong)] outline-none focus:shadow-[inset_0_0_0_1px_var(--accent)]";

  return (
    <div className={`grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))] ${pendiente ? "opacity-70" : ""}`}>
      <label className="relative col-span-2 md:col-span-1">
        <span className="sr-only">Buscar por ticker</span>
        <IoSearchOutline className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-3" aria-hidden />
        <input
          value={ticker}
          onChange={(e) => setTicker(e.target.value.toUpperCase())}
          placeholder="Buscar ticker"
          className={`${select} w-full pl-9 placeholder:text-text-3`}
        />
      </label>
      <label>
        <span className="sr-only">Sector</span>
        <select className={`${select} w-full`} value={valores.sector} onChange={(e) => aplicar({ sector: e.target.value })}>
          <option value="">Todos los sectores</option>
          {sectores.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Resultado</span>
        <select className={`${select} w-full`} value={valores.resultado} onChange={(e) => aplicar({ resultado: e.target.value })}>
          <option value="">Todos los resultados</option>
          <option value="ganadora">Ganadoras</option>
          <option value="perdedora">Perdedoras</option>
        </select>
      </label>
      <label className="col-span-2 md:col-span-1">
        <span className="sr-only">Plazo</span>
        <select className={`${select} w-full`} value={valores.plazo} onChange={(e) => aplicar({ plazo: e.target.value })}>
          <option value="">Todos los plazos</option>
          <option value="0-7">0 a 7 días</option>
          <option value="8-30">8 a 30 días</option>
          <option value="31-90">31 a 90 días</option>
          <option value="+90">Más de 90 días</option>
        </select>
      </label>
    </div>
  );
}
