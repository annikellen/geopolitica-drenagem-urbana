const BINS = 24;
const W = 160;
const H = 34;

/** Histograma pequeno do grupo de comparação, com o município marcado. Valores acima de `max` caem na última faixa. */
export function MiniHistogram({
  values,
  value,
  max,
  label,
}: {
  values: number[];
  value: number;
  max: number;
  label: string;
}) {
  const counts = new Array<number>(BINS).fill(0);
  for (const v of values) {
    const bin = Math.floor((Math.min(Math.max(v, 0), max) / max) * BINS);
    counts[Math.min(BINS - 1, bin)] += 1;
  }
  // Raiz quadrada evita que o pico de municípios com valor zero esmague o resto.
  const heights = counts.map((c) => Math.sqrt(c));
  const peak = Math.max(...heights, 1);
  const bar = W / BINS;
  const marker = Math.min(1, Math.max(0, value / max)) * W;

  return (
    <svg
      viewBox={`0 0 ${W} ${H + 4}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      className="mt-3 h-10 w-full"
    >
      {heights.map((h, i) => (
        <rect
          key={i}
          x={i * bar + 0.6}
          y={H - (h / peak) * H}
          width={bar - 1.2}
          height={(h / peak) * H}
          rx={1}
          fill="var(--accent-soft)"
          fillOpacity={0.4}
        />
      ))}
      <line
        x1={marker}
        x2={marker}
        y1={0}
        y2={H + 2}
        stroke="var(--accent)"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
      <line x1={0} x2={W} y1={H + 1} y2={H + 1} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
