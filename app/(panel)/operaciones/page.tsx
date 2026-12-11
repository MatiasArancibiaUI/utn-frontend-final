import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IoChevronBackOutline, IoChevronForwardOutline, IoListOutline } from "react-icons/io5";
import { Card, CardSkeleton, EstadoError, EstadoVacio, intentar } from "@/components/ui/card";
import { Encabezado } from "@/components/ui/encabezado";
import { POR_PAGINA, leerOperaciones, leerSectores, type FiltrosOperaciones } from "@/lib/datos";
import { fecha, numero, pct } from "@/lib/formato";
import { Filtros } from "./filtros";

export const metadata: Metadata = { title: "Operaciones · TIF" };

const TRAMOS = ["0-7", "8-30", "31-90", "+90"];

export default function PaginaOperaciones({ searchParams }: PageProps<"/operaciones">) {
  return (
    <>
      <Encabezado titulo="Operaciones" pregunta="Cada operación cerrada, sin montos: solo porcentajes." />
      <Suspense fallback={<CardSkeleton titulo="Operaciones cerradas" icono={<IoListOutline />} alto={420} />}>
        <TablaOperaciones searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function texto(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

async function TablaOperaciones({ searchParams }: { searchParams: PageProps<"/operaciones">["searchParams"] }) {
  const sp = await searchParams;
  const sectoresR = await intentar(leerSectores);
  const sectores = sectoresR.ok ? sectoresR.datos : [];

  // Solo se aceptan valores conocidos: lo demás se ignora.
  const sector = sectores.includes(texto(sp.sector)) ? texto(sp.sector) : "";
  const resultado = ["ganadora", "perdedora"].includes(texto(sp.resultado)) ? (texto(sp.resultado) as FiltrosOperaciones["resultado"]) : undefined;
  const plazo = TRAMOS.includes(texto(sp.plazo)) ? texto(sp.plazo) : "";
  const ticker = texto(sp.ticker).toUpperCase().replace(/[^A-Z0-9.]/g, "").slice(0, 12);
  const pagina = Math.max(1, Math.floor(Number(texto(sp.pagina)) || 1));

  const r = await intentar(() => leerOperaciones({ sector, resultado, plazo, ticker, pagina }));
  const valores = { sector, resultado: resultado ?? "", plazo, ticker };

  let contenido;
  if (!r.ok || !sectoresR.ok) contenido = <EstadoError />;
  else if (r.datos.total === 0) {
    contenido = <EstadoVacio mensaje={Object.values(valores).some(Boolean) ? "Ninguna operación coincide con los filtros." : "Todavía no hay operaciones cargadas."} />;
  } else {
    const { filas, total } = r.datos;
    const paginas = Math.ceil(total / POR_PAGINA);
    const desde = (pagina - 1) * POR_PAGINA + 1;
    const hasta = Math.min(pagina * POR_PAGINA, total);
    const enlace = (p: number) => {
      const q = new URLSearchParams();
      Object.entries(valores).forEach(([k, v]) => v && q.set(k, v));
      if (p > 1) q.set("pagina", String(p));
      return q.size ? `/operaciones?${q}` : "/operaciones";
    };
    const th = "px-2 py-2 text-left text-[11px] font-medium text-text-3";
    const td = "px-2 py-2.5";
    contenido = (
      <>
        <table className="num w-full table-auto border-collapse">
          <thead>
            <tr className="border-b border-line">
              <th className={th}>OP</th>
              <th className={th}>Ticker</th>
              <th className={`${th} hidden lg:table-cell`}>Sector</th>
              <th className={`${th} hidden md:table-cell`}>Compra</th>
              <th className={`${th} hidden md:table-cell`}>Venta</th>
              <th className={`${th} hidden xl:table-cell`}>Monedas</th>
              <th className={`${th} text-right`}>Retorno</th>
              <th className={`${th} text-right`}>Plazo</th>
              <th className={`${th} hidden text-right sm:table-cell`}>MAE</th>
              <th className={`${th} hidden text-right sm:table-cell`}>MFE</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((o) => (
              <tr key={o.id_op} className="border-b border-line last:border-0">
                <td className={`${td} text-text-3`}>{o.id_op}</td>
                <td className={`${td} font-medium`}>{o.ticker}</td>
                <td className={`${td} hidden text-text-2 lg:table-cell`}>{o.sector}</td>
                <td className={`${td} hidden text-text-2 md:table-cell`}>{fecha(o.fecha_compra)}</td>
                <td className={`${td} hidden text-text-2 md:table-cell`}>{fecha(o.fecha_venta)}</td>
                <td className={`${td} hidden text-text-2 xl:table-cell`}>
                  {o.moneda_compra} → {o.moneda_venta}
                </td>
                <td className={`${td} text-right ${o.resultado_pct > 0 ? "text-accent" : o.resultado_pct < 0 ? "text-danger" : ""}`}>
                  {pct(o.resultado_pct, 1, { signo: true })}
                </td>
                <td className={`${td} text-right text-text-2`}>{numero(o.plazo_dias ?? 0)} d</td>
                <td className={`${td} hidden text-right text-text-2 sm:table-cell`}>{pct(o.mae, 1)}</td>
                <td className={`${td} hidden text-right text-text-2 sm:table-cell`}>{pct(o.mfe, 1, { signo: true })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p className="num text-[12px] text-text-2">
            {desde}–{hasta} de {total}
          </p>
          <div className="flex items-center gap-2">
            <Paginador href={pagina > 1 ? enlace(pagina - 1) : null} etiqueta="Página anterior">
              <IoChevronBackOutline />
            </Paginador>
            <span className="num text-[12px] text-text-2">
              {pagina} / {paginas}
            </span>
            <Paginador href={pagina < paginas ? enlace(pagina + 1) : null} etiqueta="Página siguiente">
              <IoChevronForwardOutline />
            </Paginador>
          </div>
        </div>
      </>
    );
  }

  return (
    <Card titulo="Operaciones cerradas" icono={<IoListOutline />}>
      <div className="mb-4">
        <Filtros valores={valores} sectores={sectores} />
      </div>
      {contenido}
      <p className="mt-3 text-[11px] text-text-3">
        Retorno sobre lo invertido en cada operación. MAE y MFE: mayor caída y mayor suba mientras estuvo abierta.
      </p>
    </Card>
  );
}

function Paginador({ href, etiqueta, children }: { href: string | null; etiqueta: string; children: React.ReactNode }) {
  const clase = "flex size-9 items-center justify-center rounded-[10px] bg-control text-[16px]";
  return href ? (
    <Link href={href} aria-label={etiqueta} scroll={false} className={`${clase} text-text hover:bg-active`}>
      {children}
    </Link>
  ) : (
    <span aria-hidden className={`${clase} text-text-3 opacity-50`}>
      {children}
    </span>
  );
}
