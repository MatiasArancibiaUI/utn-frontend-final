import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { IoAlertCircleOutline, IoFileTrayOutline } from "react-icons/io5";

type PropsCard = {
  titulo: string;
  icono: ReactNode;
  children: ReactNode;
  className?: string;
  accion?: ReactNode;
};

export function Card({ titulo, icono, children, className = "", accion }: PropsCard) {
  return (
    <section className={`flex min-w-0 flex-col rounded-[20px] bg-card p-4 shadow-card ${className}`}>
      <header className="mb-4 flex min-h-6 items-center gap-2">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-[8px] bg-accent/15 text-[14px] text-accent">
          {icono}
        </span>
        <h2 className="font-display text-[12px] font-semibold tracking-[0.04em] text-text/80 uppercase">{titulo}</h2>
        {accion && <div className="ml-auto">{accion}</div>}
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  );
}

export function CardSkeleton({ titulo, icono, alto = 220, className = "" }: Omit<PropsCard, "children"> & { alto?: number }) {
  return (
    <Card titulo={titulo} icono={icono} className={className}>
      <div aria-busy="true" aria-label="Cargando" className="flex flex-col gap-3">
        <div className="skeleton h-4 w-1/3 rounded-[6px]" />
        <div className="skeleton w-full rounded-[14px]" style={{ height: alto }} />
      </div>
    </Card>
  );
}

export function EstadoVacio({ mensaje = "Todavía no hay datos para mostrar." }: { mensaje?: string }) {
  return (
    <div className="flex min-h-32 flex-1 flex-col items-center justify-center gap-2 rounded-[14px] bg-inner p-6 text-center text-text-2">
      <IoFileTrayOutline className="text-[20px] text-text-3" aria-hidden />
      <p>{mensaje}</p>
    </div>
  );
}

export function EstadoError() {
  return (
    <div
      role="alert"
      className="flex min-h-32 flex-1 flex-col items-center justify-center gap-2 rounded-[14px] bg-danger/10 p-6 text-center"
    >
      <IoAlertCircleOutline className="text-[20px] text-danger" aria-hidden />
      <p className="text-text">No se pudieron cargar los datos.</p>
      <p className="text-[12px] text-text-2">Probá recargar la página en unos minutos.</p>
    </div>
  );
}

export function Metrica({
  etiqueta,
  valor,
  detalle,
  tono = "neutro",
}: {
  etiqueta: string;
  valor: string;
  detalle?: string;
  tono?: "neutro" | "positivo" | "negativo";
}) {
  const color = tono === "positivo" ? "text-accent" : tono === "negativo" ? "text-danger" : "text-text";
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-[14px] bg-inner p-4">
      <span className="text-[12px] text-text-2">{etiqueta}</span>
      <span className={`num font-display text-[28px] leading-tight font-semibold ${color}`}>{valor}</span>
      {detalle && <span className="text-[11px] text-text-3">{detalle}</span>}
    </div>
  );
}

export function Leyenda({ items }: { items: { color: string; texto: string; linea?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-text-2">
      {items.map((i) => (
        <li key={i.texto} className="flex items-center gap-1.5">
          {i.linea ? (
            <span className="w-3 border-t border-dashed" style={{ borderColor: i.color }} />
          ) : (
            <span className="size-2 rounded-[2px]" style={{ background: i.color }} />
          )}
          {i.texto}
        </li>
      ))}
    </ul>
  );
}

export function Nota({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-[11px] leading-relaxed text-text-3">{children}</p>;
}

/** Ejecuta la carga de una card y devuelve el error sin romper la página (se registra en el servidor). */
export async function intentar<T>(cargar: () => Promise<T>): Promise<{ ok: true; datos: T } | { ok: false }> {
  // Los datos dependen de la sesión: se leen en cada request, fuera del try para que Next
  // pueda marcar la card como dinámica durante el prerender.
  await connection();
  try {
    return { ok: true, datos: await cargar() };
  } catch (e) {
    unstable_rethrow(e);
    console.error(e);
    return { ok: false };
  }
}
