// Confere os dados que alimentam o globo contra um servidor em execução.
//
// Uso: node scripts/verify-world.mjs [url-base]      (padrão: http://localhost:3100)
//
// Sai com código 1 se qualquer verificação falhar.

const base = process.argv[2] ?? "http://localhost:3100";
let failures = 0;
const ok = (cond, msg) => {
  if (!cond) failures += 1;
  console.log(`${cond ? "  ok " : "FALHA"}  ${msg}`);
};

const get = async (path) => {
  const response = await fetch(base + path);
  return { status: response.status, body: await response.json() };
};

// Faixa plausível de cada indicador (valores fora disso indicam coluna errada ou unidade trocada).
const RANGES = {
  governance: [-2.5, 2.5],
  stability: [-3, 2.5],
  law: [-2.5, 2.5],
  corruption: [-2.5, 2.5],
  military: [0, 40],
  sanitation: [0, 100],
  water: [0, 100],
  stress: [0, 5000], // pode passar de 100 em países que retiram mais do que renovam
  freshwater: [0, 700000],
  gdp: [100, 400000],
  aid: [-5, 100],
  pop: [1000, 1.6e9],
};
// Valores de referência conhecidos (ordem de grandeza), para pegar país trocado.
const KNOWN = [
  ["BR", "pop", 2.0e8, 2.3e8],
  ["CN", "pop", 1.3e9, 1.5e9],
  ["IN", "pop", 1.3e9, 1.6e9],
  ["US", "gdp", 60000, 120000],
  ["NL", "sanitation", 90, 100],
  ["SA", "stress", 500, 5000],
  ["IS", "freshwater", 300000, 700000],
  ["CH", "governance", 1.5, 2.5],
  ["SO", "governance", -2.5, -1.5],
];
const IDS = Object.keys(RANGES);

const geo = (await get("/data/paises.geojson")).body;
const world = await get("/api/world");
ok(world.status === 200, `/api/world responde 200 (${world.status})`);

const isos = geo.features.map((f) => f.properties.iso2);
ok(geo.features.length >= 170, `contornos: ${geo.features.length} países`);
ok(new Set(isos).size === isos.length, "nenhum código ISO repetido nos contornos");
ok(isos.every((c) => /^[A-Z]{2}$/.test(c)), "todos os códigos têm 2 letras maiúsculas");

for (const f of geo.features) {
  const polygons = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const ring = polygons[0]?.[0] ?? [];
  const valid =
    ring.length >= 4 &&
    ring.every(([lng, lat]) => lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90);
  if (!valid) ok(false, `contorno inválido: ${f.properties.iso2}`);
}

const regionNames = new Intl.DisplayNames(["pt-BR"], { type: "region" });
const unnamed = isos.filter((c) => !regionNames.of(c) || regionNames.of(c) === c);
ok(unnamed.length === 0, `todo país tem nome em português (sem nome: ${unnamed.join(", ") || "nenhum"})`);

const data = world.body;
ok(IDS.every((id) => data[id]), "os 12 indicadores vieram");

for (const id of IDS) {
  const entries = Object.entries(data[id] ?? {}).filter(([iso]) => isos.includes(iso));
  const [lo, hi] = RANGES[id];
  const bad = entries.filter(([, [v]]) => typeof v !== "number" || Number.isNaN(v) || v < lo || v > hi);
  const years = entries.map(([, [, y]]) => y);
  const old = entries.filter(([, [, y]]) => y < new Date().getFullYear() - 12).length;
  ok(
    entries.length >= 100 && bad.length === 0,
    `${id.padEnd(11)} ${String(entries.length).padStart(3)} países com dado; fora da faixa: ${bad.map(([c, [v]]) => `${c}=${v}`).join(" ") || "nenhum"}; anos ${Math.min(...years)}–${Math.max(...years)}; mais de 12 anos: ${old}`,
  );
}

for (const [iso, id, min, max] of KNOWN) {
  const v = data[id]?.[iso]?.[0];
  ok(v !== undefined && v >= min && v <= max, `${iso} ${id} = ${v} (esperado entre ${min} e ${max})`);
}

const withNothing = isos.filter((c) => IDS.every((id) => !data[id]?.[c]));
console.log(`\n  info  países do mapa sem nenhum indicador: ${withNothing.length} (${withNothing.join(", ") || "nenhum"})`);
ok(withNothing.length <= 10, "poucos países do mapa ficam totalmente vazios");

console.log(failures ? `\n${failures} verificação(ões) falharam.` : "\nTodas as verificações passaram.");
process.exit(failures ? 1 : 0);
