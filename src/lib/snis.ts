import { fmtBrl, fmtPct } from "./format";
import { cached, getJson } from "./http";

export type MetricKey =
  | "viasRede"
  | "risco"
  | "impacto"
  | "despesa"
  | "invest"
  | "agua"
  | "perdas"
  | "esgoto"
  | "esgTrat";

export type Metric = {
  key: MetricKey;
  label: string;
  hint: string;
  group: "drenagem" | "saneamento";
  format: (n: number) => string;
  /** Limite fixo do eixo do histograma; sem ele usa o percentil 95 do grupo. */
  max?: number;
};

export const METRICS: Metric[] = [
  { key: "viasRede", label: "Vias com rede pluvial", hint: "% das vias urbanas com rede subterrânea", group: "drenagem", format: fmtPct, max: 100 },
  { key: "risco", label: "Domicílios em risco de inundação", hint: "% dos domicílios urbanos", group: "drenagem", format: fmtPct },
  { key: "impacto", label: "População impactada por eventos", hint: "% da população, por enchente, alagamento ou deslizamento", group: "drenagem", format: fmtPct },
  { key: "despesa", label: "Despesa em drenagem", hint: "R$ por habitante ao ano", group: "drenagem", format: fmtBrl },
  { key: "invest", label: "Investimento em drenagem", hint: "R$ por habitante ao ano", group: "drenagem", format: fmtBrl },
  { key: "agua", label: "Atendimento com água", hint: "% da população com rede", group: "saneamento", format: fmtPct, max: 100 },
  { key: "perdas", label: "Perdas de água", hint: "% do volume na distribuição", group: "saneamento", format: fmtPct, max: 100 },
  { key: "esgoto", label: "Atendimento com esgoto", hint: "% da população com rede coletora", group: "saneamento", format: fmtPct, max: 100 },
  { key: "esgTrat", label: "Esgoto tratado", hint: "% do volume de água consumida", group: "saneamento", format: fmtPct, max: 100 },
];

export type Municipio = Record<MetricKey, number | null> & {
  code: string;
  nome: string;
  uf: string;
  pop: number | null;
  /** Respondeu ao módulo de drenagem em 2024. */
  participa: boolean;
  /** Nome + UF sem acento e em minúsculas, para busca. */
  busca: string;
};

export type Snis = {
  ano: number;
  list: Municipio[];
  byCode: Map<string, Municipio>;
};

type Raw = {
  ano: number;
  campos: string[];
  municipios: Record<string, (string | number | null)[]>;
};

export const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export function fetchSnis(): Promise<Snis> {
  return cached("snis", async () => {
    const raw = await getJson<Raw>("/data/snis-2024.json");
    const at = (name: string) => raw.campos.indexOf(name);
    const num = (row: (string | number | null)[], name: string) => {
      const v = row[at(name)];
      return typeof v === "number" ? v : null;
    };

    const list: Municipio[] = Object.entries(raw.municipios).map(([code, row]) => {
      const nome = String(row[at("nome")]);
      const uf = String(row[at("uf")]);
      const metrics = Object.fromEntries(
        METRICS.map((m) => [m.key, num(row, m.key)]),
      ) as Record<MetricKey, number | null>;
      return {
        ...metrics,
        code,
        nome,
        uf,
        pop: num(row, "pop"),
        participa: row[at("ap")] === 1,
        busca: normalize(`${nome} ${uf}`),
      };
    });

    return { ano: raw.ano, list, byCode: new Map(list.map((m) => [m.code, m])) };
  });
}

export const LARGE = 100_000;
export const isLarge = (m: Municipio) => (m.pop ?? 0) >= LARGE;

/** Valores do grupo de comparação (grandes cidades ou municípios menores) para uma métrica. */
export function referenceValues(list: Municipio[], large: boolean, key: MetricKey) {
  const values: number[] = [];
  for (const m of list) {
    const v = m[key];
    if (v !== null && isLarge(m) === large) values.push(v);
  }
  return values;
}

/** Parcela do grupo abaixo do valor (empates contam metade), de 0 a 100. */
export function percentRank(values: number[], value: number) {
  if (values.length === 0) return null;
  let below = 0;
  let equal = 0;
  for (const v of values) {
    if (v < value) below += 1;
    else if (v === value) equal += 1;
  }
  return ((below + equal / 2) / values.length) * 100;
}

export function percentile(values: number[], p: number) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))];
}
