import { Waves } from "./waves";

export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-3.5rem)] items-center overflow-hidden"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-25 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, var(--accent-soft), transparent)",
        }}
      />
      <Waves />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-32 pt-16 sm:px-8">
        <p
          className="rise font-mono text-[11px] uppercase tracking-[0.24em] text-accent"
          style={{ animationDelay: "0.05s" }}
        >
          Geopolítica × drenagem urbana
        </p>
        <h1
          className="rise mt-6 max-w-4xl font-display text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.98] tracking-tight"
          style={{ animationDelay: "0.15s" }}
        >
          Quem controla a água,{" "}
          <em className="text-accent-soft">governa a cidade.</em>
        </h1>
        <p
          className="rise mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          style={{ animationDelay: "0.3s" }}
        >
          A chuva cai para todos. O que muda é quem planeja, financia e mantém a
          infraestrutura que a escoa. Cruze dados públicos de saneamento, clima
          e governança com as notícias do dia.
        </p>
        <div
          className="rise mt-10 flex flex-wrap items-center gap-4"
          style={{ animationDelay: "0.45s" }}
        >
          <a
            href="#explorar"
            className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-[#04110f] transition-transform hover:-translate-y-0.5"
          >
            Explorar cidades
          </a>
          <a
            href="#tese"
            className="rounded-full border border-line px-6 py-3 text-sm text-foreground transition-colors hover:border-foreground/40"
          >
            Ler a tese
          </a>
        </div>
      </div>
    </section>
  );
}
