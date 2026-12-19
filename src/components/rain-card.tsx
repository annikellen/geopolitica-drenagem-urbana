"use client";

import { useCallback, useState } from "react";
import type { City } from "@/lib/cities";
import { fmtDate, fmtInt, fmtMm, fmtMonth } from "@/lib/format";
import { fetchRain, type RainSummary } from "@/lib/openmeteo";
import { useRemote } from "@/lib/use-remote";
import { Card, Failure, Skeleton } from "./card";

function Bars({ rain, city }: { rain: RainSummary; city: string }) {
  const W = 360;
  const H = 150;
  const max = Math.max(...rain.months.map((m) => m.total), 1);
  const slot = W / rain.months.length;
  const wettest = rain.months.reduce((a, b) => (b.total > a.total ? b : a));

  return (
    <svg
      viewBox={`0 0 ${W} ${H + 20}`}
      role="img"
      aria-label={`Chuva mensal em ${city} nos últimos 12 meses completos`}
      className="w-full"
    >
      {rain.months.map((m, i) => {
        const h = Math.max(1.5, (m.total / max) * H);
        const isPeak = m === wettest;
        return (
          <g key={m.month}>
            <title>{`${fmtMonth(m.month)}: ${fmtMm(m.total)}`}</title>
            <rect
              x={i * slot + slot * 0.18}
              y={H - h}
              width={slot * 0.64}
              height={h}
              rx={2}
              fill={isPeak ? "var(--accent)" : "var(--accent-soft)"}
              fillOpacity={isPeak ? 0.95 : 0.45}
            />
            <text
              x={i * slot + slot / 2}
              y={H + 14}
              textAnchor="middle"
              fontSize={9}
              fill="var(--muted)"
            >
              {fmtMonth(m.month)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function RainCard({ city }: { city: City }) {
  const [attempt, setAttempt] = useState(0);
  const load = useCallback(() => fetchRain(city.lat, city.lon), [city]);
  const rain = useRemote(`${city.id}:${attempt}`, load);

  return (
    <Card title="Chuva · 12 meses" aside={<span className="text-xs text-muted">mm por mês</span>}>
      {rain.status === "loading" && (
        <>
          <Skeleton className="h-40 w-full" />
          <Skeleton className="mt-5 h-10 w-full" />
        </>
      )}
      {rain.status === "error" && (
        <Failure
          message="Não foi possível carregar a chuva agora."
          onRetry={() => setAttempt((n) => n + 1)}
        />
      )}
      {rain.status === "ready" && (
        <>
          <Bars rain={rain.data} city={city.name} />
          <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-line pt-4 text-sm">
            <div>
              <dt className="text-xs text-muted">Total</dt>
              <dd className="mt-1 font-display text-2xl">{fmtMm(rain.data.total)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Pico em 24 h</dt>
              <dd className="mt-1 font-display text-2xl">{fmtMm(rain.data.peak.mm)}</dd>
              <dd className="text-xs text-muted">{fmtDate(rain.data.peak.date)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Dias ≥ 50 mm</dt>
              <dd className="mt-1 font-display text-2xl">{fmtInt(rain.data.heavyDays)}</dd>
            </div>
          </dl>
        </>
      )}
    </Card>
  );
}
