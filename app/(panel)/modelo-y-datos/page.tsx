import type { Metadata } from "next";
import { Suspense } from "react";
import { IoCashOutline, IoCheckmarkDoneOutline, IoGitCompareOutline, IoSparklesOutline } from "react-icons/io5";
import { BarrasDivergentes } from "@/components/graficos/barras-html";
import { LineaSerie } from "@/components/graficos/linea-serie";
import { Card, CardSkeleton, EstadoError, EstadoVacio, Metrica, Nota, intentar } from "@/components/ui/card";
import { Encabezado } from "@/components/ui/encabezado";
import { leerIndicadores, leerMep, leerModelos, leerRegistroLimpieza } from "@/lib/datos";
import { fecha, numero, pct, pctEje } from "@/lib/formato";

export const metadata: Metadata = { title: "Modelo y datos · TIF" };

export default function PaginaModelo() {
  return (
    <>
      <Encabezado titulo="Modelo y datos" pregunta="¿Cuánto se puede confiar en lo que aprendió el modelo?" />
      <div className="flex flex-col gap-3">
        <div className="grid gap-3 lg:grid-cols-2">
          <Suspense fallback={<CardSkeleton titulo="Modelos contra la predicción ingenua" icono={<IoSparklesOutline />} alto={240} />}>
            <CardModelos />
          </Suspense>
          <Suspense fallback={<CardSkeleton titulo="Validación temporal de la regla" icono={<IoGitCompareOutline />} alto={240} />}>
            <CardValidacion />
          </Suspense>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <Suspense fallback={<CardSkeleton titulo="Registro de limpieza" icono={<IoCheckmarkDoneOutline />} alto={300} />}>
            <CardLimpieza />
          </Suspense>
          <Suspense fallback={<CardSkeleton titulo="Dólar MEP" icono={<IoCashOutline />} alto={240} />}>
            <CardMep />
          </Suspense>
        </div>
      </div>
    </>
  );
}

const ORDEN_MODELOS = [
  "Entrada - Regresión logística",
  "Entrada - Árbol de decisión",
  "Alerta 5 días - Regresión logística",
  "Alerta 5 días - Árbol de decisión",
];

async function CardModelos() {
  const r = await intentar(leerModelos);
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos.length === 0) contenido = <EstadoVacio mensaje="El pipeline todavía no entrenó los modelos." />;
  else {
    const modelos = [...r.datos].sort((a, b) => {
      const ia = ORDEN_MODELOS.indexOf(a.modelo), ib = ORDEN_MODELOS.indexOf(b.modelo);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    contenido = (
      <>
        <ul className="flex flex-col gap-4">
          {modelos.map((m) => {
            const [problema, metodo] = m.modelo.split(" - ");
            const mejora = m.exactitud - m.exactitud_ingenua;
            return (
              <li key={m.modelo} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p>
                    <span className="text-text">{metodo ?? m.modelo}</span>
                    <span className="text-text-3"> · {problema} · {numero(m.casos)} casos</span>
                  </p>
                  <span className={`num text-[12px] ${mejora >= 0 ? "text-accent" : "text-danger"}`}>
                    {numero(mejora * 100, 1, { signo: true })} pts
                  </span>
                </div>
                <Barra valor={m.exactitud} color="var(--accent)" texto="Modelo" />
                <Barra valor={m.exactitud_ingenua} color="var(--neutral)" texto="Ingenua" />
              </li>
            );
          })}
        </ul>
        <Nota>
          Exactitud con validación Leave-One-Out. Entrada: ¿la operación va a ganar, con lo que se sabe al comprar? Alerta 5 días:
          ¿va a perder, viendo la primera semana? La predicción ingenua responde siempre la clase más frecuente.
        </Nota>
      </>
    );
  }
  return (
    <Card titulo="Modelos contra la predicción ingenua" icono={<IoSparklesOutline />}>
      {contenido}
    </Card>
  );
}

function Barra({ valor, color, texto }: { valor: number; color: string; texto: string }) {
  return (
    <div className="grid grid-cols-[3.5rem_1fr_3.5rem] items-center gap-3 text-[12px]">
      <span className="text-text-3">{texto}</span>
      <span className="h-2 rounded-full bg-inner">
        <span className="block h-2 rounded-full" style={{ width: `${valor * 100}%`, background: color }} />
      </span>
      <span className="num text-right">{pct(valor, 1)}</span>
    </div>
  );
}

async function CardValidacion() {
  const r = await intentar(() =>
    leerIndicadores([
      "validacion_sl",
      "validacion_tp",
      "validacion_n_entrenamiento",
      "validacion_n_prueba",
      "validacion_real_prueba",
      "validacion_regla_prueba",
    ]),
  );
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (!r.datos.has("validacion_real_prueba")) contenido = <EstadoVacio mensaje="El pipeline todavía no corrió la validación." />;
  else {
    const i = r.datos;
    const sl = i.get("validacion_sl"), tp = i.get("validacion_tp");
    const regla = [sl == null ? "sin Stop Loss" : `Stop Loss ${pctEje(sl)}`, tp == null ? "sin Take Profit" : `Take Profit ${pctEje(tp)}`].join(", ");
    const real = i.get("validacion_real_prueba") ?? 0, conRegla = i.get("validacion_regla_prueba") ?? 0;
    contenido = (
      <>
        <div className="grid grid-cols-2 gap-3">
          <Metrica etiqueta="Para aprender la regla" valor={`${numero(i.get("validacion_n_entrenamiento") ?? 0)} ops`} detalle="Las primeras, por fecha" />
          <Metrica etiqueta="Para probarla" valor={`${numero(i.get("validacion_n_prueba") ?? 0)} ops`} detalle="Las siguientes, que no vio" />
        </div>
        <div className="mt-3 rounded-[14px] bg-inner p-4">
          <p className="mb-3 text-[12px] text-text-2">
            Regla aprendida: <span className="text-text">{regla}</span>. Resultado en las operaciones de prueba (% del capital):
          </p>
          <BarrasDivergentes
            filas={[
              { etiqueta: "Real", valor: real },
              { etiqueta: "Con la regla", valor: conRegla },
            ]}
          />
        </div>
        <Nota>
          A diferencia de la grilla de Forma de operar, acá la regla se elige con un período y se prueba con otro. Con la regla, la
          pérdida en el período de prueba habría sido {numero(Math.abs(real - conRegla) * 100, 2)} puntos menor.
        </Nota>
      </>
    );
  }
  return (
    <Card titulo="Validación temporal de la regla" icono={<IoGitCompareOutline />}>
      {contenido}
    </Card>
  );
}

async function CardLimpieza() {
  const r = await intentar(leerRegistroLimpieza);
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos.length === 0) contenido = <EstadoVacio mensaje="El pipeline todavía no corrió." />;
  else {
    contenido = (
      <>
        <ol className="flex flex-col">
          {r.datos.map((p) => (
            <li key={p.paso} className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0">
              <span className="flex items-center gap-3">
                <span className="num w-5 text-[11px] text-text-3">{p.orden}</span>
                <span>{p.paso}</span>
              </span>
              <span className="num text-text-2">{numero(p.filas_afectadas)}</span>
            </li>
          ))}
        </ol>
        <Nota>Pasos que aplica el pipeline a los datos crudos del broker antes de emparejar compras y ventas (FIFO), con las filas afectadas.</Nota>
      </>
    );
  }
  return (
    <Card titulo="Registro de limpieza" icono={<IoCheckmarkDoneOutline />}>
      {contenido}
    </Card>
  );
}

async function CardMep() {
  const r = await intentar(leerMep);
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos.length < 2) contenido = <EstadoVacio />;
  else {
    const serie = r.datos;
    const primero = serie[0], ultimo = serie[serie.length - 1];
    const variacion = ultimo.valor / primero.valor - 1;
    contenido = (
      <>
        <div className="mb-3 grid grid-cols-2 gap-3">
          <Metrica etiqueta={`Al ${fecha(ultimo.fecha)}`} valor={`$\u00a0${numero(ultimo.valor, 2)}`} detalle="Pesos por dólar" />
          <Metrica
            etiqueta={`Desde el ${fecha(primero.fecha)}`}
            valor={pct(variacion, 1, { signo: true })}
            detalle={`${numero(serie.length)} días hábiles`}
          />
        </div>
        <LineaSerie puntos={serie} />
        <Nota>MEP = cierre de AL30 en pesos ÷ cierre de AL30D en dólares. Se usa para pasar todas las operaciones a dólares.</Nota>
      </>
    );
  }
  return (
    <Card titulo="Dólar MEP" icono={<IoCashOutline />}>
      {contenido}
    </Card>
  );
}
