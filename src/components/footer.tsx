const sources = [
  {
    name: "World Bank Open Data",
    href: "https://data.worldbank.org",
    text: "Saneamento e água seguros, estresse hídrico, gasto militar, ajuda externa, PIB per capita e indicadores de governança (WGI). Dados por país, última leitura disponível. Contornos: Natural Earth.",
  },
  {
    name: "Open-Meteo",
    href: "https://open-meteo.com",
    text: "Chuva diária dos últimos 12 meses completos, a partir de reanálise climática (ERA5), por coordenada da cidade.",
  },
  {
    name: "SINISA (Ministério das Cidades)",
    href: "https://www.gov.br/cidades/pt-br/acesso-a-informacao/acoes-e-programas/saneamento/sinisa",
    text: "Drenagem, água e esgoto de 5.570 municípios, ano de referência 2024. Sucessor do SNIS; cada município informa os próprios dados.",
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
        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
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
          banco de dados nem conta de usuário: a chuva vem direto da API
          pública, os indicadores dos países e as manchetes passam por rotas do
          próprio site que só repassam e guardam a resposta da fonte.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-6 text-sm text-muted">
          <span>Contato e autoria:</span>
          <a
            href="https://www.linkedin.com/in/annikellenfs"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline decoration-line underline-offset-4 transition-colors hover:decoration-accent"
          >
            LinkedIn: linkedin.com/in/annikellenfs
          </a>
        </div>
      </div>
    </footer>
  );
}
