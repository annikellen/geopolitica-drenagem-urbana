import type { City } from "./cities";
import { cached, getJson } from "./http";

export type Topic = "drenagem" | "politica";

export type Article = {
  title: string;
  source: string;
  url: string;
  /** ISO 8601, em UTC. */
  date: string;
};

/** Manchetes da cidade, servidas pela rota `/api/news` (que lê o RSS público do Google Notícias). */
export function fetchNews(city: City, topic: Topic): Promise<Article[]> {
  return cached(`news:${city.id}:${topic}`, () =>
    getJson<Article[]>(`/api/news?city=${city.id}&topic=${topic}`),
  );
}
