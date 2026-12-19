// Gera public/data/paises.geojson: contornos dos países (Natural Earth 1:110m, via world-atlas)
// com o código ISO alfa-2, que é o mesmo identificador usado pelo Banco Mundial.
//
// Uso (na raiz do projeto): node scripts/build-world.mjs

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import countries from "i18n-iso-countries";
import { feature } from "topojson-client";

const topology = JSON.parse(readFileSync("node_modules/world-atlas/countries-110m.json", "utf8"));
const collection = feature(topology, topology.objects.countries);

// Sem código numérico no Natural Earth, mas com código no Banco Mundial.
const BY_NAME = { Kosovo: "XK" };
const SKIP_ID = new Set(["010"]); // Antártida

const round = (coords) =>
  typeof coords[0] === "number"
    ? coords.map((n) => Math.round(n * 100) / 100)
    : coords.map(round);

const features = [];
const dropped = [];
for (const f of collection.features) {
  const name = f.properties.name;
  const id = f.id === undefined ? undefined : String(f.id).padStart(3, "0");
  const iso2 = (id && !SKIP_ID.has(id) && countries.numericToAlpha2(id)) || BY_NAME[name];
  if (!iso2) {
    dropped.push(name);
    continue;
  }
  features.push({
    type: "Feature",
    properties: { iso2, nome: name },
    geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) },
  });
}

mkdirSync("public/data", { recursive: true });
writeFileSync("public/data/paises.geojson", JSON.stringify({ type: "FeatureCollection", features }));
console.log(`Países: ${features.length}. Sem código ISO (ignorados): ${dropped.join(", ") || "nenhum"}`);
