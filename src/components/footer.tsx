const sources = [
  {
    name: "World Bank Open Data",
    href: "https://data.worldbank.org",
    text: "Saneamento e água seguros, favelas, PIB per capita e indicadores de governança (WGI). Dados por país, última leitura disponível.",
  },
  {
    name: "Open-Meteo",
    href: "https://open-meteo.com",
    text: "Chuva diária dos últimos 12 meses completos, a partir de reanálise climática (ERA5), por coordenada da cidade.",
  },
  {
    name: "Google Notícias (RSS público)",
    href: "https://news.google.com",
    text: "Manchetes recentes por cidade e tema, atualizadas a cada poucas horas. Os links abrem a matéria no veículo original.",
  },
];

export function Footer() {
  return (
    <footer id="fontes" className="border-t border-line py-20">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted">
          Fontes e método
        </p>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {sources.map((s) => (
            <div key={s.name}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline decoration-line underline-offset-4 transition-colors hover:decoration-accent"
              >
                {s.name}
              </a>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-12 max-w-3xl text-sm leading-relaxed text-muted">
          Indicadores de governança e saneamento são nacionais e não descrevem
          uma cidade isolada. A correlação exibida não prova causalidade. Não há
          banco de dados nem conta de usuário: indicadores e chuva vêm direto
          das APIs públicas, e as manchetes passam por uma rota do próprio site
          que só repassa o RSS.
        </p>
      </div>
    </footer>
  );
}
