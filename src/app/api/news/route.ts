import { CITIES } from "@/lib/cities";
import { loadCountryNews, loadNews, newsNameFor } from "@/lib/news-feed";
import type { Topic } from "@/lib/news";

const TOPICS: Topic[] = ["drenagem", "politica"];

/**
 * Repassa manchetes do RSS público do Google Notícias (que não envia CORS).
 * Aceita uma cidade da lista (`city`) ou um país por código ISO (`country`), e só os dois
 * temas conhecidos. A busca usa apenas o nome da cidade ou do país, então não é proxy aberto.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const topic = TOPICS.find((t) => t === params.get("topic"));
  const city = CITIES.find((c) => c.id === params.get("city"));
  const country = params.get("country");

  const validCountry = country !== null && newsNameFor(country) !== null;
  if (!topic || (!city && !validCountry) || (city && country)) {
    return Response.json({ error: "Parâmetros inválidos." }, { status: 400 });
  }

  try {
    return Response.json(
      city ? await loadNews(city.id, topic) : await loadCountryNews(country as string, topic),
    );
  } catch {
    return Response.json(
      { error: "Não foi possível ler o feed de notícias." },
      { status: 502 },
    );
  }
}
