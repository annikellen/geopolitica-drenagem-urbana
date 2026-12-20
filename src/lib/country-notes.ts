import { fmtInt, fmtPct } from "./format";
import { rankOf, standing, INDICATORS, type Country, type World } from "./world";

/** Texto editorial curto, escrito à mão, para os países que o site acompanha de perto. */
export type Note = { geopolitica: string; drenagem: string };

export const NOTES: Record<string, Note> = {
  BR: {
    geopolitica:
      "Maior economia da América do Sul e uma federação em que o saneamento é competência dos municípios, com regras gerais da União. O novo marco legal (Lei 14.026/2020) fixou a meta de universalizar água e esgoto até 2033 e abriu o setor a concessões privadas.",
    drenagem:
      "A drenagem urbana é responsabilidade municipal e depende de verba federal e de orçamento local, já que poucas cidades cobram uma taxa específica para isso. A enchente do Rio Grande do Sul, em 2024, expôs o custo de planejar tarde: Porto Alegre teve bairros inteiros alagados apesar do sistema de diques e casas de bomba.",
  },
  ID: {
    geopolitica:
      "Maior arquipélago do mundo e quarta população do planeta. O governo decidiu transferir a capital de Jacarta para Nusantara, em Bornéu, em parte porque a cidade afunda e fica cada vez mais exposta ao mar.",
    drenagem:
      "Jacarta afunda por causa da extração de água subterrânea, o que faz canais e bombas perderem a capacidade de escoar para o mar. A chuva da monção e a maré alta se somam, e a solução discutida inclui diques costeiros e rede pública de água para parar de bombear o subsolo.",
  },
  NG: {
    geopolitica:
      "País mais populoso da África, federação de 36 estados com receita muito ligada ao petróleo. A infraestrutura urbana depende do orçamento dos estados, que varia muito de um para outro.",
    drenagem:
      "Lagos cresce mais rápido do que a rede de drenagem. Os canais a céu aberto entopem com lixo, áreas alagáveis são ocupadas e a estação chuvosa traz enchentes todos os anos, com impacto maior sobre os bairros mais pobres.",
  },
  IN: {
    geopolitica:
      "Maior população do mundo e uma federação em que a água é tema dos estados. Divide rios com Paquistão, Bangladesh, Nepal e China; em 2025 suspendeu a aplicação do Tratado das Águas do Indo, de 1960, o que o Paquistão contesta.",
    drenagem:
      "Em Mumbai a monção despeja a chuva do ano em poucas semanas, sobre uma rede pluvial antiga e rios canalizados como o Mithi. A enchente de julho de 2005 virou o marco que levou a obras de ampliação e a bombas, mas o crescimento sobre áreas baixas continua.",
  },
  BD: {
    geopolitica:
      "Fica no delta do Ganges, do Brahmaputra e do Meghna, e quase toda a água que o país recebe nasce fora dele. A partilha dos rios com a Índia, regida por tratado de 1996, é assunto central da política externa.",
    drenagem:
      "Daca cresceu aterrando lagos e canais que antes absorviam a chuva. O resultado é o alagamento prolongado em boa parte da cidade, com drenagem insuficiente e esgoto misturado à água da enchente.",
  },
  NL: {
    geopolitica:
      "Fica na foz do Reno, do Meuse e do Escalda, então depende do que acontece rio acima. O Estado e as autoridades de água, que existem há séculos e cobram taxa própria, tratam a gestão da água como assunto nacional.",
    drenagem:
      "Depois da enchente de 1953 o país construiu as Obras do Delta e hoje trata a drenagem como política contínua: diques, bombas, o programa Espaço para o Rio e, em Roterdã, praças e garagens que servem de reservatório em chuva forte.",
  },
  US: {
    geopolitica:
      "Sistema descentralizado: municípios operam a drenagem, estados regulam e o governo federal financia e fixa regras, como a Lei da Água Limpa. A Lei de Infraestrutura de 2021 destinou mais de US$ 50 bilhões à água e ao saneamento.",
    drenagem:
      "Nova Orleans fica abaixo do nível do mar e depende de diques e casas de bomba. Em 2005, o furacão Katrina mostrou que a falha de um sistema projetado e mantido por vários órgãos pode alagar a maior parte da cidade.",
  },
  JP: {
    geopolitica:
      "Arquipélago sem rios que atravessem fronteiras, com investimento público constante em prevenção, porque tufões, terremotos e chuvas intensas fazem parte do cálculo de risco do Estado.",
    drenagem:
      "Tóquio tem rios rápidos e bairros densos, e por isso escavou túneis e uma câmara subterrânea gigante, a Metropolitan Area Outer Underground Discharge Channel, para desviar a água de tufão para o rio Edo.",
  },
  EG: {
    geopolitica:
      "Depende quase por inteiro do Nilo, e a represa da Renascença, construída pela Etiópia, virou o principal conflito de água do país. O Egito e o Sudão exigem acordo vinculante sobre o enchimento e a operação.",
    drenagem:
      "No Cairo e em Alexandria a chuva é rara, então a rede foi dimensionada para pouca água. Quando uma tempestade forte chega, ruas alagam, e o crescimento informal da cidade deixa partes dela fora da rede.",
  },
  PH: {
    geopolitica:
      "Arquipélago por onde passam cerca de vinte ciclones tropicais por ano, com a disputa do Mar do Sul da China no centro da política externa. A prevenção de desastres é tema de segurança nacional.",
    drenagem:
      "Metrópole de Manila é plana, está em parte afundando e recebe a chuva dos tufões. Estações de bombeamento e canais existem, mas resíduos sólidos entopem a rede e a ocupação das margens do rio Pasig limita as obras.",
  },
  ZA: {
    geopolitica:
      "Região metropolitana de Joanesburgo e Pretória depende de água trazida do Lesoto pelo projeto das Terras Altas do Lesoto, o que liga a segurança hídrica sul-africana a um acordo com o vizinho.",
    drenagem:
      "A Cidade do Cabo viveu a seca que quase levou ao Dia Zero, em 2018, e hoje trata a água pluvial como recurso, não só como problema: reter, infiltrar e reaproveitar. Nos bairros informais, o alagamento de inverno ainda atinge as áreas mais baixas.",
  },
  CN: {
    geopolitica:
      "Nasce na China boa parte dos grandes rios da Ásia, como o Mekong, o Brahmaputra e o Indo, o que dá ao país peso sobre vizinhos que ficam rio abaixo. O Estado planeja a infraestrutura de água em escala nacional.",
    drenagem:
      "O programa Cidades-Esponja, lançado em 2015, tenta fazer o solo urbano absorver e guardar a chuva, com parques alagáveis, telhados verdes e pavimento permeável, depois de enchentes que paralisaram grandes cidades.",
  },
  PK: {
    geopolitica:
      "Depende do rio Indo e de seus afluentes, em grande parte nascidos na Índia, o que torna o Tratado das Águas do Indo e a suspensão indiana de 2025 um tema de segurança nacional.",
    drenagem:
      "As cheias de 2022 deixaram cerca de um terço do país sob água e atingiram mais de 30 milhões de pessoas. Em Karachi, a drenagem pluvial é prejudicada por canais ocupados e resíduos, o que transforma chuva forte em alagamento na cidade inteira.",
  },
  DE: {
    geopolitica:
      "Federação em que estados e municípios cuidam da água, dentro de regras da União Europeia. As cheias de julho de 2021, no vale do Ahr, ficaram entre os desastres naturais mais caros da história do país e reabriram o debate sobre alerta e prevenção.",
    drenagem:
      "Muitas cidades têm rede combinada, em que a chuva e o esgoto correm no mesmo tubo. Em chuva extrema esse sistema extravasa, e a resposta passa por reservatórios e por reduzir superfícies impermeáveis.",
  },
  GB: {
    geopolitica:
      "Água e esgoto são operados por empresas privadas desde 1989, sob o regulador Ofwat. O despejo de esgoto bruto em rios e no mar, em chuva forte, virou assunto político, com pressão por mais investimento e fiscalização.",
    drenagem:
      "Boa parte de Londres e de outras cidades usa rede combinada herdada do século XIX. O túnel Tideway foi construído para reduzir o despejo no Tâmisa em chuva forte.",
  },
};

/** Texto automático a partir dos indicadores, para os países sem texto editorial. */
export function readingFor(world: World, country: Country): string[] {
  const lines: string[] = [];
  const v = (id: (typeof INDICATORS)[number]["id"]) => country.values[id];
  const ind = (id: (typeof INDICATORS)[number]["id"]) => INDICATORS.find((i) => i.id === id)!;

  const gov = standing(world, country, ind("governance"));
  const stab = standing(world, country, ind("stability"));
  if (gov !== null && stab !== null) {
    const level = (n: number) => (n >= 67 ? "alta" : n >= 34 ? "média" : "baixa");
    lines.push(
      `Capacidade de governo ${level(gov)} e estabilidade política ${level(stab)} em comparação com os demais países. Isso pesa em quem consegue planejar, financiar e manter drenagem e esgoto por décadas.`,
    );
  }

  const san = v("sanitation");
  const water = v("water");
  if (san && water) {
    lines.push(
      `${fmtPct(san.value)} da população tem saneamento seguro e ${fmtPct(water.value)} tem água potável segura (${Math.max(san.year, water.year)}).`,
    );
  } else if (san) {
    lines.push(`${fmtPct(san.value)} da população tem saneamento seguro (${san.year}).`);
  } else if (water) {
    lines.push(`${fmtPct(water.value)} da população tem água potável segura (${water.year}).`);
  }

  const stress = v("stress");
  const fresh = v("freshwater");
  if (stress) {
    const rank = rankOf(world, country, "stress");
    const tone =
      stress.value >= 100
        ? "retira mais água do que as fontes renováveis repõem"
        : stress.value >= 40
          ? "retira uma parcela alta da água doce que renova"
          : "retira uma parcela baixa da água doce que renova";
    lines.push(
      `O país ${tone} (${fmtPct(stress.value)}${rank !== null ? `, mais do que ${rank.toFixed(0)}% dos países` : ""})${fresh ? ` e tem ${fmtInt(fresh.value)} m³ de água doce interna por habitante ao ano` : ""}.`,
    );
  }

  const aid = v("aid");
  if (aid && aid.value >= 5) {
    lines.push(
      `Recebe ajuda oficial equivalente a ${fmtPct(aid.value)} da renda nacional, então parte do investimento em infraestrutura depende de doadores e bancos multilaterais.`,
    );
  }

  return lines;
}
