const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const signed = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
});

const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

export const fmtCompact = (n: number) => compact.format(n);
export const fmtPct = (n: number) => `${number.format(n)}%`;
export const fmtInt = (n: number) => integer.format(n);
export const fmtMm = (n: number) => `${integer.format(n)} mm`;
export const fmtScore = (n: number) => signed.format(n);
export const fmtUsd = (n: number) => `US$ ${integer.format(n)}`;
export const fmtBrl = (n: number) => `R$ ${n >= 10 ? integer.format(n) : number.format(n)}`;

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "2026-03" → "mar" */
export function fmtMonth(yyyyMm: string) {
  const [year, month] = yyyyMm.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1))
    .toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" })
    .replace(".", "");
}
