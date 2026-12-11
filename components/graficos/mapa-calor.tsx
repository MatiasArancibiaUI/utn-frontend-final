import { pct, pctEje } from "@/lib/formato";
import type { CeldaSimulacion } from "@/lib/datos";

const SL = [null, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2];
const TP = [null, 0.05, 0.1, 0.15, 0.2, 0.3];

const igual = (a: number | null, b: number | null) => (a === null || b === null ? a === b : Math.abs(a - b) < 1e-9);
const nombre = (v: number | null) => (v === null ? "Sin" : pctEje(v));

/** Grilla SL × TP. Ganancia en accent y pérdida en danger, con intensidad según el valor. */
export function MapaCalor({ grilla }: { grilla: CeldaSimulacion[] }) {
  // Valores que trae la base, en el orden esperado; si aparece uno nuevo, se agrega al final.
  const sls = [...SL, ...grilla.map((c) => c.sl).filter((v) => !SL.some((s) => igual(s, v)))].filter(
    (v, i, a) => a.findIndex((w) => igual(w, v)) === i && grilla.some((c) => igual(c.sl, v)),
  );
  const tps = [...TP, ...grilla.map((c) => c.tp).filter((v) => !TP.some((t) => igual(t, v)))].filter(
    (v, i, a) => a.findIndex((w) => igual(w, v)) === i && grilla.some((c) => igual(c.tp, v)),
  );
  const maximo = Math.max(...grilla.map((c) => Math.abs(c.resultado)), 1e-9);
  const mejor = grilla.reduce((a, b) => (b.resultado > a.resultado ? b : a));

  return (
    <div className="overflow-hidden">
      <table className="num w-full table-fixed border-separate border-spacing-1 text-[11px]">
        <caption className="sr-only">Resultado total según Stop Loss (filas) y Take Profit (columnas)</caption>
        <thead>
          <tr>
            <th className="w-14 text-left font-normal text-text-3">SL \ TP</th>
            {tps.map((tp) => (
              <th key={String(tp)} scope="col" className="font-normal text-text-3">{nombre(tp)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sls.map((sl) => (
            <tr key={String(sl)}>
              <th scope="row" className="text-left font-normal text-text-3">{nombre(sl)}</th>
              {tps.map((tp) => {
                const c = grilla.find((x) => igual(x.sl, sl) && igual(x.tp, tp));
                if (!c) return <td key={String(tp)} className="rounded-[6px] bg-inner text-center text-text-3">—</td>;
                const intensidad = 0.12 + 0.6 * (Math.abs(c.resultado) / maximo);
                const base = c.resultado >= 0 ? "72,127,255" : "255,90,95";
                const esMejor = c === mejor;
                return (
                  <td
                    key={String(tp)}
                    title={`SL ${nombre(sl)} · TP ${nombre(tp)}: ${pct(c.resultado, 2, { signo: true })}`}
                    className="h-8 rounded-[6px] text-center text-text"
                    style={{
                      background: `rgba(${base},${intensidad.toFixed(2)})`,
                      boxShadow: esMejor ? "inset 0 0 0 1.5px var(--text)" : undefined,
                    }}
                  >
                    {pct(c.resultado, 1, { signo: true }).replace(" %", "")}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
