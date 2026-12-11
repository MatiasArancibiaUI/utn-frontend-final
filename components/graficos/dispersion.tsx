import { COLORES, colorSigno, lineal, marcas } from "./escala";

type Punto = { id: string; ticker: string; x: number; y: number };
type Referencia = { valor: number; etiqueta: string };

/** Dispersión genérica: puntos coloreados por el signo de y, con líneas verticales de referencia. */
export function Dispersion({
  puntos,
  xDominio,
  yDominio,
  formatoX,
  formatoY,
  referenciasX = [],
  etiquetaX,
  descripcion,
  tooltip,
  ancho = 560,
  alto = 280,
}: {
  puntos: Punto[];
  xDominio: [number, number];
  yDominio: [number, number];
  formatoX: (v: number) => string;
  formatoY: (v: number) => string;
  referenciasX?: Referencia[];
  etiquetaX: string;
  descripcion: string;
  tooltip: (p: Punto) => string;
  ancho?: number;
  alto?: number;
}) {
  // Dos versiones: ancha para escritorio y compacta para mobile, para que el texto no quede diminuto.
  return (
    <>
      <div className="hidden md:block">{dibujar(ancho, alto)}</div>
      <div className="md:hidden">{dibujar(400, 300)}</div>
    </>
  );

  function dibujar(W: number, H: number) {
    const m = { t: 22, r: 12, b: 40, l: 52 };
    const x = lineal(xDominio[0], xDominio[1], m.l, W - m.r);
    const y = lineal(yDominio[0], yDominio[1], H - m.b, m.t);
    const ticksY = marcas(yDominio[0], yDominio[1], 5);
    const ticksX = marcas(xDominio[0], xDominio[1], W < 500 ? 4 : 6);

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={descripcion}>
        {ticksY.map((t) => (
          <g key={`y${t}`}>
            <line
              x1={m.l}
              x2={W - m.r}
              y1={y(t)}
              y2={y(t)}
              stroke={Math.abs(t) < 1e-9 ? COLORES.lineaFuerte : COLORES.linea}
            />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={COLORES.texto3}>
              {formatoY(t)}
            </text>
          </g>
        ))}
        {ticksX.map((t) => (
          <text
            key={`x${t}`}
            x={x(t)}
            y={H - m.b + 16}
            textAnchor="middle"
            fontSize={11}
            fill={COLORES.texto3}
          >
            {formatoX(t)}
          </text>
        ))}
        <text
          x={(m.l + W - m.r) / 2}
          y={H - 6}
          textAnchor="middle"
          fontSize={11}
          fill={COLORES.texto2}
        >
          {etiquetaX}
        </text>
        {referenciasX.map((r) => (
          <g key={r.etiqueta}>
            <line
              x1={x(r.valor)}
              x2={x(r.valor)}
              y1={m.t}
              y2={H - m.b}
              stroke={COLORES.texto3}
              strokeDasharray="4 4"
            />
            <text x={x(r.valor) + 4} y={m.t - 8} fontSize={11} fill={COLORES.texto2}>
              {r.etiqueta}
            </text>
          </g>
        ))}
        {puntos.map((p) => (
          <circle
            key={p.id}
            cx={x(p.x)}
            cy={y(p.y)}
            r={5}
            fill={colorSigno(p.y)}
            fillOpacity={0.85}
            stroke="var(--card)"
            strokeWidth={1.5}
          >
            <title>{tooltip(p)}</title>
          </circle>
        ))}
      </svg>
    );
  }
}
