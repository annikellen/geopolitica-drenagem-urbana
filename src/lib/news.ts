import type { City } from "./cities";
import { cached, getJson } from "./http";

export type Topic = "drenagem" | "politica";

export type Article = {
  title: string;
  source: string;
  url: string;
  date: string;
};

type Feed = {
  status: string;
  items: { title: string; link: string; pubDate: string }[];
};

const TERMS = {
  pt: {
    drenagem: "(drenagem OR enchente OR alagamento OR saneamento)",
    politica:
      "(saneamento OR enchente OR drenagem) (governo OR prefeitura OR investimento OR verba OR \"Banco Mundial\")",
  },
  en: {
    drenagem: "(flood OR drainage OR sanitation OR stormwater)",
    politica:
      "(water OR flood OR sanitation) (government OR minister OR funding OR \"World Bank\" OR treaty)",
  },
} as const;

const EDITION = {
  pt: "hl=pt-BR&gl=BR&ceid=BR:pt-419",
  en: "hl=en-US&gl=US&ceid=US:en",
} as const;

/** Google News devolve "Título - Veículo"; separa pelo último " - ". */
function splitTitle(raw: string) {
  const at = raw.lastIndexOf(" - ");
  return at === -1
    ? { title: raw, source: "" }
    : { title: raw.slice(0, at), source: raw.slice(at + 3) };
}

/** pubDate vem em UTC sem fuso ("2026-07-17 07:00:00"). */
const parseDate = (raw: string) => raw.replace(" ", "T") + "Z";

export function fetchNews(city: City, topic: Topic): Promise<Article[]> {
  return cached(`news:${city.id}:${topic}`, async () => {
    const query = `"${city.name}" ${TERMS[city.lang][topic]}`;
    const rss = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&${EDITION[city.lang]}`;
    const feed = await getJson<Feed>(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rss)}`,
    );
    if (feed.status !== "ok") throw new Error("O feed de notícias não respondeu.");

    return feed.items
      .filter((item) => item.link.startsWith("https://"))
      .slice(0, 6)
      .map((item) => ({
        ...splitTitle(item.title),
        url: item.link,
        date: parseDate(item.pubDate),
      }));
  });
}
