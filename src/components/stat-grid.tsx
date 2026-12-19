import { average } from "@/lib/stats";
import { fmtInt, fmtPct, fmtScore } from "@/lib/format";
import type { IndicatorKey, Profiles } from "@/lib/worldbank";
import { Skeleton } from "./card";

type Spec = {
  key: IndicatorKey;
  label: string;
  format: (n: number) => string;
  /** Escala fixa para indicadores de governança (-2,5 a +2,5). */
  scale?: [number, number];
  /** Maior valor é pior? (ex.: população em favelas) */
  inverse?: boolean;
};

const SPECS: Spec[] = [
  { key: "sanitation", label: "Saneamento seguro", format: fmtPct },
  { key: "water", label: "Água potável segura", format: fmtPct },
  { key: "slums", label: "Urbanos em favelas", format: fmtPct, inverse: true },
  { key: "gdp", label: "PIB per capita (US$)", format: fmtInt },
  { key: "governance", label: "Efetividade do governo", format: fmtScore, scale: [-2.5, 2.5] },
  { key: "stability", label: "Estabilidade política", format: fmtScore, scale: [-2.5, 2.5] },
];

function Gauge({ value, scale }: { value: number; scale: [number, number] }) {
  const [min, max] = scale;
  const pos = Math.min(1, Math.max(0, (value - min) / (max - min))) * 100;
  return (
    <div aria-hidden className="relative mt-3 h-px w-full bg-line">
      <span className="absolute left-1/2 top-[-3px] h-[7px] w-px bg-muted/60" />
      <span
        className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
        style={{ left: `${pos}%` }}
      />
    </div>
  );
}

export function StatGrid({
  profiles,
  iso2,
}: {
  profiles: Profiles | null;
  iso2: string;
}) {
  const profile = profiles?.[iso2];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
      {SPECS.map((spec) => {
        const reading = profile?.[spec.key];
        const peers = profiles
          ? Object.values(profiles)
              .map((p) => p[spec.key]?.value)
              .filter((v): v is number => v !== undefined)
          : [];
        const mean = average(peers);

        return (
          <div key={spec.key} className="bg-background p-4 sm:p-5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              {spec.label}
            </dt>
            {profiles === null ? (
              <>
                <Skeleton className="mt-3 h-9 w-24" />
                <Skeleton className="mt-3 h-3 w-28" />
              </>
            ) : reading ? (
              <>
                <dd className="mt-2 font-display text-4xl leading-none sm:text-5xl">
                  {spec.format(reading.value)}
                </dd>
                {spec.scale && <Gauge value={reading.value} scale={spec.scale} />}
                <p className="mt-3 text-xs text-muted">
                  {reading.year}
                  {mean !== null && ` · média do conjunto ${spec.format(mean)}`}
                </p>
              </>
            ) : (
              <>
                <dd className="mt-2 font-display text-3xl leading-none text-muted">
                  sem dado
                </dd>
                <p className="mt-3 text-xs text-muted">
                  O Banco Mundial não publica este indicador para o país.
                </p>
              </>
            )}
          </div>
        );
      })}
    </dl>
  );
}
