// Formato propio (es-AR): coma decimal, punto de miles, signo menos tipográfico.
// No depende del formato por defecto de Intl, que cambia según el entorno.

const MENOS = "−";

function conMiles(entero: string): string {
  return entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Número con coma decimal: 1432.5 → "1.432,50" */
export function numero(valor: number, decimales = 0, opciones: { signo?: boolean } = {}): string {
  const redondeado = Number(valor.toFixed(decimales));
  const negativo = redondeado < 0;
  const [entero, decimal] = Math.abs(redondeado).toFixed(decimales).split(".");
  const cuerpo = conMiles(entero) + (decimal ? "," + decimal : "");
  if (negativo) return MENOS + cuerpo;
  if (opciones.signo && redondeado > 0) return "+" + cuerpo;
  return cuerpo;
}

/** Fracción a porcentaje: 0.0021 → "0,21 %"; con signo: "+0,21 %" / "−0,21 %" */
export function pct(fraccion: number | null | undefined, decimales = 1, opciones: { signo?: boolean } = {}): string {
  if (fraccion === null || fraccion === undefined || Number.isNaN(fraccion)) return "—";
  return numero(fraccion * 100, decimales, opciones) + " %";
}

/** Porcentaje corto para ejes: 0.1 → "10 %" */
export function pctEje(fraccion: number): string {
  return numero(fraccion * 100, 0) + " %";
}

/** "2026-04-06" → "06/04/2026" */
export function fecha(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

/** "2026-04-06" → "abr 26" (para ejes) */
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export function mesCorto(iso: string): string {
  const [a, m] = iso.split("-");
  return `${MESES[Number(m) - 1]} ${a.slice(2)}`;
}

/** Instante (timestamptz) en hora de Buenos Aires (UTC−3, sin horario de verano): "10/12/2026, 18:42" */
export function fechaHora(iso: string | null | undefined): string {
  if (!iso) return "—";
  const t = new Date(new Date(iso).getTime() - 3 * 60 * 60 * 1000);
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${dos(t.getUTCDate())}/${dos(t.getUTCMonth() + 1)}/${t.getUTCFullYear()}, ${dos(t.getUTCHours())}:${dos(t.getUTCMinutes())}`;
}
