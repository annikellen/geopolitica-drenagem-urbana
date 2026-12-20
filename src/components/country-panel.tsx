"use client";

import { CITIES } from "@/lib/cities";
import { BrasilMunicipios } from "./brasil";
import { CountryContext } from "./country-context";
import { CountryNews } from "./country-news";
import { COLOR_A, COLOR_B } from "@/lib/ramp";
import {
  GROUPS,
  INDICATORS,
  rankOf,
  type Country,
  type Indicator,
  type World,
} from "@/lib/world";

type Props = {
  world: World;
  countries: Country[];
  a: string | null;
  b: string | null;
  comparing: boolean;
  onChangeA: (iso2: string) => void;
  onChangeB: (iso2: string | null) => void;
  onCompare: () => void;
  onStopCompare: () => void;
  onClear: () => void;
};

function CountrySelect({
  label,
  color,
  value,
  countries,
  exclude,
  onChange,
  placeholder,
}: {
  label: string;
  color: string;
  value: string | null;
  countries: Country[];
  exclude?: string | null;
  onChange: (iso2: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block min-w-0 flex-1">
      <span className="mb-1.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
        {label}
      </span>
      <select
        value={value ?? ""}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        className="w-full rounded-xl border border-line bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent"
      >
        <option value="">{placeholder}</option>
        {countries
          .filter((c) => c.iso2 !== exclude)
          .map((c) => (
            <option key={c.iso2} value={c.iso2}>
              {c.nome}
            </option>
          ))}
      </select>
    </label>
  );
}

/** Quem está melhor, quando o indicador tem um lado melhor. */
function winner(indicator: Indicator, a?: number, b?: number): "a" | "b" | null {
  if (indicator.direction === 0 || a === undefined || b === undefined || a === b) return null;
  return (a > b) === (indicator.direction === 1) ? "a" : "b";
}

function Bar({ rank, color }: { rank: number | null; color: string }) {
  return (
    <div aria-hidden className="h-1 overflow-hidden rounded-full bg-foreground/10">
      {rank !== null && (
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${Math.max(2, rank)}%`, background: color }}
        />
      )}
    </div>
  );
}

function Row({
  indicator,
  world,
  a,
  b,
}: {
  indicator: Indicator;
  world: World;
  a: Country;
  b: Country | null;
}) {
  const readingA = a.values[indicator.id];
  const readingB = b?.values[indicator.id];
  const lead = b ? winner(indicator, readingA?.value, readingB?.value) : null;

  const cell = (country: Country, reading: typeof readingA, color: string, wins: boolean) => (
    <div className="min-w-0">
      <p
        className={`text-lg tabular-nums ${wins ? "text-accent" : reading ? "text-foreground" : "text-muted"}`}
      >
        {reading ? indicator.format(reading.value) : "sem dado"}
      </p>
      <Bar rank={rankOf(world, country, indicator.id)} color={color} />
      {reading && !b && (
        <p className="mt-1.5 text-xs text-muted">
          {rankOf(world, country, indicator.id)?.toFixed(0)}º percentil · {reading.year}
        </p>
      )}
    </div>
  );

  return (
    <div className="border-t border-line py-4 first:border-t-0">
      <p className="text-sm text-foreground">{indicator.label}</p>
      <p className="mb-2 text-xs text-muted">{indicator.hint}</p>
      <div className={`grid gap-4 ${b ? "grid-cols-2" : "grid-cols-1"}`}>
        {cell(a, readingA, COLOR_A, lead === "a")}
        {b && cell(b, readingB, COLOR_B, lead === "b")}
      </div>
    </div>
  );
}

export function CountryPanel({
  world,
  countries,
  a,
  b,
  comparing,
  onChangeA,
  onChangeB,
  onCompare,
  onStopCompare,
  onClear,
}: Props) {
  const countryA = a ? (world.byIso.get(a) ?? null) : null;
  const countryB = b ? (world.byIso.get(b) ?? null) : null;

  // Quantos indicadores cada lado vence, só contando os que têm lado melhor.
  const tally = (() => {
    if (!countryA || !countryB) return null;
    let wa = 0;
    let wb = 0;
    for (const indicator of INDICATORS) {
      const lead = winner(
        indicator,
        countryA.values[indicator.id]?.value,
        countryB.values[indicator.id]?.value,
      );
      if (lead === "a") wa += 1;
      else if (lead === "b") wb += 1;
    }
    return { wa, wb };
  })();

  const cities = (iso2: string) => CITIES.filter((c) => c.iso2 === iso2);

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row">
        <CountrySelect
          label="País"
          color={COLOR_A}
          value={a}
          countries={countries}
          exclude={b}
          onChange={onChangeA}
          placeholder="Escolha ou clique no globo"
        />
        {(comparing || b) && (
          <CountrySelect
            label="Comparar com"
            color={COLOR_B}
            value={b}
            countries={countries}
            exclude={a}
            onChange={onChangeB}
            placeholder="Escolha ou clique no globo"
          />
        )}
      </div>

      {!countryA && (
        <div className="mt-8 text-sm text-muted">
          <p className="text-foreground">Nenhum país escolhido.</p>
          <p className="mt-2 max-w-sm">
            Clique em um país no globo, ou escolha na lista acima, para ver governança, água e
            economia lado a lado.
          </p>
        </div>
      )}

      {countryA && (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {!comparing ? (
              <button
                type="button"
                onClick={onCompare}
                className="rounded-full border border-accent px-4 py-1.5 text-sm text-accent transition-colors hover:bg-accent/10"
              >
                Comparar com outro país
              </button>
            ) : (
              <button
                type="button"
                onClick={onStopCompare}
                className="rounded-full border border-line px-4 py-1.5 text-sm text-muted transition-colors hover:border-foreground/40 hover:text-foreground"
              >
                Parar de comparar
              </button>
            )}
            <button
              type="button"
              onClick={onClear}
              className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground"
            >
              Limpar
            </button>
          </div>

          <h3 className="mt-6 font-display text-3xl leading-tight">
            {countryA.nome}
            {countryB && <span className="text-muted"> × {countryB.nome}</span>}
          </h3>

          {tally && countryB && (
            <p className="mt-2 text-sm text-muted">
              Nos indicadores com um lado melhor, {countryA.nome} lidera em{" "}
              <span className="text-foreground">{tally.wa}</span> e {countryB.nome} em{" "}
              <span className="text-foreground">{tally.wb}</span>. O verde-água marca quem está
              melhor em cada linha.
            </p>
          )}

          <div className="mt-6 space-y-8">
            <CountryContext world={world} country={countryA} color={COLOR_A} showName={!!countryB} />
            {countryB && (
              <CountryContext world={world} country={countryB} color={COLOR_B} showName />
            )}
          </div>

          {(countryA.iso2 === "BR" || countryB?.iso2 === "BR") && (
            <div className="mt-6">
              <BrasilMunicipios />
            </div>
          )}

          <div className="mt-8 border-t border-line pt-6">
            {GROUPS.map((group) => (
              <div key={group.id} className="mb-6 last:mb-0">
                <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  {group.title}
                </p>
                {INDICATORS.filter((i) => i.group === group.id).map((indicator) => (
                  <Row key={indicator.id} indicator={indicator} world={world} a={countryA} b={countryB} />
                ))}
              </div>
            ))}
          </div>

          <div className="mt-2 border-t border-line pt-6">
            <CountryNews
              key={`${countryA.iso2}-${countryB?.iso2 ?? ""}`}
              countries={countryB ? [countryA, countryB] : [countryA]}
            />
          </div>

          {[countryA, countryB].some((c) => c && cities(c.iso2).length > 0) && (
            <p className="mt-2 border-t border-line pt-4 text-sm text-muted">
              Cidades que acompanhamos aqui:{" "}
              {[countryA, countryB]
                .flatMap((c) => (c ? cities(c.iso2) : []))
                .map((c) => c.name)
                .join(", ")}
              . Veja a chuva e as notícias delas em{" "}
              <a href="#explorar" className="text-accent underline-offset-4 hover:underline">
                Explorar
              </a>
              .
            </p>
          )}

          <p className="mt-4 text-xs text-muted">
            A barra e o percentil mostram a posição do país entre todos os que têm dado naquele
            indicador (0 a 100). Fonte: Banco Mundial, último ano disponível de cada um; leituras com mais de 10 anos aparecem como sem dado.
          </p>
        </>
      )}
    </div>
  );
}
