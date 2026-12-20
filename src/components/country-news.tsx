"use client";

import { useCallback, useState } from "react";
import { fetchCountryNews, type Topic } from "@/lib/news";
import { COLOR_A, COLOR_B } from "@/lib/ramp";
import { useRemote } from "@/lib/use-remote";
import type { Country } from "@/lib/world";
import { NewsBody, TopicToggle } from "./news-card";

/** Manchetes do país (ou de um dos dois, quando se compara), dentro do painel do globo. */
export function CountryNews({ countries }: { countries: Country[] }) {
  const [topic, setTopic] = useState<Topic>("drenagem");
  const [chosen, setChosen] = useState(0);
  const [attempt, setAttempt] = useState(0);

  const index = Math.min(chosen, countries.length - 1);
  const country = countries[index];
  const load = useCallback(() => fetchCountryNews(country.iso2, topic), [country.iso2, topic]);
  const news = useRemote(`${country.iso2}:${topic}:${attempt}`, load);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Notícias</p>
        <TopicToggle topic={topic} onChange={setTopic} />
      </div>

      {countries.length > 1 && (
        <div role="group" aria-label="País das notícias" className="mt-3 flex gap-2">
          {countries.map((c, i) => (
            <button
              key={c.iso2}
              type="button"
              aria-pressed={i === index}
              onClick={() => setChosen(i)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition-colors ${
                i === index
                  ? "border-foreground/50 text-foreground"
                  : "border-line text-muted hover:text-foreground"
              }`}
            >
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ background: i === 0 ? COLOR_A : COLOR_B }}
              />
              {c.nome}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4">
        <NewsBody news={news} onRetry={() => setAttempt((n) => n + 1)} />
      </div>
      <p className="mt-3 text-xs text-muted">
        Busca no Google Notícias pelo nome do país. Pode trazer ruído; os links abrem a matéria no
        veículo original.
      </p>
    </div>
  );
}
