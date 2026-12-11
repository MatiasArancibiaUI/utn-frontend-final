import "server-only";
import { crearCliente } from "@/lib/supabase/server";

// Una función por consulta. Todo se lee con la sesión del usuario (RLS: solo authenticated).
// Nunca se selecciona operaciones.clave: las operaciones se leen siempre de v_operaciones.

function falla(contexto: string, error: { message: string } | null): never {
  throw new Error(`${contexto}: ${error?.message ?? "error desconocido"}`);
}

// ------------------------------------------------------------------ resumen
export async function leerResumen() {
  const db = await crearCliente();
  const { data, error } = await db
    .from("v_resumen")
    .select(
      "operaciones_cerradas, ganadoras, tasa_acierto, resultado_neto, ganancia_promedio, perdida_promedio, comisiones, mae_mediana_perdedoras, mae_mediana_ganadoras",
    )
    .maybeSingle();
  if (error) falla("v_resumen", error);
  if (!data || !data.operaciones_cerradas) return null;
  return data;
}

export async function leerAportes() {
  const db = await crearCliente();
  const { data, error } = await db
    .from("v_operaciones")
    .select("id_op, ticker, aporte_al_resultado")
    .order("aporte_al_resultado", { ascending: false });
  if (error) falla("v_operaciones", error);
  return data.map((o) => ({ id: o.id_op, ticker: o.ticker, aporte: o.aporte_al_resultado ?? 0 }));
}

export async function leerUltimaActualizacion() {
  const db = await crearCliente();
  const [ultima, corrida] = await Promise.all([
    db.from("v_ultima_actualizacion").select("actualizado_en").maybeSingle(),
    db.from("ejecuciones").select("id, estado, finalizada_en").order("id", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (ultima.error) falla("v_ultima_actualizacion", ultima.error);
  if (corrida.error) falla("ejecuciones", corrida.error);
  return { actualizadoEn: ultima.data?.actualizado_en ?? null, corrida: corrida.data };
}

// ------------------------------------------------------------------ simulación SL / TP
export type CeldaSimulacion = { sl: number | null; tp: number | null; resultado: number };

export async function leerSimulacion(): Promise<CeldaSimulacion[]> {
  const db = await crearCliente();
  const { data, error } = await db.from("simulacion_sl_tp").select("stop_loss, take_profit, resultado_total");
  if (error) falla("simulacion_sl_tp", error);
  return data.map((c) => ({ sl: c.stop_loss, tp: c.take_profit, resultado: c.resultado_total }));
}

/** Busca una celda comparando con tolerancia (numeric llega como número JSON). */
export function celda(grilla: CeldaSimulacion[], sl: number | null, tp: number | null) {
  const igual = (a: number | null, b: number | null) => (a === null || b === null ? a === b : Math.abs(a - b) < 1e-9);
  return grilla.find((c) => igual(c.sl, sl) && igual(c.tp, tp)) ?? null;
}

// ------------------------------------------------------------------ grupos
export type Dimension = "Tipo de activo" | "Sector" | "Plazo de tenencia (días)" | "Cambio de moneda";

export async function leerGrupos(dimension: Dimension) {
  const db = await crearCliente();
  const { data, error } = await db
    .from("v_resumen_por_grupo")
    .select("grupo, operaciones, acierto, retorno_promedio, aporte_capital")
    .eq("dimension", dimension);
  if (error) falla("v_resumen_por_grupo", error);
  return data.map((g) => ({
    grupo: g.grupo ?? "—",
    operaciones: g.operaciones ?? 0,
    acierto: g.acierto ?? 0,
    retornoPromedio: g.retorno_promedio ?? 0,
    aporte: g.aporte_capital ?? 0,
  }));
}

// ------------------------------------------------------------------ operaciones (puntos)
export async function leerPlazosYRetornos() {
  const db = await crearCliente();
  const { data, error } = await db.from("v_operaciones").select("id_op, ticker, plazo_dias, resultado_pct");
  if (error) falla("v_operaciones", error);
  return data.map((o) => ({ id: o.id_op, ticker: o.ticker, x: o.plazo_dias ?? 0, y: o.resultado_pct }));
}

export async function leerAlertaTemprana() {
  const db = await crearCliente();
  const { data, error } = await db
    .from("v_operaciones")
    .select("id_op, ticker, caida_primeros_5d, resultado_pct")
    .gt("plazo_dias", 7)
    .not("caida_primeros_5d", "is", null);
  if (error) falla("v_operaciones", error);
  return data.map((o) => ({ id: o.id_op, ticker: o.ticker, x: o.caida_primeros_5d ?? 0, y: o.resultado_pct }));
}

// ------------------------------------------------------------------ indicadores
export async function leerIndicadores(claves: string[]) {
  const db = await crearCliente();
  const { data, error } = await db.from("indicadores").select("clave, valor").in("clave", claves);
  if (error) falla("indicadores", error);
  const mapa = new Map<string, number | null>(data.map((i) => [i.clave, i.valor]));
  return mapa;
}

// ------------------------------------------------------------------ tabla de operaciones
export const POR_PAGINA = 10;

export type FiltrosOperaciones = {
  sector?: string;
  resultado?: "ganadora" | "perdedora";
  plazo?: string;
  ticker?: string;
  pagina: number;
};

export async function leerOperaciones(f: FiltrosOperaciones) {
  const db = await crearCliente();
  let q = db
    .from("v_operaciones")
    .select(
      "id_op, ticker, sector, fecha_compra, fecha_venta, moneda_compra, moneda_venta, resultado_pct, plazo_dias, mae, mfe, ganadora",
      { count: "exact" },
    );
  if (f.sector) q = q.eq("sector", f.sector);
  if (f.resultado) q = q.eq("ganadora", f.resultado === "ganadora");
  if (f.plazo) q = q.eq("tramo_plazo", f.plazo);
  if (f.ticker) q = q.ilike("ticker", `%${f.ticker}%`);
  const desde = (f.pagina - 1) * POR_PAGINA;
  const { data, error, count } = await q
    .order("fecha_compra", { ascending: true })
    .order("id_op", { ascending: true })
    .range(desde, desde + POR_PAGINA - 1);
  if (error) falla("v_operaciones", error);
  return { filas: data, total: count ?? 0 };
}

export async function leerSectores() {
  const grupos = await leerGrupos("Sector");
  return grupos.map((g) => g.grupo).sort((a, b) => a.localeCompare(b, "es"));
}

// ------------------------------------------------------------------ modelo y datos
export async function leerModelos() {
  const db = await crearCliente();
  const { data, error } = await db
    .from("resultados_modelos")
    .select("modelo, casos, exactitud_ingenua, exactitud, exactitud_balanceada")
    .order("modelo");
  if (error) falla("resultados_modelos", error);
  return data;
}

export async function leerRegistroLimpieza() {
  const db = await crearCliente();
  const { data, error } = await db.from("registro_limpieza").select("paso, orden, filas_afectadas").order("orden");
  if (error) falla("registro_limpieza", error);
  return data;
}

export async function leerMep() {
  const db = await crearCliente();
  const { data, error } = await db.from("mercado_mep").select("fecha, dolar_mep").order("fecha");
  if (error) falla("mercado_mep", error);
  return data.filter((d) => d.dolar_mep !== null).map((d) => ({ fecha: d.fecha, valor: d.dolar_mep as number }));
}
