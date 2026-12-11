import type { Metadata } from "next";
import { Suspense } from "react";
import { IoBusinessOutline, IoSwapHorizontalOutline, IoTimeOutline } from "react-icons/io5";
import { BarrasDivergentes, BarrasProporcion } from "@/components/graficos/barras-html";
import { Dispersion } from "@/components/graficos/dispersion";
import { Card, CardSkeleton, EstadoError, EstadoVacio, Nota, intentar } from "@/components/ui/card";
import { Encabezado } from "@/components/ui/encabezado";
import { leerGrupos, leerPlazosYRetornos } from "@/lib/datos";
import { numero, pct, pctEje } from "@/lib/formato";

export const metadata: Metadata = { title: "Activos y plazos · TIF" };

export default function PaginaActivos() {
  return (
    <>
      <Encabezado titulo="Activos y plazos" pregunta="¿Qué me hace ganar o perder?" />
      <div className="flex flex-col gap-3">
        <Suspense fallback={<CardSkeleton titulo="Por sector" icono={<IoBusinessOutline />} alto={180} />}>
          <CardSectores />
        </Suspense>
        <div className="grid gap-3 lg:grid-cols-3">
          <Suspense
            fallback={<CardSkeleton className="lg:col-span-2" titulo="Días de tenencia y retorno" icono={<IoTimeOutline />} />}
          >
            <CardPlazos />
          </Suspense>
          <Suspense fallback={<CardSkeleton titulo="Cambio de moneda" icono={<IoSwapHorizontalOutline />} alto={160} />}>
            <CardMoneda />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function CardSectores() {
  const r = await intentar(() => leerGrupos("Sector"));
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos.length === 0) contenido = <EstadoVacio />;
  else {
    const grupos = [...r.datos].sort((a, b) => b.aporte - a.aporte);
    const etiqueta = (g: (typeof grupos)[number]) => `${g.grupo} (${g.operaciones})`;
    contenido = (
      <>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-3 text-[12px] text-text-2">Tasa de acierto</h3>
            <BarrasProporcion filas={grupos.map((g) => ({ etiqueta: etiqueta(g), valor: g.acierto }))} />
          </div>
          <div>
            <h3 className="mb-3 text-[12px] text-text-2">Aporte al resultado (% del capital)</h3>
            <BarrasDivergentes filas={grupos.map((g) => ({ etiqueta: etiqueta(g), valor: g.aporte }))} />
          </div>
        </div>
        <Nota>
          Entre paréntesis, la cantidad de operaciones. Ordenado por aporte: un sector puede acertar seguido y aun así restar si sus
          pérdidas fueron más grandes que sus ganancias.
        </Nota>
      </>
    );
  }
  return (
    <Card titulo="Por sector" icono={<IoBusinessOutline />}>
      {contenido}
    </Card>
  );
}

const TRAMOS = ["0-7", "8-30", "31-90", "+90"];

async function CardPlazos() {
  const r = await intentar(() => Promise.all([leerPlazosYRetornos(), leerGrupos("Plazo de tenencia (días)")]));
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos[0].length === 0) contenido = <EstadoVacio />;
  else {
    const [puntos, tramos] = r.datos;
    const xMax = Math.max(...puntos.map((p) => p.x), 30) * 1.05;
    const ys = puntos.map((p) => p.y);
    const yMin = Math.min(...ys, 0), yMax = Math.max(...ys, 0);
    const pad = (yMax - yMin) * 0.08;
    contenido = (
      <>
        <Dispersion
          puntos={puntos}
          xDominio={[0, xMax]}
          yDominio={[yMin - pad, yMax + pad]}
          formatoX={(v) => numero(v)}
          formatoY={pctEje}
          referenciasX={[
            { valor: 7, etiqueta: "7 días" },
            { valor: 30, etiqueta: "30 días" },
          ]}
          etiquetaX="Días de tenencia"
          ancho={760}
          alto={320}
          descripcion="Días de tenencia contra retorno de cada operación"
          tooltip={(p) => `${p.id} · ${p.ticker}: ${numero(p.x)} días, ${pct(p.y, 1, { signo: true })}`}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TRAMOS.map((t) => {
            const g = tramos.find((x) => x.grupo === t);
            return (
              <div key={t} className="rounded-[14px] bg-inner px-3 py-2">
                <p className="text-[11px] text-text-3">{t === "+90" ? "Más de 90 días" : `${t} días`}</p>
                {g ? (
                  <p className="num text-[12px]">
                    {g.operaciones} ops · <span className={g.retornoPromedio >= 0 ? "text-accent" : "text-danger"}>{pct(g.retornoPromedio, 1, { signo: true })}</span>
                  </p>
                ) : (
                  <p className="text-[12px] text-text-3">Sin operaciones</p>
                )}
              </div>
            );
          })}
        </div>
        <Nota>Cada punto es una operación: retorno sobre lo invertido en ella. Debajo, cantidad y retorno promedio por tramo.</Nota>
      </>
    );
  }
  return (
    <Card className="lg:col-span-2" titulo="Días de tenencia y retorno" icono={<IoTimeOutline />}>
      {contenido}
    </Card>
  );
}

async function CardMoneda() {
  const r = await intentar(() => leerGrupos("Cambio de moneda"));
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos.length === 0) contenido = <EstadoVacio />;
  else {
    const filas = [
      { clave: "Sí", texto: "Compra y venta en distinta moneda" },
      { clave: "No", texto: "Misma moneda" },
    ].map((f) => ({ ...f, g: r.datos.find((g) => g.grupo === f.clave) }));
    contenido = (
      <>
        <div className="flex flex-col gap-3">
          {filas.map(({ clave, texto, g }) => (
            <div key={clave} className="rounded-[14px] bg-inner p-4">
              <p className="text-[12px] text-text-2">{texto}</p>
              {g ? (
                <>
                  <p className={`num mt-1 font-display text-[28px] leading-tight font-semibold ${g.aporte >= 0 ? "text-accent" : "text-danger"}`}>
                    {pct(g.aporte, 2, { signo: true })}
                  </p>
                  <p className="num text-[11px] text-text-3">
                    {g.operaciones} operaciones · {pct(g.acierto, 0)} de acierto
                  </p>
                </>
              ) : (
                <p className="mt-1 text-text-3">Sin operaciones</p>
              )}
            </div>
          ))}
        </div>
        <Nota>
          Cifra grande: aporte al resultado, en % del capital. Comprar en pesos y vender en dólares (o al revés) suma el efecto del tipo de cambio al de la acción.
        </Nota>
      </>
    );
  }
  return (
    <Card titulo="Cambio de moneda" icono={<IoSwapHorizontalOutline />}>
      {contenido}
    </Card>
  );
}
