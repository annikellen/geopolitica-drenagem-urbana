import { cached, getJson } from "./http";

const BASE = "https://api.worldbank.org/v2";

export const INDICATORS = {
  sanitation: "SH.STA.SMSS.ZS",
  water: "SH.H2O.SMDW.ZS",
  urban: "SP.URB.TOTL.IN.ZS",
  slums: "EN.POP.SLUM.UR.ZS",
  gdp: "NY.GDP.PCAP.CD",
  governance: "GOV_WGI_GE.EST",
  stability: "GOV_WGI_PV.EST",
} as const;

export type IndicatorKey = keyof typeof INDICATORS;
export type Reading = { value: number; year: number };
export type CountryProfile = Partial<Record<IndicatorKey, Reading>>;
export type Profiles = Record<string, CountryProfile>;

type Row = {
  country: { id: string };
  date: string;
  value: number | null;
};

async function fetchIndicator(countries: string[], code: string) {
  const url = `${BASE}/country/${countries.join(";")}/indicator/${code}?format=json&mrnev=1&per_page=200`;
  const payload = await getJson<[unknown, Row[] | null]>(url);
  return payload[1] ?? [];
}

/** Última leitura disponível de cada indicador, por país (ISO 3166 alfa-2). */
export function fetchProfiles(countries: string[]): Promise<Profiles> {
  const key = `wb:${countries.join(",")}`;
  return cached(key, async () => {
    const keys = Object.keys(INDICATORS) as IndicatorKey[];
    const results = await Promise.all(
      keys.map((k) => fetchIndicator(countries, INDICATORS[k])),
    );
    const profiles: Profiles = {};
    keys.forEach((k, index) => {
      for (const row of results[index]) {
        if (row.value === null) continue;
        (profiles[row.country.id] ??= {})[k] = {
          value: row.value,
          year: Number(row.date),
        };
      }
    });
    return profiles;
  });
}
