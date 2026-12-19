"use client";

import { useCallback, useState } from "react";
import { ALL_COUNTRIES, CITIES } from "@/lib/cities";
import { useRemote } from "@/lib/use-remote";
import { fetchProfiles } from "@/lib/worldbank";
import { Failure } from "./card";
import { NewsCard } from "./news-card";
import { RainCard } from "./rain-card";
import { ScatterCard } from "./scatter-card";
import { StatGrid } from "./stat-grid";

export function Explorer() {
  const [cityId, setCityId] = useState(CITIES[0].id);
  const [attempt, setAttempt] = useState(0);
  const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];

  const load = useCallback(() => fetchProfiles(ALL_COUNTRIES), []);
  const remote = useRemote(`profiles:${attempt}`, load);
  const profiles = remote.status === "ready" ? remote.data : null;

  return (
    <section id="explorar" className="border-t border-line py-24 sm:py-32">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
          02 — Explorar
        </p>
        <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
          Escolha uma cidade.
        </h2>

        <div
          role="group"
          aria-label="Cidades"
          className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {CITIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={c.id === city.id}
              onClick={() => setCityId(c.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${
                c.id === city.id
                  ? "border-accent bg-accent text-[#04110f]"
                  : "border-line text-muted hover:border-foreground/40 hover:text-foreground"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="mt-12 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            {city.country}
          </p>
          <h3 className="mt-3 font-display text-5xl leading-none sm:text-7xl">
            {city.name}
          </h3>
          <p className="mt-5 text-lg leading-relaxed text-muted">{city.note}</p>
        </div>

        {remote.status === "error" && (
          <div className="mt-10">
            <Failure
              message="Não foi possível carregar os indicadores do Banco Mundial."
              onRetry={() => setAttempt((n) => n + 1)}
            />
          </div>
        )}

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="mb-3 text-xs text-muted">
              Indicadores nacionais: {city.country}
            </p>
            <StatGrid profiles={profiles} iso2={city.iso2} />
          </div>
          <div className="lg:col-span-5">
            <RainCard city={city} />
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <ScatterCard profiles={profiles} iso2={city.iso2} />
          <NewsCard city={city} />
        </div>
      </div>
    </section>
  );
}
