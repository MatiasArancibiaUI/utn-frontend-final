import { fecha, mesCorto, numero } from "@/lib/formato";
import { COLORES, lineal, marcas } from "./escala";

/** Serie temporal simple (dólar MEP). */
export function LineaSerie({ puntos }: { puntos: { fecha: string; valor: number }[] }) {
  return (
    <>
      <div className="hidden md:block">{dibujar(560, 240, "relleno-mep")}</div>
      <div className="md:hidden">{dibujar(400, 240, "relleno-mep-movil")}</div>
    </>
  );

  function dibujar(W: number, H: number, idRelleno: string) {
    const m = { t: 16, r: 16, b: 28, l: 52 };
    const tiempo = (f: string) => Date.UTC(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10));
    const t0 = tiempo(puntos[0].fecha),
      t1 = tiempo(puntos[puntos.length - 1].fecha);
    const valores = puntos.map((p) => p.valor);
    const vMin = Math.min(...valores),
      vMax = Math.max(...valores);
    const holgura = (vMax - vMin) * 0.1 || 1;
    const ticksY = marcas(vMin - holgura, vMax + holgura, 4);
    const y0 = Math.min(ticksY[0], vMin),
      y1 = Math.max(ticksY[ticksY.length - 1], vMax);
    const x = lineal(t0, t1, m.l, W - m.r);
    const y = lineal(y0, y1, H - m.b, m.t);

    const d = puntos
      .map((p, i) => `${i ? "L" : "M"}${x(tiempo(p.fecha)).toFixed(1)},${y(p.valor).toFixed(1)}`)
      .join("");
    const area = `${d}L${x(t1)},${H - m.b}L${x(t0)},${H - m.b}Z`;

    // Una marca por mes (día 1)
    const meses: string[] = [];
    const inicio = new Date(t0);
    for (let a = inicio.getUTCFullYear(), mm = inicio.getUTCMonth() + 1; ; mm++) {
      if (mm > 11) {
        a++;
        mm = 0;
      }
      const iso = `${a}-${String(mm + 1).padStart(2, "0")}-01`;
      if (tiempo(iso) > t1) break;
      meses.push(iso);
    }
    const ultimo = puntos[puntos.length - 1];

    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label="Evolución del dólar MEP"
      >
        <defs>
          <linearGradient id={idRelleno} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity={0.25} />
            <stop offset="1" stopColor="var(--accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        {ticksY.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke={COLORES.linea} />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={COLORES.texto3}>
              {numero(t, 0)}
            </text>
          </g>
        ))}
        {meses.map((iso, i) =>
          i % 2 === 0 ? (
            <text
              key={iso}
              x={x(tiempo(iso))}
              y={H - 8}
              textAnchor="middle"
              fontSize={11}
              fill={COLORES.texto3}
            >
              {mesCorto(iso)}
            </text>
          ) : null,
        )}
        <path d={area} fill={`url(#${idRelleno})`} />
        <path d={d} fill="none" stroke="var(--accent)" strokeWidth={1.75} strokeLinejoin="round" />
        <circle cx={x(t1)} cy={y(ultimo.valor)} r={3.5} fill="var(--accent)">
          <title>{`${fecha(ultimo.fecha)}: $ ${numero(ultimo.valor, 2)}`}</title>
        </circle>
      </svg>
    );
  }
}
