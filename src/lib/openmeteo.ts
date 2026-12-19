import { cached, getJson } from "./http";

export type MonthRain = { month: string; total: number; peak: number };

export type RainSummary = {
  months: MonthRain[];
  /** Maior chuva em 24 h no período. */
  peak: { mm: number; date: string };
  /** Dias com 50 mm ou mais (chuva que costuma saturar a microdrenagem). */
  heavyDays: number;
  total: number;
};

type Archive = { daily: { time: string[]; precipitation_sum: (number | null)[] } };

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Últimos 12 meses completos: do dia 1 de 12 meses atrás ao último dia do mês passado. */
function window12() {
  const now = new Date();
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0));
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 11, 1));
  return { start: iso(start), end: iso(end) };
}

export function fetchRain(lat: number, lon: number): Promise<RainSummary> {
  const { start, end } = window12();
  return cached(`rain:${lat},${lon}:${end}`, async () => {
    const url =
      `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}` +
      `&start_date=${start}&end_date=${end}&daily=precipitation_sum&timezone=UTC`;
    const { daily } = await getJson<Archive>(url);

    const byMonth = new Map<string, MonthRain>();
    let peak = { mm: 0, date: start };
    let heavyDays = 0;
    let total = 0;

    daily.time.forEach((date, i) => {
      const mm = daily.precipitation_sum[i] ?? 0;
      const month = date.slice(0, 7);
      const entry = byMonth.get(month) ?? { month, total: 0, peak: 0 };
      entry.total += mm;
      entry.peak = Math.max(entry.peak, mm);
      byMonth.set(month, entry);
      total += mm;
      if (mm >= 50) heavyDays += 1;
      if (mm > peak.mm) peak = { mm, date };
    });

    return { months: [...byMonth.values()], peak, heavyDays, total };
  });
}
