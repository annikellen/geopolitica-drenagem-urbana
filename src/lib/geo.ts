export type Position = number[];
export type Ring = Position[];

/**
 * Desenrola as longitudes de um anel para ficarem contínuas: um país que cruza
 * a linha de data (Rússia, Fiji, Estados Unidos) passa a ter longitudes além de ±180
 * em vez de um salto de 360°.
 */
export function unwrapRing(ring: Ring): Ring {
  const out: Ring = [];
  let offset = 0;
  let previous: number | null = null;
  for (const [lng, lat] of ring) {
    if (previous !== null) {
      if (lng + offset - previous > 180) offset -= 360;
      else if (lng + offset - previous < -180) offset += 360;
    }
    const value = lng + offset;
    out.push([value, lat]);
    previous = value;
  }
  return out;
}

function planarArea(ring: Ring) {
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i += 1) {
    sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(sum) / 2;
}

function contains(ring: Ring, x: number, y: number) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const wrapLng = (lng: number) => ((((lng + 180) % 360) + 360) % 360) - 180;

/**
 * Um ponto bem dentro do país, para a câmera e para os testes de clique.
 * O centro da caixa cai fora de países compridos ou de arquipélagos (Noruega, Japão, Chile),
 * então procura, numa grade sobre o maior território, o ponto interno mais longe da borda.
 */
export function interiorPoint(polygons: Position[][][]) {
  let best: { ring: Ring; area: number } | null = null;
  for (const polygon of polygons) {
    const ring = polygon[0] ? unwrapRing(polygon[0]) : null;
    if (!ring || ring.length < 4) continue;
    const area = planarArea(ring);
    if (!best || area > best.area) best = { ring, area };
  }
  if (!best) return { lat: 0, lng: 0 };

  const { ring } = best;
  const lngs = ring.map((p) => p[0]);
  const lats = ring.map((p) => p[1]);
  const [west, east] = [Math.min(...lngs), Math.max(...lngs)];
  const [south, north] = [Math.min(...lats), Math.max(...lats)];
  const squeeze = Math.max(0.2, Math.cos((((south + north) / 2) * Math.PI) / 180));

  const steps = 24;
  let found: { lat: number; lng: number; clearance: number } | null = null;
  for (let i = 0; i <= steps; i += 1) {
    for (let j = 0; j <= steps; j += 1) {
      const x = west + ((east - west) * i) / steps;
      const y = south + ((north - south) * j) / steps;
      if (!contains(ring, x, y)) continue;
      let clearance = Infinity;
      for (const [rx, ry] of ring) {
        const d = ((rx - x) * squeeze) ** 2 + (ry - y) ** 2;
        if (d < clearance) clearance = d;
      }
      if (!found || clearance > found.clearance) found = { lat: y, lng: x, clearance };
    }
  }
  if (found) return { lat: found.lat, lng: wrapLng(found.lng) };
  // Território estreito demais para a grade: cai para o centro da caixa.
  return { lat: (south + north) / 2, lng: wrapLng((west + east) / 2) };
}
