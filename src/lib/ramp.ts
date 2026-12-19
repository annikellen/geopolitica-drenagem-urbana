/** Rampa de cor do globo: azul-profundo → azul → turquesa. t vai de 0 a 1. */
const STOPS: [number, number, number][] = [
  [29, 59, 87],
  [59, 130, 182],
  [94, 234, 212],
];

export function rampColor(t: number) {
  const clamped = Math.min(1, Math.max(0, t));
  const scaled = clamped * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(scaled));
  const f = scaled - i;
  const [r, g, b] = STOPS[i].map((from, k) => Math.round(from + (STOPS[i + 1][k] - from) * f));
  return `rgb(${r}, ${g}, ${b})`;
}

export const RAMP_CSS = `linear-gradient(to right, ${[0, 0.5, 1].map(rampColor).join(", ")})`;

export const NO_DATA = "#2b3541";
/** Cores dos países selecionados: A em branco, B em âmbar. */
export const COLOR_A = "#e9eef2";
export const COLOR_B = "#f4b860";
