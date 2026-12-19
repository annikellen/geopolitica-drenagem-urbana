export type City = {
  id: string;
  name: string;
  /** Nome usado na busca de notícias (no idioma da edição). */
  search: string;
  country: string;
  iso2: string;
  lat: number;
  lon: number;
  /** Idioma das buscas de notícias. */
  lang: "pt" | "en";
  /** Uma linha de contexto sobre a relação entre água e poder na cidade. */
  note: string;
};

export const CITIES: City[] = [
  {
    id: "sao-paulo",
    search: "São Paulo",
    name: "São Paulo",
    country: "Brasil",
    iso2: "BR",
    lat: -23.55,
    lon: -46.63,
    lang: "pt",
    note: "Rios canalizados e solo impermeabilizado: a drenagem é decidida entre prefeitura, estado e concessionárias.",
  },
  {
    id: "porto-alegre",
    search: "Porto Alegre",
    name: "Porto Alegre",
    country: "Brasil",
    iso2: "BR",
    lat: -30.03,
    lon: -51.23,
    lang: "pt",
    note: "Diques e casas de bombas contra o Guaíba: a enchente de 2024 colocou a manutenção no centro do debate político.",
  },
  {
    id: "jacarta",
    search: "Jakarta",
    name: "Jacarta",
    country: "Indonésia",
    iso2: "ID",
    lat: -6.21,
    lon: 106.85,
    lang: "en",
    note: "Afunda por extração de água subterrânea; a mudança da capital para Nusantara nasce, em parte, dessa pressão.",
  },
  {
    id: "lagos",
    search: "Lagos",
    name: "Lagos",
    country: "Nigéria",
    iso2: "NG",
    lat: 6.52,
    lon: 3.38,
    lang: "en",
    note: "A cidade cresce mais rápido que a infraestrutura; alagamentos se repetem a cada estação chuvosa.",
  },
  {
    id: "mumbai",
    search: "Mumbai",
    name: "Mumbai",
    country: "Índia",
    iso2: "IN",
    lat: 19.08,
    lon: 72.88,
    lang: "en",
    note: "Monções intensas sobre uma cidade costeira e baixa; a drenagem pluvial depende de várias autoridades.",
  },
  {
    id: "daca",
    search: "Dhaka",
    name: "Daca",
    country: "Bangladesh",
    iso2: "BD",
    lat: 23.81,
    lon: 90.41,
    lang: "en",
    note: "No delta do Ganges–Brahmaputra: parte da água que inunda o país nasce além das fronteiras.",
  },
  {
    id: "roterda",
    search: "Rotterdam",
    name: "Roterdã",
    country: "Países Baixos",
    iso2: "NL",
    lat: 51.92,
    lon: 4.48,
    lang: "en",
    note: "Referência em conviver com a água: conselhos hídricos dedicados e investimento contínuo.",
  },
  {
    id: "nova-orleans",
    search: "New Orleans",
    name: "Nova Orleans",
    country: "Estados Unidos",
    iso2: "US",
    lat: 29.95,
    lon: -90.07,
    lang: "en",
    note: "Abaixo do nível do mar, protegida por diques e bombas; o Katrina (2005) mostrou o custo político da falha.",
  },
  {
    id: "toquio",
    search: "Tokyo",
    name: "Tóquio",
    country: "Japão",
    iso2: "JP",
    lat: 35.68,
    lon: 139.69,
    lang: "en",
    note: "Túneis subterrâneos gigantes desviam cheias: planejamento de décadas, financiado como política de Estado.",
  },
  {
    id: "cairo",
    search: "Cairo",
    name: "Cairo",
    country: "Egito",
    iso2: "EG",
    lat: 30.04,
    lon: 31.24,
    lang: "en",
    note: "Depende quase só do Nilo, e as barragens a montante são tema de diplomacia regional.",
  },
  {
    id: "manila",
    search: "Manila",
    name: "Manila",
    country: "Filipinas",
    iso2: "PH",
    lat: 14.6,
    lon: 120.98,
    lang: "en",
    note: "Tufões e monções sobre uma região metropolitana dividida em muitas prefeituras.",
  },
  {
    id: "cidade-do-cabo",
    search: "Cape Town",
    name: "Cidade do Cabo",
    country: "África do Sul",
    iso2: "ZA",
    lat: -33.92,
    lon: 18.42,
    lang: "en",
    note: "O “Dia Zero” de 2018 mostrou que gestão da água é questão de Estado, não só de saneamento.",
  },
];

/** Países extras, só para dar densidade ao gráfico de governança × saneamento. */
export const EXTRA_COUNTRIES = [
  "MX", "DE", "GB", "CN", "KE", "ET", "CO", "TR", "AR", "FR", "CL", "VN",
];

export const ALL_COUNTRIES = [
  ...new Set([...CITIES.map((c) => c.iso2), ...EXTRA_COUNTRIES]),
];
