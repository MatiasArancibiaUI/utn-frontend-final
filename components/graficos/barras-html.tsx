import { pct } from "@/lib/formato";

type Fila = { etiqueta: string; valor: number; detalle?: string };

/** Barras horizontales de 0 a 1 (por ejemplo, tasa de acierto). */
export function BarrasProporcion({ filas, color = "var(--accent)" }: { filas: Fila[]; color?: string }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {filas.map((f) => (
        <li key={f.etiqueta} className="grid grid-cols-[minmax(0,7.5rem)_1fr_3.5rem] items-center gap-3">
          <span className="truncate text-text-2" title={f.etiqueta}>{f.etiqueta}</span>
          <span className="h-2 rounded-full bg-inner">
            <span className="block h-2 rounded-full" style={{ width: `${Math.max(0, Math.min(1, f.valor)) * 100}%`, background: color }} />
          </span>
          <span className="num text-right">{pct(f.valor, 0)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Barras horizontales divergentes desde cero: ganancia en accent, pérdida en danger. */
export function BarrasDivergentes({ filas, decimales = 2 }: { filas: Fila[]; decimales?: number }) {
  const maximo = Math.max(...filas.map((f) => Math.abs(f.valor)), 1e-9);
  return (
    <ul className="flex flex-col gap-2.5">
      {filas.map((f) => {
        const ancho = (Math.abs(f.valor) / maximo) * 50;
        const positivo = f.valor >= 0;
        return (
          <li key={f.etiqueta} className="grid grid-cols-[minmax(0,7.5rem)_1fr_4.5rem] items-center gap-3">
            <span className="truncate text-text-2" title={f.etiqueta}>{f.etiqueta}</span>
            <span className="relative h-2 rounded-full bg-inner">
              <span className="absolute inset-y-[-3px] left-1/2 w-px bg-line-strong" />
              <span
                className="absolute h-2 rounded-full"
                style={{
                  width: `${ancho}%`,
                  left: positivo ? "50%" : `${50 - ancho}%`,
                  background: positivo ? "var(--accent)" : "var(--danger)",
                }}
              />
            </span>
            <span className={`num text-right ${positivo ? "text-accent" : "text-danger"}`}>
              {pct(f.valor, decimales, { signo: true })}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
