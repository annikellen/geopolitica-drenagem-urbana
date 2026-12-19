const PERIOD = 1200;

/** Cada camada tem número inteiro de ciclos por período, então o laço da animação é contínuo. */
const LAYERS = [
  { cycles: 1, amp: 26, y: 110, phase: 0, duration: 38, opacity: 0.6 },
  { cycles: 2, amp: 18, y: 155, phase: 1.2, duration: 52, opacity: 0.42 },
  { cycles: 3, amp: 14, y: 200, phase: 2.4, duration: 66, opacity: 0.3 },
  { cycles: 4, amp: 10, y: 245, phase: 0.6, duration: 82, opacity: 0.22 },
  { cycles: 5, amp: 8, y: 290, phase: 1.8, duration: 98, opacity: 0.15 },
];

function path({ cycles, amp, y, phase }: (typeof LAYERS)[number]) {
  const points: string[] = [];
  for (let x = 0; x <= PERIOD * 2; x += 20) {
    const angle = (x / PERIOD) * cycles * Math.PI * 2 + phase;
    points.push(`${x},${(y + Math.sin(angle) * amp).toFixed(1)}`);
  }
  return `M${points.join(" L")}`;
}

export function Waves() {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${PERIOD} 340`}
      preserveAspectRatio="none"
      className="fade-mask pointer-events-none absolute inset-x-0 bottom-0 h-[52%] w-full"
    >
      {LAYERS.map((layer) => (
        <g
          key={layer.cycles}
          className="wave"
          style={{ animationDuration: `${layer.duration}s` }}
        >
          <path
            d={path(layer)}
            fill="none"
            stroke="var(--accent)"
            strokeOpacity={layer.opacity}
            strokeWidth={1.2}
            vectorEffect="non-scaling-stroke"
          />
        </g>
      ))}
    </svg>
  );
}
