"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Failure, Skeleton } from "@/components/card";
import { CountryPanel } from "@/components/country-panel";
import { NO_DATA, RAMP_CSS } from "@/lib/ramp";
import { useRemote } from "@/lib/use-remote";
import { fetchWorld, INDICATORS, type IndicatorId } from "@/lib/world";

// three.js só é baixado quando a seção é montada, e nunca no servidor.
const GlobeCanvas = dynamic(() => import("@/components/globe-canvas"), {
  ssr: false,
  loading: () => <Skeleton className="absolute inset-0" />,
});

const LAYERS = INDICATORS.filter((i) => i.layer);

function GloboBody() {
  const [attempt, setAttempt] = useState(0);
  const load = useCallback(() => fetchWorld(), []);
  const world = useRemote(`world:${attempt}`, load);

  const [layerId, setLayerId] = useState<IndicatorId>("sanitation");
  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);
  const [comparing, setComparing] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const layer = LAYERS.find((i) => i.id === layerId) ?? LAYERS[0];

  const countries = useMemo(() => {
    if (world.status !== "ready") return [];
    return [...world.data.byIso.values()].sort((x, y) =>
      x.nome.localeCompare(y.nome, "pt-BR"),
    );
  }, [world]);

  const reveal = () => {
    // Em tela estreita o painel fica abaixo do globo: leva o leitor até ele.
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    window.setTimeout(
      () =>
        panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      120,
    );
  };

  const pick = (iso2: string) => {
    if (comparing && a) {
      if (iso2 !== a) setB(iso2);
    } else {
      setA(iso2);
      setB(null);
    }
    reveal();
  };

  const clear = () => {
    setA(null);
    setB(null);
    setComparing(false);
  };

  return (
    <>
      <div
        role="group"
        aria-label="Indicador exibido no globo"
        className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        {LAYERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === layer.id}
            onClick={() => setLayerId(item.id)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors ${
              item.id === layer.id
                ? "border-accent bg-accent/10 text-accent"
                : "border-line text-muted hover:border-foreground/40 hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <div
            className="relative h-[380px] overflow-hidden rounded-2xl border border-line bg-surface sm:h-[520px] lg:h-[600px]"
            role="group"
            aria-label="Globo interativo. Use a lista de países ao lado para escolher sem o mouse."
          >
            {world.status === "ready" && (
              <GlobeCanvas
                world={world.data}
                layer={layer}
                a={a}
                b={b}
                onPick={pick}
              />
            )}
            {world.status === "loading" && (
              <Skeleton className="absolute inset-0" />
            )}
            {world.status === "error" && (
              <div className="absolute inset-0 grid place-items-center p-6">
                <Failure
                  message={world.message}
                  onRetry={() => setAttempt((n) => n + 1)}
                />
              </div>
            )}
            {comparing && a && !b && world.status === "ready" && (
              <p className="pointer-events-none absolute inset-x-0 top-4 mx-auto w-fit rounded-full border border-line bg-background/80 px-4 py-1.5 text-sm backdrop-blur">
                Clique em outro país para comparar
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <span>{layer.hint}</span>
            <span className="flex items-center gap-2">
              menor
              <span
                aria-hidden
                className="h-2 w-28 rounded-full"
                style={{ background: RAMP_CSS }}
              />
              maior
            </span>
            <span className="flex items-center gap-2">
              <span
                aria-hidden
                className="h-2 w-5 rounded-full"
                style={{ background: NO_DATA }}
              />
              sem dado
            </span>
          </div>
        </div>

        <div ref={panel} className="scroll-mt-20">
          {world.status === "ready" ? (
            <CountryPanel
              world={world.data}
              countries={countries}
              a={a}
              b={b}
              comparing={comparing}
              onChangeA={(iso2) => {
                setA(iso2);
                if (iso2 === b) setB(null);
              }}
              onChangeB={setB}
              onCompare={() => setComparing(true)}
              onStopCompare={() => {
                setB(null);
                setComparing(false);
              }}
              onClear={clear}
            />
          ) : (
            <Skeleton className="h-[420px] rounded-2xl" />
          )}
        </div>
      </div>
    </>
  );
}

/**
 * O globo (three.js, ~500 KB comprimido) e os 12 indicadores só são carregados quando a seção
 * chega perto da tela: quem não rola até aqui não paga esse custo, nem no celular.
 */
export function Globo() {
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={section}
      id="globo"
      className="border-t border-line py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
          01 — O mundo, por país
        </p>
        <h2 className="mt-4 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">
          Gire o globo. Escolha um país. Compare com outro.
        </h2>
        <p className="mt-5 max-w-2xl text-muted">
          Cada país é pintado pela sua posição entre os demais em um indicador.
          Clique para ler o contexto geopolítico, o sistema de drenagem, os
          números de governança, água e economia e as notícias, e depois compare
          com um segundo país.
        </p>
        {near ? <GloboBody /> : <div aria-hidden className="mt-10 h-[760px]" />}
      </div>
    </section>
  );
}
