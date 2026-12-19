const cache = new Map<string, Promise<unknown>>();

/** Memoriza a promessa por chave; em caso de erro, libera a chave para nova tentativa. */
export function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit) return hit as Promise<T>;
  const promise = load().catch((error: unknown) => {
    cache.delete(key);
    throw error;
  });
  cache.set(key, promise);
  return promise;
}

export async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Falha ao consultar a fonte (HTTP ${response.status}).`);
  }
  return (await response.json()) as T;
}
