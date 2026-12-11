import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IoAlertCircleOutline, IoOptionsOutline, IoTrendingDownOutline } from "react-icons/io5";
import { BarrasDivergentes } from "@/components/graficos/barras-html";
import { Dispersion } from "@/components/graficos/dispersion";
import { MapaCalor } from "@/components/graficos/mapa-calor";
import { Card, CardSkeleton, EstadoError, EstadoVacio, Metrica, Nota, intentar } from "@/components/ui/card";
import { Encabezado } from "@/components/ui/encabezado";
import { celda, leerAlertaTemprana, leerIndicadores, leerSimulacion } from "@/lib/datos";
import { numero, pct, pctEje } from "@/lib/formato";

export const metadata: Metadata = { title: "Forma de operar · TIF" };

export default function PaginaForma() {
  return (
    <>
      <Encabezado titulo="Forma de operar" pregunta="¿Cómo salgo de las posiciones?" />
      <div className="flex flex-col gap-3">
        <Suspense fallback={<CardSkeleton titulo="Cuánto aguantan las posiciones" icono={<IoTrendingDownOutline />} alto={96} />}>
          <CardPerfil />
        </Suspense>
        <Suspense fallback={<CardSkeleton titulo="Reglas de salida simuladas" icono={<IoOptionsOutline />} alto={260} />}>
          <CardReglas />
        </Suspense>
        <Suspense fallback={<CardSkeleton titulo="Alerta temprana" icono={<IoAlertCircleOutline />} alto={260} />}>
          <CardAlerta />
        </Suspense>
      </div>
    </>
  );
}

async function CardPerfil() {
  const r = await intentar(() =>
    leerIndicadores(["mae_mediana_perdedoras", "mae_mediana_ganadoras", "mfe_mediana_ganadoras", "captura_mediana"]),
  );
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos.size === 0) contenido = <EstadoVacio mensaje="El pipeline todavía no calculó estos indicadores." />;
  else {
    const i = r.datos;
    contenido = (
      <>
        <div className="grid gap-3 md:grid-cols-3">
          <Metrica
            etiqueta="Peor caída mediana · perdedoras"
            valor={pct(i.get("mae_mediana_perdedoras"), 1)}
            detalle="Lo máximo que llegaron a perder mientras estaban abiertas"
            tono="negativo"
          />
          <Metrica
            etiqueta="Peor caída mediana · ganadoras"
            valor={pct(i.get("mae_mediana_ganadoras"), 1)}
            detalle="Las que terminaron bien casi no bajaron"
          />
          <Metrica
            etiqueta="Captura de la suba"
            valor={pct(i.get("captura_mediana"), 0)}
            detalle={`Mediana de las ganadoras, sobre una suba máxima mediana de ${pct(i.get("mfe_mediana_ganadoras"), 1)}`}
            tono="positivo"
          />
        </div>
        <Nota>
          MAE (Maximum Adverse Excursion): la mayor caída que tuvo cada operación mientras estuvo abierta, con mínimos diarios. La
          diferencia entre perdedoras y ganadoras es la base de las reglas de Stop Loss.
        </Nota>
      </>
    );
  }
  return (
    <Card titulo="Cuánto aguantan las posiciones" icono={<IoTrendingDownOutline />}>
      {contenido}
    </Card>
  );
}

const REGLAS: { texto: string; sl: number | null; tp: number | null }[] = [
  { texto: "Sin reglas", sl: null, tp: null },
  { texto: "Stop Loss 3 %", sl: 0.03, tp: null },
  { texto: "Stop Loss 5 %", sl: 0.05, tp: null },
  { texto: "Stop Loss 10 %", sl: 0.1, tp: null },
  { texto: "SL 10 % + TP 20 %", sl: 0.1, tp: 0.2 },
];

async function CardReglas() {
  const r = await intentar(leerSimulacion);
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos.length === 0) contenido = <EstadoVacio />;
  else {
    const grilla = r.datos;
    const mejor = grilla.reduce((a, b) => (b.resultado > a.resultado ? b : a));
    const nombreRegla = (c: typeof mejor) =>
      [c.sl === null ? "sin SL" : `SL ${pctEje(c.sl)}`, c.tp === null ? "sin TP" : `TP ${pctEje(c.tp)}`].join(" + ");
    const filas = REGLAS.flatMap((x) => {
      const c = celda(grilla, x.sl, x.tp);
      return c ? [{ etiqueta: x.texto, valor: c.resultado }] : [];
    });
    contenido = (
      <>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <h3 className="mb-3 text-[12px] text-text-2">Resultado total con cada regla (% del capital)</h3>
            <BarrasDivergentes filas={filas} />
          </div>
          <div>
            <h3 className="mb-3 text-[12px] text-text-2">Grilla completa: Stop Loss (filas) × Take Profit (columnas), en %</h3>
            <MapaCalor grilla={grilla} />
          </div>
        </div>
        <Nota>
          Cada regla cierra la operación el primer día en que el mínimo (SL) o el máximo (TP) diario toca el nivel; si no toca nada,
          queda el resultado real. La grilla se calcula sobre las mismas operaciones con las que se eligen las reglas, así que es
          optimista: la prueba fuera de muestra está en{" "}
          <Link href="/modelo-y-datos" className="text-accent-soft hover:underline">Modelo y datos</Link>. La celda con borde es la
          mejor de la grilla: {nombreRegla(mejor)}, {pct(mejor.resultado, 2, { signo: true })}.
        </Nota>
      </>
    );
  }
  return (
    <Card titulo="Reglas de salida simuladas" icono={<IoOptionsOutline />}>
      {contenido}
    </Card>
  );
}

async function CardAlerta() {
  const r = await intentar(() =>
    Promise.all([
      leerAlertaTemprana(),
      leerIndicadores([
        "alerta_caida_mayor_4_perdedoras",
        "alerta_caida_mayor_4_total",
        "alerta_caida_menor_4_perdedoras",
        "alerta_caida_menor_4_total",
      ]),
    ]),
  );
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos[0].length === 0) contenido = <EstadoVacio />;
  else {
    const [puntos, i] = r.datos;
    const xs = puntos.map((p) => p.x), ys = puntos.map((p) => p.y);
    const xMin = Math.min(...xs, -0.05), yMin = Math.min(...ys, 0), yMax = Math.max(...ys, 0);
    const padY = (yMax - yMin) * 0.08;
    const conteo = (a: string, b: string) => {
      const p = i.get(a), t = i.get(b);
      return p === undefined || p === null || t === undefined || t === null ? "—" : `${numero(p)} de ${numero(t)}`;
    };
    contenido = (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <div>
          <Dispersion
            puntos={puntos}
            xDominio={[xMin * 1.08, 0.005]}
            yDominio={[yMin - padY, yMax + padY]}
            formatoX={pctEje}
            formatoY={pctEje}
            referenciasX={[{ valor: -0.04, etiqueta: "−4 %" }]}
            etiquetaX="Peor caída en los primeros 5 días"
            ancho={820}
            alto={330}
            descripcion="Peor caída en los primeros 5 días contra el resultado final"
            tooltip={(p) => `${p.id} · ${p.ticker}: caída ${pct(p.x, 1)}, resultado ${pct(p.y, 1, { signo: true })}`}
          />
        </div>
        <div className="flex flex-col gap-3">
          <Metrica
            etiqueta="Caída mayor al 4 %"
            valor={conteo("alerta_caida_mayor_4_perdedoras", "alerta_caida_mayor_4_total")}
            detalle="terminaron perdiendo"
            tono="negativo"
          />
          <Metrica
            etiqueta="Caída menor al 4 %"
            valor={conteo("alerta_caida_menor_4_perdedoras", "alerta_caida_menor_4_total")}
            detalle="terminaron perdiendo"
          />
          <Nota>
            {puntos.length} operaciones de más de 7 días. Una caída fuerte en la primera semana anticipa la pérdida: es una señal
            para revisar la posición antes de que toque el Stop Loss.
          </Nota>
        </div>
      </div>
    );
  }
  return (
    <Card titulo="Alerta temprana" icono={<IoAlertCircleOutline />}>
      {contenido}
    </Card>
  );
}
