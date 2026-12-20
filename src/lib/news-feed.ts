import { cacheLife } from "next/cache";
import { CITIES } from "./cities";
import type { Article, Topic } from "./news";

const TERMS = {
  pt: {
    drenagem: "(drenagem OR enchente OR alagamento OR saneamento)",
    politica:
      '(saneamento OR enchente OR drenagem) (governo OR prefeitura OR investimento OR verba OR "Banco Mundial")',
  },
  en: {
    drenagem: "(flood OR drainage OR sanitation OR stormwater)",
    politica:
      '(water OR flood OR sanitation) (government OR minister OR funding OR "World Bank" OR treaty)',
  },
} as const;

const EDITION = {
  pt: "hl=pt-BR&gl=BR&ceid=BR:pt-419",
  en: "hl=en-US&gl=US&ceid=US:en",
} as const;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decode(text: string) {
  return text
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, "$1")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
      if (code[0] === "#") {
        const point =
          code[1].toLowerCase() === "x"
            ? parseInt(code.slice(2), 16)
            : parseInt(code.slice(1), 10);
        return Number.isFinite(point) ? String.fromCodePoint(point) : match;
      }
      return ENTITIES[code.toLowerCase()] ?? match;
    })
    .trim();
}

function tag(block: string, name: string) {
  const found = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return found ? decode(found[1]) : "";
}

function parse(xml: string): Article[] {
  const articles: Article[] = [];
  for (const [, block] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const source = tag(block, "source");
    let title = tag(block, "title");
    if (source && title.endsWith(` - ${source}`)) {
      title = title.slice(0, -(source.length + 3));
    }
    const url = tag(block, "link");
    const time = Date.parse(tag(block, "pubDate"));
    if (!title || !url.startsWith("https://") || Number.isNaN(time)) continue;
    articles.push({ title, source, url, date: new Date(time).toISOString() });
    if (articles.length === 6) break;
  }
  return articles;
}

async function fetchFeed(name: string, lang: "pt" | "en", topic: Topic) {
  const query = `"${name}" ${TERMS[lang][topic]}`;
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&${EDITION[lang]}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Google Notícias respondeu ${response.status}.`);
  return parse(await response.text());
}

/** Busca e interpreta o RSS do Google Notícias; o resultado fica em cache por horas. */
export async function loadNews(cityId: string, topic: Topic): Promise<Article[]> {
  "use cache";
  cacheLife("hours");

  const city = CITIES.find((c) => c.id === cityId);
  if (!city) throw new Error("Cidade desconhecida.");
  return fetchFeed(city.search, city.lang, topic);
}

const PORTUGUESE = new Set(["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"]);

// Nomes que o Intl devolve de um jeito que quase não aparece em manchetes.
const ENGLISH_NAME: Record<string, string> = {
  TR: "Turkey",
  CD: "DR Congo",
  CG: "Republic of the Congo",
  MM: "Myanmar",
  CI: "Ivory Coast",
  PS: "Palestinian territories",
  CZ: "Czech Republic",
  MK: "North Macedonia",
};

/** Nome do país usado na busca, ou null se o código não for um país reconhecido. */
export function newsNameFor(iso2: string) {
  if (!/^[A-Z]{2}$/.test(iso2)) return null;
  const lang = PORTUGUESE.has(iso2) ? "pt" : "en";
  try {
    const names = new Intl.DisplayNames([lang === "pt" ? "pt-BR" : "en"], {
      type: "region",
      fallback: "none",
    });
    const raw = names.of(iso2);
    if (!raw || raw === iso2 || /unknown|desconhecid/i.test(raw)) return null;
    const name = lang === "en" ? (ENGLISH_NAME[iso2] ?? raw) : raw;
    return { name: name.replace(/\s*\(.*\)$/, ""), lang } as const;
  } catch {
    return null;
  }
}

/** Manchetes de um país: o código só vira o nome do país na busca, não há texto livre. */
export async function loadCountryNews(iso2: string, topic: Topic): Promise<Article[]> {
  "use cache";
  cacheLife("hours");

  const target = newsNameFor(iso2);
  if (!target) throw new Error("País desconhecido.");
  return fetchFeed(target.name, target.lang, topic);
}
