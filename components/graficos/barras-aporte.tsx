import { pct, pctEje } from "@/lib/formato";
import { COLORES, colorSigno, dominio, lineal, marcas } from "./escala";

type Barra = { id: string; ticker: string; aporte: number };

/** Resultado de cada operación (% del capital), de mayor a menor, con líneas de promedio. */
export function BarrasAporte({
  datos,
  ganancia,
  perdida,
}: {
  datos: Barra[];
  ganancia: number | null;
  perdida: number | null;
}) {
  // Versión ancha para escritorio y compacta para mobile, para que el texto no quede diminuto.
  return (
    <>
      <div className="hidden md:block">{dibujar(720, 260)}</div>
      <div className="md:hidden">{dibujar(380, 240)}</div>
    </>
  );

  function dibujar(W: number, H: number) {
    const m = { t: 16, r: 8, b: 16, l: 52 };
    const valores = [...datos.map((d) => d.aporte), ganancia ?? 0, perdida ?? 0];
    const [y0, y1] = dominio(valores);
    const y = lineal(y0, y1, H - m.b, m.t);
    const ancho = (W - m.l - m.r) / datos.length;
    const ticks = marcas(y0, y1, 5);
    const decimales = Math.abs(y1 - y0) < 0.05 ? 1 : 0;

    // La ganancia se rotula a la derecha (ahí las barras son negativas) y la pérdida a la izquierda
    // (ahí son positivas), para que el texto no pise las barras.
    const lineaPromedio = (valor: number | null, color: string, texto: string, arriba: boolean) =>
      valor === null ? null : (
        <g>
          <line
            x1={m.l}
            x2={W - m.r}
            y1={y(valor)}
            y2={y(valor)}
            stroke={color}
            strokeDasharray="4 4"
            strokeWidth={1}
          />
          <text
            x={arriba ? W - m.r - 4 : m.l + 4}
            y={y(valor) + (arriba ? -6 : 14)}
            textAnchor={arriba ? "end" : "start"}
            fontSize={11}
            fill={color}
          >
            {texto} {pct(valor, 2, { signo: true })}
          </text>
        </g>
      );

    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label="Resultado de cada operación, de mayor a menor"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={m.l}
              x2={W - m.r}
              y1={y(t)}
              y2={y(t)}
              stroke={t === 0 ? COLORES.lineaFuerte : COLORES.linea}
            />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={COLORES.texto3}>
              {decimales ? pct(t, 1) : pctEje(t)}
            </text>
          </g>
        ))}
        {datos.map((d, i) => {
          const alto = Math.abs(y(d.aporte) - y(0));
          return (
            <rect
              key={d.id}
              x={m.l + i * ancho + ancho * 0.15}
              y={Math.min(y(d.aporte), y(0))}
              width={ancho * 0.7}
              height={Math.max(alto, 1)}
              rx={2}
              fill={colorSigno(d.aporte)}
            >
              <title>{`${d.id} · ${d.ticker}: ${pct(d.aporte, 2, { signo: true })} del capital`}</title>
            </rect>
          );
        })}
        {lineaPromedio(ganancia, COLORES.ganancia, "Ganancia promedio", true)}
        {lineaPromedio(perdida, COLORES.perdida, "Pérdida promedio", false)}
      </svg>
    );
  }
}
