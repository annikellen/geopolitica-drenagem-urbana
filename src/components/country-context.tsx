import { NOTES, readingFor } from "@/lib/country-notes";
import type { Country, World } from "@/lib/world";

/** Texto sobre a geopolítica do país e, em destaque, o sistema de drenagem. */
export function CountryContext({
  world,
  country,
  color,
  showName,
}: {
  world: World;
  country: Country;
  color: string;
  showName: boolean;
}) {
  const note = NOTES[country.iso2];
  const reading = note ? [] : readingFor(world, country);

  return (
    <div>
      {showName && (
        <p className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
          {country.nome}
        </p>
      )}

      {note ? (
        <>
          <p className="text-sm leading-relaxed text-foreground/90">{note.geopolitica}</p>
          <div className="mt-3 rounded-xl border border-accent/30 bg-accent/[0.05] p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              Sistema de drenagem
            </p>
            <p className="mt-2 text-sm leading-relaxed">{note.drenagem}</p>
          </div>
        </>
      ) : (
        <>
          {reading.map((line) => (
            <p key={line} className="mb-2 text-sm leading-relaxed text-foreground/90">
              {line}
            </p>
          ))}
          <div className="mt-3 rounded-xl border border-line p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Sistema de drenagem
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Não existe base internacional comparável de drenagem pluvial por país, então este
              site não inventa um número. Água e saneamento, abaixo, são a melhor aproximação
              disponível. O Brasil é a exceção, com dados oficiais de 5.570 municípios.
            </p>
          </div>
        </>
      )}
      <p className="mt-3 text-xs text-muted">
        {note
          ? "Texto editorial, escrito à mão a partir de fontes públicas."
          : "Leitura automática dos indicadores; este país ainda não tem texto editorial."}
      </p>
    </div>
  );
}
