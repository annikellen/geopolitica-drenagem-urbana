# Drenagem × Geopolítica

> Quem controla a água, governa a cidade.

Site minimalista e responsivo que cruza **drenagem e saneamento urbano** com **geopolítica**:
escolha uma cidade e veja saneamento, governança, chuva e manchetes do dia.
Sem banco de dados, sem conta de usuário, sem chaves de API.

## O que tem

| Bloco | Fonte | Como chega |
| --- | --- | --- |
| Saneamento e água seguros, favelas, PIB per capita | [World Bank Open Data](https://data.worldbank.org) | direto no navegador |
| Efetividade do governo e estabilidade política (WGI) | World Bank Open Data | direto no navegador |
| Chuva mensal, pico em 24 h, dias ≥ 50 mm (12 meses) | [Open-Meteo](https://open-meteo.com) (ERA5) | direto no navegador |
| Manchetes por cidade e tema | RSS público do Google Notícias | rota `/api/news` do próprio site |
| Gráfico governança × saneamento (com correlação) | World Bank | calculado no navegador |

A rota `/api/news` existe porque o RSS do Google Notícias não envia CORS, o `rss2json` gratuito
tem limite diário e o GDELT responde 429. Ela só aceita cidades e temas da lista (não é proxy
aberto) e cacheia por horas com `use cache`.

## Rodando

```powershell
npm install
npm run dev      # http://localhost:3000
npm run build    # build de produção
npm run lint
```

Requer hospedagem com Node (por exemplo Vercel). Não funciona como `output: export` estático
por causa da rota `/api/news`.

## Fluxo de git

```
main      ← só recebe releases (merge --no-ff de develop), com tag
develop   ← integração
feature/* docs/* fix/*  ← uma branch por assunto, mescladas em develop com --no-ff
```

Commits seguem [Conventional Commits](https://www.conventionalcommits.org) em português
(`feat(ui): …`, `fix(news): …`, `docs: …`).

## Estrutura

```
src/
  app/            layout, página e rota /api/news
  components/     hero, tese, explorador, cards e gráficos SVG
  lib/            cidades, clientes das APIs, formatação e estatística
```

Para incluir uma cidade, acrescente um item em `src/lib/cities.ts` (coordenadas, país em ISO
alfa-2, idioma e o nome em inglês usado na busca de notícias).

## Limites conhecidos

- Indicadores de governança e saneamento são **nacionais**, não da cidade.
- A correlação não prova causalidade: renda e história institucional pesam nos dois eixos.
- O Banco Mundial não publica saneamento seguro para alguns países (ex.: Indonésia); o site
  mostra "sem dado" em vez de estimar.
- A busca de notícias herda a relevância do Google, então pode trazer ruído.
