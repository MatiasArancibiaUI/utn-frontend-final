export function Encabezado({ titulo, pregunta }: { titulo: string; pregunta: string }) {
  return (
    <header className="mb-6">
      <h1 className="font-display text-[32px] leading-tight font-bold tracking-[-0.03em] md:text-[40px]">{titulo}</h1>
      <p className="mt-1 text-[13px] text-text-2">{pregunta}</p>
    </header>
  );
}
