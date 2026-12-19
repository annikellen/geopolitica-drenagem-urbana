// Confere o ponto interno de cada país (usado pela câmera do globo): ele tem de cair
// dentro de algum território do próprio país, inclusive nos que cruzam a linha de data.
//
// Uso: node scripts/verify-geo.mjs

import { readFileSync } from "node:fs";
import { interiorPoint, unwrapRing } from "../src/lib/geo.ts";

const geo = JSON.parse(readFileSync("public/data/paises.geojson", "utf8"));

function contains(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

let failures = 0;
const checked = [];
for (const f of geo.features) {
  const polygons = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const point = interiorPoint(polygons);
  const valid = Number.isFinite(point.lat) && Number.isFinite(point.lng) && Math.abs(point.lng) <= 180 && Math.abs(point.lat) <= 90;
  const inside = polygons.some((polygon) => {
    const ring = unwrapRing(polygon[0]);
    return [-360, 0, 360].some((shift) => contains(ring, point.lng + shift, point.lat));
  });
  checked.push(f.properties.iso2);
  if (!valid || !inside) {
    failures += 1;
    console.log(`FALHA ${f.properties.iso2} ${f.properties.nome}: ponto ${point.lat.toFixed(1)}, ${point.lng.toFixed(1)} válido=${valid} dentro=${inside}`);
  }
}

const show = (iso) => {
  const f = geo.features.find((x) => x.properties.iso2 === iso);
  const polygons = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const p = interiorPoint(polygons);
  return `${iso} (${p.lat.toFixed(1)}, ${p.lng.toFixed(1)})`;
};
console.log("Exemplos:", ["RU", "US", "NO", "JP", "CL", "FJ", "ID", "BR", "NZ"].map(show).join("  "));
console.log(`${checked.length} países verificados; ${failures} com ponto fora do território.`);
process.exit(failures ? 1 : 0);
