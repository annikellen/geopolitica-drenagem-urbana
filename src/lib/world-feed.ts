import { cacheLife } from "next/cache";
import { INDICATORS, type IndicatorId } from "./world";

/** Para cada indicador, ISO2 → [valor, ano]. */
export type WorldValues = Record<IndicatorId, Record<string, [number, number]>>;

type Row = { country: { id: string }; date: string; value: number | null };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchIndicator(code: string): Promise<Row[]> {
  const url = `https://api.worldbank.org/v2/country/all/indicator/${code}?format=json&mrnev=1&per_page=400`;
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as [unknown, Row[] | null];
      if (!Array.isArray(payload[1])) throw new Error("resposta sem dados");
      return payload[1];
    } catch (error) {
      lastError = error;
      await sleep(500 * (attempt + 1));
    }
  }
  throw new Error(`Banco Mundial (${code}): ${String(lastError)}`);
}

/**
 * Lê os indicadores do Banco Mundial no servidor, poucos por vez, e guarda o
 * resultado por um dia: doze consultas simultâneas do navegador eram recusadas
 * pela API (sem CORS na resposta de erro).
 */
export async function loadWorldValues(): Promise<WorldValues> {
  "use cache";
  cacheLife("days");

  const out = {} as WorldValues;
  const queue = [...INDICATORS];
  const workers = Array.from({ length: 3 }, async () => {
    for (let indicator = queue.shift(); indicator; indicator = queue.shift()) {
      const rows = await fetchIndicator(indicator.code);
      const values: Record<string, [number, number]> = {};
      for (const row of rows) {
        if (row.value !== null) values[row.country.id] = [row.value, Number(row.date)];
      }
      out[indicator.id] = values;
    }
  });
  await Promise.all(workers);
  return out;
}
