import type { Feature, Geometry } from "geojson";
import { fmtCompact, fmtInt, fmtPct, fmtScore } from "./format";
import { cached, getJson } from "./http";
import { percentRank } from "./stats";

export type IndicatorId =
  | "governance"
  | "stability"
  | "law"
  | "corruption"
  | "military"
  | "sanitation"
  | "water"
  | "stress"
  | "freshwater"
  | "gdp"
  | "aid"
  | "pop";

export type Group = "poder" | "agua" | "economia";

export type Indicator = {
  id: IndicatorId;
  /** Código no Banco Mundial. */
  code: string;
  label: string;
  /** Texto curto que explica a unidade. */
  hint: string;
  group: Group;
  format: (n: number) => string;
  /** 1: mais é melhor; -1: mais é pior; 0: não há lado melhor (só contexto). */
  direction: 1 | -1 | 0;
  /** Aparece como camada de cor no globo. */
  layer: boolean;
};

export const GROUPS: { id: Group; title: string }[] = [
  { id: "poder", title: "Poder e governança" },
  { id: "agua", title: "Água e saneamento" },
  { id: "economia", title: "Economia e dependência" },
];

export const INDICATORS: Indicator[] = [
  { id: "governance", code: "GOV_WGI_GE.EST", label: "Efetividade do governo", hint: "índice de -2,5 a +2,5", group: "poder", format: fmtScore, direction: 1, layer: true },
  { id: "stability", code: "GOV_WGI_PV.EST", label: "Estabilidade política", hint: "índice de -2,5 a +2,5", group: "poder", format: fmtScore, direction: 1, layer: true },
  { id: "law", code: "GOV_WGI_RL.EST", label: "Estado de direito", hint: "índice de -2,5 a +2,5", group: "poder", format: fmtScore, direction: 1, layer: false },
  { id: "corruption", code: "GOV_WGI_CC.EST", label: "Controle da corrupção", hint: "índice de -2,5 a +2,5", group: "poder", format: fmtScore, direction: 1, layer: false },
  { id: "military", code: "MS.MIL.XPND.GD.ZS", label: "Gasto militar", hint: "% do PIB", group: "poder", format: fmtPct, direction: 0, layer: true },
  { id: "sanitation", code: "SH.STA.SMSS.ZS", label: "Saneamento seguro", hint: "% da população", group: "agua", format: fmtPct, direction: 1, layer: true },
  { id: "water", code: "SH.H2O.SMDW.ZS", label: "Água potável segura", hint: "% da população", group: "agua", format: fmtPct, direction: 1, layer: true },
  { id: "stress", code: "ER.H2O.FWST.ZS", label: "Estresse hídrico", hint: "% da água doce disponível que é retirada", group: "agua", format: fmtPct, direction: -1, layer: true },
  { id: "freshwater", code: "ER.H2O.INTR.PC", label: "Água doce interna", hint: "m³ por habitante ao ano", group: "agua", format: fmtInt, direction: 1, layer: false },
  { id: "gdp", code: "NY.GDP.PCAP.CD", label: "PIB per capita", hint: "US$ correntes", group: "economia", format: fmtInt, direction: 1, layer: true },
  { id: "aid", code: "DT.ODA.ODAT.GN.ZS", label: "Dependência de ajuda externa", hint: "ajuda oficial recebida, % da renda nacional", group: "economia", format: fmtPct, direction: 0, layer: true },
  { id: "pop", code: "SP.POP.TOTL", label: "População", hint: "habitantes", group: "economia", format: fmtCompact, direction: 0, layer: false },
];

export type Reading = { value: number; year: number };

export type CountryProps = { iso2: string; nome: string };
export type CountryFeature = Feature<Geometry, CountryProps>;

export type Country = {
  iso2: string;
  nome: string;
  feature: CountryFeature;
  center: { lat: number; lng: number };
  values: Partial<Record<IndicatorId, Reading>>;
};

export type World = {
  features: CountryFeature[];
  byIso: Map<string, Country>;
  /** Valores de cada indicador, em ordem crescente, para calcular posições. */
  sorted: Record<IndicatorId, number[]>;
};

const regionNames = (() => {
  try {
    return new Intl.DisplayNames(["pt-BR"], { type: "region" });
  } catch {
    return null;
  }
})();

function portugueseName(iso2: string, fallback: string) {
  try {
    const name = regionNames?.of(iso2);
    return name && name !== iso2 ? name : fallback;
  } catch {
    return fallback;
  }
}

/** Centro da caixa do maior polígono do país, para a câmera do globo. */
function centerOf(geometry: Geometry) {
  const polygons =
    geometry.type === "Polygon"
      ? [geometry.coordinates]
      : geometry.type === "MultiPolygon"
        ? geometry.coordinates
        : [];
  let best = { area: -1, lat: 0, lng: 0 };
  for (const polygon of polygons) {
    const ring = polygon[0];
    if (!ring?.length) continue;
    const lngs = ring.map((p) => p[0]);
    const lats = ring.map((p) => p[1]);
    const [west, east] = [Math.min(...lngs), Math.max(...lngs)];
    const [south, north] = [Math.min(...lats), Math.max(...lats)];
    const area = (east - west) * (north - south);
    if (area > best.area) best = { area, lat: (south + north) / 2, lng: (west + east) / 2 };
  }
  return { lat: best.lat, lng: best.lng };
}

export function fetchWorld(): Promise<World> {
  return cached("world", async () => {
    const [geo, values] = await Promise.all([
      getJson<{ features: CountryFeature[] }>("/data/paises.geojson"),
      getJson<Record<IndicatorId, Record<string, [number, number]>>>("/api/world"),
    ]);

    const byIso = new Map<string, Country>();
    for (const feature of geo.features) {
      const { iso2, nome } = feature.properties;
      byIso.set(iso2, {
        iso2,
        nome: portugueseName(iso2, nome),
        feature,
        center: centerOf(feature.geometry),
        values: {},
      });
    }

    const sorted = Object.fromEntries(INDICATORS.map((i) => [i.id, [] as number[]])) as Record<IndicatorId, number[]>;
    for (const indicator of INDICATORS) {
      for (const [iso2, [value, year]] of Object.entries(values[indicator.id] ?? {})) {
        const country = byIso.get(iso2);
        if (!country) continue;
        country.values[indicator.id] = { value, year };
        sorted[indicator.id].push(value);
      }
      sorted[indicator.id].sort((a, b) => a - b);
    }

    return { features: geo.features, byIso, sorted };
  });
}

/** Posição do país entre os demais (0 a 100) em um indicador, ou null sem dado. */
export function rankOf(world: World, country: Country, id: IndicatorId) {
  const reading = country.values[id];
  return reading ? percentRank(world.sorted[id], reading.value) : null;
}

/** Quão bem o país está no indicador (0 a 100), já considerando o lado melhor. Null se não há lado melhor. */
export function standing(world: World, country: Country, indicator: Indicator) {
  if (indicator.direction === 0) return null;
  const rank = rankOf(world, country, indicator.id);
  if (rank === null) return null;
  return indicator.direction === 1 ? rank : 100 - rank;
}
