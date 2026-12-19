import { CITIES } from "@/lib/cities";
import { loadNews } from "@/lib/news-feed";
import type { Topic } from "@/lib/news";

const TOPICS: Topic[] = ["drenagem", "politica"];

/**
 * Repassa manchetes do RSS público do Google Notícias (que não envia CORS).
 * Só aceita cidades e temas conhecidos, então não funciona como proxy aberto.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const city = CITIES.find((c) => c.id === params.get("city"));
  const topic = TOPICS.find((t) => t === params.get("topic"));

  if (!city || !topic) {
    return Response.json({ error: "Parâmetros inválidos." }, { status: 400 });
  }

  try {
    return Response.json(await loadNews(city.id, topic));
  } catch {
    return Response.json(
      { error: "Não foi possível ler o feed de notícias." },
      { status: 502 },
    );
  }
}
