"use client";

import { useCallback, useMemo, useState } from "react";
import { fmtInt } from "@/lib/format";
import {
  fetchSnis,
  isLarge,
  METRICS,
  normalize,
  referenceValues,
  type Metric,
  type Municipio,
  type Snis,
} from "@/lib/snis";
import { percentile, percentRank } from "@/lib/stats";
import { useRemote } from "@/lib/use-remote";
import { Failure, Skeleton } from "./card";
import { MiniHistogram } from "./mini-histogram";

/** Capitais e grandes cidades para acesso rápido (código IBGE). */
const QUICK = [
  "3550308", "4314902", "3304557", "1501402", "2611606", "2927408",
  "4106902", "1302603", "2304400", "3106200", "5300108",
];

function Tile({ metric, city, list }: { metric: Metric; city: Municipio; list: Municipio[] }) {
  const large = isLarge(city);
  const value = city[metric.key];
  const needsDrainage = metric.group === "drenagem" && !city.participa;

  const stats = useMemo(() => {
    const values = referenceValues(list, large, metric.key);
    const max = metric.max ?? Math.max(percentile(values, 0.95), 1);
    return { values, max, rank: value === null ? null : percentRank(values, value) };
  }, [list, large, metric, value]);

  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{metric.label}</p>
      {value === null || needsDrainage ? (
        <>
          <p className="mt-2 font-display text-3xl leading-none text-muted">sem dado</p>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            {needsDrainage
              ? "O município não respondeu ao módulo de drenagem em 2024."
              : "O município não informou este indicador."}
          </p>
        </>
      ) : (
        <>
          <p className="mt-2 font-display text-4xl leading-none">{metric.format(value)}</p>
          <p className="mt-1 text-xs text-muted">{metric.hint}</p>
          <MiniHistogram
            values={stats.values}
            value={value}
            max={stats.max}
            label={`${metric.label}: posição de ${city.nome} entre ${stats.values.length} municípios`}
          />
          {stats.rank !== null && (
            <p className="mt-2 text-xs text-muted">
              Acima de {Math.round(stats.rank)}% de {fmtInt(stats.values.length)}{" "}
              {large ? "grandes cidades" : "municípios menores"}
            </p>
          )}
        </>
      )}
    </div>
  );
}

function Details({ city, snis }: { city: Municipio; snis: Snis }) {
  const groups = [
    { id: "drenagem", title: "Drenagem e manejo de águas pluviais" },
    { id: "saneamento", title: "Água e esgoto" },
  ] as const;

  return (
    <>
      <div className="mt-10 max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{city.uf}</p>
        <h3 className="mt-3 font-display text-5xl leading-none sm:text-7xl">{city.nome}</h3>
        <p className="mt-5 text-muted">
          {city.pop !== null && `${fmtInt(city.pop)} habitantes · `}
          comparado com {isLarge(city) ? "as grandes cidades (100 mil habitantes ou mais)" : "os municípios menores (menos de 100 mil)"}
        </p>
      </div>
      {groups.map((group) => (
        <div key={group.id} className="mt-10">
          <h4 className="mb-4 text-sm font-medium">{group.title}</h4>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {METRICS.filter((m) => m.group === group.id).map((m) => (
              <Tile key={m.key} metric={m} city={city} list={snis.list} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

export function Brasil() {
  const [attempt, setAttempt] = useState(0);
  const [code, setCode] = useState("3550308");
  const [query, setQuery] = useState("");

  const load = useCallback(() => fetchSnis(), []);
  const remote = useRemote(`snis:${attempt}`, load);
  const snis = remote.status === "ready" ? remote.data : null;
  const city = snis?.byCode.get(code) ?? null;

  const results = useMemo(() => {
    const q = normalize(query);
    if (!snis || q.length < 2) return [];
    return snis.list
      .filter((m) => m.busca.includes(q))
      .sort(
        (a, b) =>
          Number(b.busca.startsWith(q)) - Number(a.busca.startsWith(q)) ||
          (b.pop ?? 0) - (a.pop ?? 0),
      )
      .slice(0, 8);
  }, [snis, query]);

  function pick(m: Municipio) {
    setCode(m.code);
    setQuery("");
  }

  return (
    <section id="brasil" className="border-t border-line py-24 sm:py-32">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
          04 — Brasil, por município
        </p>
        <h2 className="mt-4 max-w-3xl font-display text-4xl leading-tight sm:text-5xl">
          Os dados oficiais de <em>5.570 municípios.</em>
        </h2>
        <p className="mt-5 max-w-2xl leading-relaxed text-muted">
          Do SINISA, o sucessor do SNIS: quanto cada município tem de rede de drenagem, quanta gente
          sofre com enchentes, quanto gasta por habitante e como vai o saneamento.
        </p>

        <div className="relative mt-10 max-w-md">
          <label htmlFor="busca-municipio" className="sr-only">
            Buscar município
          </label>
          <input
            id="busca-municipio"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) pick(results[0]);
              if (e.key === "Escape") setQuery("");
            }}
            placeholder="Buscar município, por exemplo Recife"
            autoComplete="off"
            disabled={!snis}
            className="w-full rounded-full border border-line bg-surface px-5 py-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent disabled:opacity-50"
          />
          {results.length > 0 && (
            <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-line bg-background shadow-2xl shadow-black/50">
              {results.map((m) => (
                <li key={m.code}>
                  <button
                    type="button"
                    onClick={() => pick(m)}
                    className="flex w-full items-baseline justify-between gap-4 px-5 py-2.5 text-left text-sm transition-colors hover:bg-surface"
                  >
                    <span>
                      {m.nome} <span className="text-muted">· {m.uf}</span>
                    </span>
                    {m.pop !== null && <span className="text-xs text-muted">{fmtInt(m.pop)} hab.</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {snis && (
          <div
            role="group"
            aria-label="Cidades em destaque"
            className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {QUICK.map((c) => snis.byCode.get(c)).filter((m): m is Municipio => !!m).map((m) => (
              <button
                key={m.code}
                type="button"
                aria-pressed={m.code === code}
                onClick={() => pick(m)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${
                  m.code === code
                    ? "border-accent bg-accent text-[#04110f]"
                    : "border-line text-muted hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {m.nome}
              </button>
            ))}
          </div>
        )}

        {remote.status === "loading" && (
          <div className="mt-12 space-y-4">
            <Skeleton className="h-16 w-72" />
            <Skeleton className="h-40 w-full" />
          </div>
        )}
        {remote.status === "error" && (
          <div className="mt-10">
            <Failure
              message="Não foi possível carregar os dados do SINISA."
              onRetry={() => setAttempt((n) => n + 1)}
            />
          </div>
        )}
        {snis && city && <Details city={city} snis={snis} />}

        <p className="mt-12 max-w-3xl text-xs leading-relaxed text-muted">
          Fonte: SINISA, ano de referência {snis?.ano ?? 2024}, Ministério das Cidades. Cada
          município informa os próprios dados, então quem não respondeu aparece como &ldquo;sem
          dado&rdquo;, e isso não significa zero. Percentuais acima de 100% foram descartados como
          erro de preenchimento. A comparação é feita dentro do grupo de tamanho do município.
        </p>
      </div>
    </section>
  );
}
