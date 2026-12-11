export function lineal(d0: number, d1: number, r0: number, r1: number) {
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  return (v: number) => r0 + (v - d0) * k;
}

/** Marcas "lindas" (1, 2, 2,5, 5 × 10^n) que cubren [min, max]. */
export function marcas(min: number, max: number, cantidad = 5): number[] {
  if (min === max) return [min];
  const paso0 = (max - min) / cantidad;
  const pot = Math.pow(10, Math.floor(Math.log10(paso0)));
  const paso = [1, 2, 2.5, 5, 10].map((m) => m * pot).find((p) => p >= paso0) ?? paso0;
  const inicio = Math.ceil(min / paso - 1e-9) * paso;
  const salida: number[] = [];
  for (let v = inicio; v <= max + 1e-9; v += paso) salida.push(Number(v.toFixed(10)));
  return salida;
}

/** Dominio redondeado a las marcas, con margen. */
export function dominio(valores: number[], { incluirCero = true, margen = 0.08 } = {}): [number, number] {
  let min = Math.min(...valores);
  let max = Math.max(...valores);
  if (incluirCero) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  const extra = (max - min || Math.abs(max) || 1) * margen;
  return [min < 0 || !incluirCero ? min - extra : min, max + extra];
}

export const COLORES = {
  ganancia: "var(--accent)",
  perdida: "var(--danger)",
  neutro: "var(--neutral)",
  linea: "rgba(255,255,255,0.06)",
  lineaFuerte: "rgba(255,255,255,0.12)",
  texto3: "rgba(255,255,255,0.4)",
  texto2: "rgba(255,255,255,0.6)",
};

export const colorSigno = (v: number) => (v > 0 ? COLORES.ganancia : v < 0 ? COLORES.perdida : COLORES.neutro);
