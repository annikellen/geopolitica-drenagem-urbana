import { loadWorldValues } from "@/lib/world-feed";

/** Indicadores do Banco Mundial para todos os países, lidos e guardados no servidor. */
export async function GET() {
  try {
    return Response.json(await loadWorldValues());
  } catch {
    return Response.json(
      { error: "Não foi possível ler os indicadores do Banco Mundial." },
      { status: 502 },
    );
  }
}
