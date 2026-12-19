// Gera public/data/snis-2024.json a partir das planilhas oficiais do SINISA 2024.
//
// Uso:
//   node scripts/build-snis.mjs --ap <Indicadores_AP2024.xlsx> \
//     --agua <SINISA_AGUA_Indicadores_Base Municipal_2024.xlsx> \
//     --esgoto <SINISA_ESGOTO_Indicadores_Base Municipal_2024.xlsx> \
//     --out public/data/snis-2024.json
//
// As planilhas vêm de https://www.gov.br/cidades (SINISA, ano de referência 2024).
// Elas não ficam no repositório: baixe, aponte os caminhos e rode o script.

import ExcelJS from "exceljs";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const args = {};
for (let i = 2; i < process.argv.length; i += 2) {
  args[process.argv[i].replace(/^--/, "")] = process.argv[i + 1];
}
for (const key of ["ap", "agua", "esgoto", "out"]) {
  if (!args[key]) {
    console.error(`Falta o argumento --${key}`);
    process.exit(1);
  }
}

const CODE = /^[A-Z]{3,4}\d{4}$/;

const text = (v) => {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    return String(v.result ?? v.text ?? v.richText?.map((r) => r.text).join("") ?? "");
  }
  return String(v);
};

function number(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "object" && v !== null && typeof v.result === "number") return v.result;
  const s = text(v).trim().replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null; // "Não Calc.- Div/0" etc. viram null
}

/** Lê a planilha e devolve linhas de dados, o mapa código→coluna e os nomes das colunas. */
async function load(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.worksheets[0];

  let codeRow = 0;
  for (let r = 1; r <= 20 && !codeRow; r++) {
    const hits = ws.getRow(r).values.slice(1).filter((v) => CODE.test(text(v).trim())).length;
    if (hits >= 5) codeRow = r;
  }
  if (!codeRow) throw new Error(`Linha de códigos não encontrada em ${file}`);

  const columns = new Map();
  const names = new Map();
  ws.getRow(codeRow).values.slice(1).forEach((v, i) => {
    const code = text(v).trim();
    if (!CODE.test(code)) return;
    columns.set(code, i);
    const label = [codeRow - 2, codeRow - 3]
      .map((r) => text(ws.getRow(r).values.slice(1)[i]).replace(/\s+/g, " ").trim())
      .find((t) => t.length > 12 && !CODE.test(t));
    names.set(code, label ?? "?");
  });

  const rows = [];
  for (let r = codeRow + 1; r <= ws.rowCount; r++) {
    const values = ws.getRow(r).values.slice(1);
    const ibge = text(values[0]).trim();
    if (/^\d{7}$/.test(ibge)) rows.push({ ibge, values });
  }
  return { rows, columns, names };
}

const [ap, agua, esgoto] = await Promise.all([load(args.ap), load(args.agua), load(args.esgoto)]);

// Campos finais, na ordem em que viram arrays no JSON.
const WANTED = {
  viasPav: [ap, "IAP0001"],
  viasRede: [ap, "IAP0002"],
  risco: [ap, "IGR0001"],
  impacto: [ap, "IGR0002"],
  despesa: [ap, "IFD0008"],
  invest: [ap, "IFD0010"],
  agua: [agua, "IAG0001"],
  perdas: [agua, "IAG2013"],
  esgoto: [esgoto, "IES0001"],
  esgTrat: [esgoto, "IES2003"],
};

console.log("Conferência dos campos escolhidos:");
for (const [field, [sheet, code]] of Object.entries(WANTED)) {
  if (!sheet.columns.has(code)) throw new Error(`Código ${code} ausente`);
  console.log(`  ${field.padEnd(9)} ${code}  ${sheet.names.get(code)}`);
}

const col = (sheet, code) => sheet.columns.get(code);

/** A base municipal de 2024 traz uma linha por município. Se isso mudar, o script para em vez de escolher às cegas. */
function indexByCity(sheet, label) {
  const byCity = new Map();
  for (const row of sheet.rows) {
    if (byCity.has(row.ibge)) {
      throw new Error(`${label}: município ${row.ibge} aparece em mais de uma linha (vários prestadores).`);
    }
    byCity.set(row.ibge, row);
  }
  return byCity;
}

const aguaByCity = indexByCity(agua, "água");
const esgotoByCity = indexByCity(esgoto, "esgoto");

/** Indicadores de parcela (% de pessoas, domicílios ou vias) não passam de 100; acima disso é erro de preenchimento. */
const SHARE = new Set(["viasPav", "viasRede", "risco", "impacto", "agua", "esgoto"]);
let discarded = 0;

const FIELDS = ["nome", "uf", "pop", "ap", ...Object.keys(WANTED)];
const round = (n) => (n === null ? null : Math.round(n * 100) / 100);

const municipios = {};
for (const row of ap.rows) {
  const v = row.values;
  const record = [
    text(v[1]).trim(),
    text(v[2]).trim(),
    number(v[9]),
    text(v[12]).trim() === "Participante" ? 1 : 0,
  ];
  for (const [field, [sheet, code]] of Object.entries(WANTED)) {
    let values;
    if (sheet === ap) values = v;
    else if (sheet === agua) values = aguaByCity.get(row.ibge)?.values;
    else values = esgotoByCity.get(row.ibge)?.values;
    let value = values ? round(number(values[col(sheet, code)])) : null;
    if (value !== null && SHARE.has(field) && value > 100) {
      value = null;
      discarded += 1;
    }
    record.push(value);
  }
  municipios[row.ibge] = record;
}

const out = {
  ano: 2024,
  fonte: "SINISA (Ministério das Cidades), ano de referência 2024",
  campos: FIELDS,
  municipios,
};

mkdirSync(dirname(args.out), { recursive: true });
writeFileSync(args.out, JSON.stringify(out));

const all = Object.values(municipios);
const has = (name) => all.filter((r) => r[FIELDS.indexOf(name)] !== null).length;
console.log(`\nMunicípios: ${all.length}`);
console.log(`Participantes de águas pluviais: ${all.filter((r) => r[3] === 1).length}`);
for (const f of Object.keys(WANTED)) console.log(`  com ${f}: ${has(f)}`);
console.log(`Valores de parcela acima de 100% descartados: ${discarded}`);
for (const [name, code] of [["São Paulo", "3550308"], ["Porto Alegre", "4314902"], ["Rio de Janeiro", "3304557"], ["Belém", "1501402"]]) {
  console.log(name, JSON.stringify(Object.fromEntries(FIELDS.map((f, i) => [f, municipios[code]?.[i]]))));
}
