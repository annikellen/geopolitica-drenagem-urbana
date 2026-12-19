"use client";

import { useMemo } from "react";
import { linearFit } from "@/lib/stats";
import type { Profiles } from "@/lib/worldbank";
import { Card, Skeleton } from "./card";

const W = 480;
const H = 320;
const PAD = { l: 44, r: 16, t: 14, b: 38 };
const X: [number, number] = [-1.2, 2.4];
const Y: [number, number] = [0, 100];

const sx = (v: number) => PAD.l + ((v - X[0]) / (X[1] - X[0])) * (W - PAD.l - PAD.r);
const sy = (v: number) => H - PAD.b - ((v - Y[0]) / (Y[1] - Y[0])) * (H - PAD.t - PAD.b);

export function ScatterCard({
  profiles,
  iso2,
}: {
  profiles: Profiles | null;
  iso2: string;
}) {
  const points = useMemo(() => {
    if (!profiles) return [];
    return Object.entries(profiles).flatMap(([code, p]) =>
      p.governance && p.sanitation
        ? [{ code, x: p.governance.value, y: p.sanitation.value }]
        : [],
    );
  }, [profiles]);

  const fit = useMemo(() => linearFit(points), [points]);
  const selected = points.find((p) => p.code === iso2);

  return (
    <Card
      title="Governança × saneamento"
      aside={
        fit && (
          <span className="font-mono text-xs text-accent">
            r = {fit.r.toFixed(2).replace(".", ",")}
          </span>
        )
      }
    >
      {profiles === null ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Gráfico de dispersão entre efetividade do governo e saneamento seguro por país"
            className="w-full"
          >
            {[0, 25, 50, 75, 100].map((t) => (
              <g key={t}>
                <line x1={PAD.l} x2={W - PAD.r} y1={sy(t)} y2={sy(t)} stroke="var(--line)" />
                <text x={PAD.l - 8} y={sy(t) + 3} textAnchor="end" fontSize={9} fill="var(--muted)">
                  {t}%
                </text>
              </g>
            ))}
            {[-1, 0, 1, 2].map((t) => (
              <text key={t} x={sx(t)} y={H - PAD.b + 16} textAnchor="middle" fontSize={9} fill="var(--muted)">
                {t > 0 ? `+${t}` : t}
              </text>
            ))}
            <text x={(PAD.l + W - PAD.r) / 2} y={H - 6} textAnchor="middle" fontSize={9} fill="var(--muted)">
              efetividade do governo (WGI) →
            </text>

            {fit && (
              <line
                x1={sx(X[0])}
                y1={sy(Math.min(100, Math.max(0, fit.slope * X[0] + fit.intercept)))}
                x2={sx(X[1])}
                y2={sy(Math.min(100, Math.max(0, fit.slope * X[1] + fit.intercept)))}
                stroke="var(--accent-soft)"
                strokeOpacity={0.5}
                strokeDasharray="4 4"
              />
            )}

            {points.map((p) => {
              const active = p.code === iso2;
              return (
                <g key={p.code}>
                  <title>{`${p.code}: governo ${p.x.toFixed(2)} · saneamento ${p.y.toFixed(0)}%`}</title>
                  <circle
                    cx={sx(p.x)}
                    cy={sy(p.y)}
                    r={active ? 6 : 3.5}
                    fill={active ? "var(--accent)" : "var(--foreground)"}
                    fillOpacity={active ? 1 : 0.5}
                  />
                  {active && (
                    <text x={sx(p.x) + 10} y={sy(p.y) + 3} fontSize={11} fontWeight={600} fill="var(--accent)">
                      {p.code}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            {selected
              ? "Cada ponto é um país. O destacado é o da cidade escolhida. "
              : "Este país não tem saneamento seguro publicado, então não aparece no gráfico. "}
            Correlação não é causalidade: renda e história institucional pesam nos dois eixos.
          </p>
        </>
      )}
    </Card>
  );
}
