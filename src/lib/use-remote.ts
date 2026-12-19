"use client";

import { useEffect, useState } from "react";

type Slot<T> = { key: string; data?: T; error?: string };

export type Remote<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

/**
 * Carrega dados externos no navegador. `load` deve ser estável (useCallback)
 * e `key` identifica a consulta: trocar a chave volta ao estado "loading".
 */
export function useRemote<T>(key: string, load: () => Promise<T>): Remote<T> {
  const [slot, setSlot] = useState<Slot<T> | null>(null);

  useEffect(() => {
    let live = true;
    load().then(
      (data) => live && setSlot({ key, data }),
      (error: unknown) =>
        live &&
        setSlot({
          key,
          error: error instanceof Error ? error.message : "Erro desconhecido.",
        }),
    );
    return () => {
      live = false;
    };
  }, [key, load]);

  if (!slot || slot.key !== key) return { status: "loading" };
  if (slot.error !== undefined) return { status: "error", message: slot.error };
  return { status: "ready", data: slot.data as T };
}
