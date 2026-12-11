import { Suspense } from "react";
import { IoBarChartOutline, IoRefreshOutline, IoSpeedometerOutline } from "react-icons/io5";
import { BarrasAporte } from "@/components/graficos/barras-aporte";
import { COLORES } from "@/components/graficos/escala";
import { Card, CardSkeleton, EstadoError, EstadoVacio, Leyenda, Metrica, Nota, intentar } from "@/components/ui/card";
import { Encabezado } from "@/components/ui/encabezado";
import { celda, leerAportes, leerResumen, leerSimulacion, leerUltimaActualizacion } from "@/lib/datos";
import { fechaHora, numero, pct } from "@/lib/formato";

export default function PaginaResumen() {
  return (
    <>
      <Encabezado titulo="Resumen" pregunta="¿Cómo me fue?" />
      <div className="flex flex-col gap-3">
        <Suspense fallback={<CardSkeleton titulo="Resultado general" icono={<IoSpeedometerOutline />} alto={96} />}>
          <CardMetricas />
        </Suspense>
        <div className="grid gap-3 lg:grid-cols-3">
          <Suspense
            fallback={<CardSkeleton className="lg:col-span-2" titulo="Resultado de cada operación" icono={<IoBarChartOutline />} />}
          >
            <CardAportes />
          </Suspense>
          <Suspense fallback={<CardSkeleton titulo="Última actualización" icono={<IoRefreshOutline />} alto={120} />}>
            <CardActualizacion />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function CardMetricas() {
  const r = await intentar(() => Promise.all([leerResumen(), leerSimulacion()]));
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else {
    const [resumen, grilla] = r.datos;
    const sl10 = celda(grilla, 0.1, null);
    contenido = !resumen ? (
      <EstadoVacio mensaje="Todavía no hay operaciones cargadas." />
    ) : (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metrica
          etiqueta="Operaciones cerradas"
          valor={numero(resumen.operaciones_cerradas ?? 0)}
          detalle={`${numero(resumen.ganadoras ?? 0)} ganadoras`}
        />
        <Metrica etiqueta="Tasa de acierto" valor={pct(resumen.tasa_acierto, 1)} detalle="Operaciones con resultado positivo" />
        <Metrica
          etiqueta="Resultado neto"
          valor={pct(resumen.resultado_neto, 2, { signo: true })}
          detalle="Sobre el capital operado"
          tono={(resumen.resultado_neto ?? 0) >= 0 ? "positivo" : "negativo"}
        />
        <Metrica
          etiqueta="Con Stop Loss 10 %"
          valor={pct(sl10?.resultado, 2, { signo: true })}
          detalle="Simulado sobre las mismas operaciones"
          tono={(sl10?.resultado ?? 0) >= 0 ? "positivo" : "negativo"}
        />
      </div>
    );
  }
  return (
    <Card titulo="Resultado general" icono={<IoSpeedometerOutline />}>
      {contenido}
    </Card>
  );
}

async function CardAportes() {
  const r = await intentar(() => Promise.all([leerAportes(), leerResumen()]));
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (r.datos[0].length === 0) contenido = <EstadoVacio mensaje="Todavía no hay operaciones cargadas." />;
  else {
    const [aportes, resumen] = r.datos;
    contenido = (
      <>
        <BarrasAporte datos={aportes} ganancia={resumen?.ganancia_promedio ?? null} perdida={resumen?.perdida_promedio ?? null} />
        <div className="mt-3">
          <Leyenda
            items={[
              { color: COLORES.ganancia, texto: "Ganancia" },
              { color: COLORES.perdida, texto: "Pérdida" },
              { color: COLORES.texto2, texto: "Promedio de ganadoras y de perdedoras", linea: true },
            ]}
          />
        </div>
        <Nota>
          {aportes.length} operaciones de mayor a menor. Cada barra es el resultado de la operación como porcentaje del capital
          operado: una operación chica pesa poco aunque su retorno haya sido grande.
        </Nota>
      </>
    );
  }
  return (
    <Card className="lg:col-span-2" titulo="Resultado de cada operación" icono={<IoBarChartOutline />}>
      {contenido}
    </Card>
  );
}

const ESTADOS: Record<string, { texto: string; clase: string }> = {
  ok: { texto: "Correcta", clase: "bg-accent/15 text-accent" },
  advertencia: { texto: "Con advertencias", clase: "bg-warn/15 text-warn" },
  error: { texto: "Con error", clase: "bg-danger/15 text-danger" },
  en_curso: { texto: "En curso", clase: "bg-white/10 text-text-2" },
};

async function CardActualizacion() {
  const r = await intentar(leerUltimaActualizacion);
  let contenido;
  if (!r.ok) contenido = <EstadoError />;
  else if (!r.datos.corrida && !r.datos.actualizadoEn) contenido = <EstadoVacio mensaje="El pipeline todavía no corrió." />;
  else {
    const { actualizadoEn, corrida } = r.datos;
    const estado = ESTADOS[corrida?.estado ?? ""] ?? { texto: corrida?.estado ?? "—", clase: "bg-white/10 text-text-2" };
    contenido = (
      <div className="flex flex-col gap-3">
        <Metrica etiqueta="Datos actualizados al" valor={fechaHora(actualizadoEn).split(",")[0]} detalle={actualizadoEn ? `${fechaHora(actualizadoEn).split(", ")[1]} h (Buenos Aires)` : "Sin corridas exitosas"} />
        <div className="flex items-center justify-between rounded-[14px] bg-inner p-4">
          <div className="flex flex-col gap-1">
            <span className="text-[12px] text-text-2">Última corrida</span>
            <span className="num">{fechaHora(corrida?.finalizada_en)}</span>
          </div>
          <span className={`rounded-[6px] px-2 py-1 text-[11px] font-medium ${estado.clase}`}>{estado.texto}</span>
        </div>
        <Nota>El pipeline de Python recalcula todo desde los datos del broker y actualiza la base en una sola transacción.</Nota>
      </div>
    );
  }
  return (
    <Card titulo="Última actualización" icono={<IoRefreshOutline />}>
      {contenido}
    </Card>
  );
}
