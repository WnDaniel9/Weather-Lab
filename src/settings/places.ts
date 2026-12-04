import type { Language } from "./settings";

/* ==========================================================================
   Nomes de lugares na busca de cidades

   A busca usa o geocoding da Open-Meteo, que traduz os nomes pela base GeoNames.
   As traduções de lá são irregulares: em português misturam formas de Portugal
   (Moscovo, Teerão, Roterdão), transliterações sem uso ("Otava", "Cansas") e, em
   alguns países, a região do primeiro nível não é a que se usa num endereço
   (na Irlanda, as províncias históricas: "Dublin, Leinster").

   Aqui cada parte do lugar vem da fonte mais confiável:
   - país: o próprio navegador (Intl.DisplayNames, dados oficiais do Unicode/CLDR),
     a partir do código do país — sempre certo, nos três idiomas;
   - estados dos EUA e províncias do Canadá: tabelas completas abaixo;
   - o resto: o nome da Open-Meteo, com as correções conhecidas para o português do Brasil.
   ========================================================================== */

// Formato de um resultado cru da API (só o que usamos).
export interface RawPlace {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  feature_code?: string;
  population?: number;
}

export interface PlaceLabel {
  name: string;
  admin1?: string;
  country: string;
}

/* --------------------------------------------------------------------------
   País: pelo código (ex.: "US" → "Estados Unidos", "VN" → "Vietnã")
   -------------------------------------------------------------------------- */

const regionNames = new Map<Language, Intl.DisplayNames | null>();

function countryName(code: string | undefined, language: Language, fallback: string): string {
  if (!code) return fallback;

  if (!regionNames.has(language)) {
    try {
      regionNames.set(language, new Intl.DisplayNames([language], { type: "region" }));
    } catch {
      regionNames.set(language, null); // navegador sem Intl.DisplayNames: fica o nome da API
    }
  }

  // Hong Kong e Macau: o nome completo é "Hong Kong, RAE da China"; ao lado da cidade fica repetitivo.
  if (code === "HK") return "Hong Kong";

  if (code === "MO") return language === "pt-BR" ? "Macau" : "Macao";

  const name = regionNames.get(language)?.of(code.toUpperCase());

  // Sem tradução, o navegador devolve o próprio código ("XK"): nesse caso, o nome da API é melhor.
  return name && name.toUpperCase() !== code.toUpperCase() ? name : fallback;
}

/* --------------------------------------------------------------------------
   Estados dos EUA e províncias/territórios do Canadá
   Chave: o nome em inglês (vem da busca em inglês). Valor: [português, espanhol].
   -------------------------------------------------------------------------- */

const SUBDIVISIONS: Record<string, Record<string, [string, string]>> = {
  US: {
    Alabama: ["Alabama", "Alabama"],
    Alaska: ["Alasca", "Alaska"],
    Arizona: ["Arizona", "Arizona"],
    Arkansas: ["Arkansas", "Arkansas"],
    California: ["Califórnia", "California"],
    Colorado: ["Colorado", "Colorado"],
    Connecticut: ["Connecticut", "Connecticut"],
    Delaware: ["Delaware", "Delaware"],
    "District of Columbia": ["Distrito de Colúmbia", "Distrito de Columbia"],
    Florida: ["Flórida", "Florida"],
    Georgia: ["Geórgia", "Georgia"],
    Hawaii: ["Havaí", "Hawái"],
    Idaho: ["Idaho", "Idaho"],
    Illinois: ["Illinois", "Illinois"],
    Indiana: ["Indiana", "Indiana"],
    Iowa: ["Iowa", "Iowa"],
    Kansas: ["Kansas", "Kansas"],
    Kentucky: ["Kentucky", "Kentucky"],
    Louisiana: ["Luisiana", "Luisiana"],
    Maine: ["Maine", "Maine"],
    Maryland: ["Maryland", "Maryland"],
    Massachusetts: ["Massachusetts", "Massachusetts"],
    Michigan: ["Michigan", "Míchigan"],
    Minnesota: ["Minnesota", "Minnesota"],
    Mississippi: ["Mississippi", "Misisipi"],
    Missouri: ["Missouri", "Misuri"],
    Montana: ["Montana", "Montana"],
    Nebraska: ["Nebraska", "Nebraska"],
    Nevada: ["Nevada", "Nevada"],
    "New Hampshire": ["Nova Hampshire", "Nuevo Hampshire"],
    "New Jersey": ["Nova Jersey", "Nueva Jersey"],
    "New Mexico": ["Novo México", "Nuevo México"],
    "New York": ["Nova York", "Nueva York"],
    "North Carolina": ["Carolina do Norte", "Carolina del Norte"],
    "North Dakota": ["Dakota do Norte", "Dakota del Norte"],
    Ohio: ["Ohio", "Ohio"],
    Oklahoma: ["Oklahoma", "Oklahoma"],
    Oregon: ["Oregon", "Oregón"],
    Pennsylvania: ["Pensilvânia", "Pensilvania"],
    "Rhode Island": ["Rhode Island", "Rhode Island"],
    "South Carolina": ["Carolina do Sul", "Carolina del Sur"],
    "South Dakota": ["Dakota do Sul", "Dakota del Sur"],
    Tennessee: ["Tennessee", "Tennessee"],
    Texas: ["Texas", "Texas"],
    Utah: ["Utah", "Utah"],
    Vermont: ["Vermont", "Vermont"],
    Virginia: ["Virgínia", "Virginia"],
    Washington: ["Washington", "Washington"],
    "West Virginia": ["Virgínia Ocidental", "Virginia Occidental"],
    Wisconsin: ["Wisconsin", "Wisconsin"],
    Wyoming: ["Wyoming", "Wyoming"],
    "Puerto Rico": ["Porto Rico", "Puerto Rico"],
  },
  CA: {
    Alberta: ["Alberta", "Alberta"],
    "British Columbia": ["Colúmbia Britânica", "Columbia Británica"],
    Manitoba: ["Manitoba", "Manitoba"],
    "New Brunswick": ["Nova Brunswick", "Nuevo Brunswick"],
    "Newfoundland and Labrador": ["Terra Nova e Labrador", "Terranova y Labrador"],
    "Northwest Territories": ["Territórios do Noroeste", "Territorios del Noroeste"],
    "Nova Scotia": ["Nova Escócia", "Nueva Escocia"],
    Nunavut: ["Nunavut", "Nunavut"],
    Ontario: ["Ontário", "Ontario"],
    "Prince Edward Island": ["Ilha do Príncipe Eduardo", "Isla del Príncipe Eduardo"],
    Quebec: ["Quebec", "Quebec"],
    Saskatchewan: ["Saskatchewan", "Saskatchewan"],
    Yukon: ["Yukon", "Yukón"],
  },
};

// Países em que a região do primeiro nível não se usa num endereço: mostramos só cidade e país.
// Irlanda: as "regiões" são as quatro províncias históricas (Leinster, Munster, Connacht, Ulster).
const HIDE_ADMIN1 = new Set(["IE"]);

/* --------------------------------------------------------------------------
   Correções para o português do Brasil
   Chave: "PAÍS|nome que a API devolve". Formas de Portugal e transliterações sem uso.
   -------------------------------------------------------------------------- */

const PT_BR_NAMES: Record<string, string> = {
  // Cidades
  "CA|Otava": "Ottawa",
  "CA|Vancôver": "Vancouver",
  "US|Nova Iorque": "Nova York",
  "US|Nova Orleães": "Nova Orleans",
  "US|Pitsburgo": "Pittsburgh",
  "RU|Moscovo": "Moscou",
  "DK|Copenhaga": "Copenhague",
  "FI|Helsínquia": "Helsinque",
  "NL|Amesterdã": "Amsterdã",
  "NL|Amesterdão": "Amsterdã",
  "NL|Roterdão": "Roterdã",
  "TH|Banguecoque": "Bangkok",
  "FR|Bordéus": "Bordeaux",
  "IN|Deli": "Délhi",
  "IN|Nova Deli": "Nova Délhi",
  "IN|Bombaim": "Mumbai",
  "IR|Teerão": "Teerã",
  "IS|Reiquiavique": "Reykjavík",
  "MC|Mónaco": "Mônaco",
  "PK|Carachi": "Karachi",
  "PK|Islamabade": "Islamabad",
  "CD|Quinxassa": "Kinshasa",
  "TN|Tunes": "Túnis",
  "MX|Monterrei": "Monterrey",
  "DE|Nuremberga": "Nuremberg",
  "DE|Estugarda": "Stuttgart",
  "GR|Salónica": "Tessalônica",
  "ES|Bilbau": "Bilbao",
  "GE|Tiblíssi": "Tbilisi",
  "AM|Erevan": "Ierevan",
  "KW|Kuwait": "Cidade do Kuwait",
  "HK|Victoria": "Hong Kong",
  "MO|Cidade do Santo Nome de Deus de Macau": "Macau",
  "DE|Bona": "Bonn",
  "AR|Buenos Aires F.D.": "Cidade Autônoma de Buenos Aires",
  // Regiões (estados, províncias, distritos). "GE|Tiblíssi" acima vale para a cidade e a região.
  "AT|Viana": "Viena",
  "UY|Department de Montevidéu": "Departamento de Montevidéu",
  "IN|Maarastra": "Maharashtra",
  "PK|Sind": "Sindh",
  "HU|Budapest": "Budapeste",
  "OM|Governamento de Muscat": "Mascate",
  "SA|Ar Riyad": "Riade",
  "IQ|Bagdad": "Bagdá",
  "AM|Erevã": "Ierevan",
};

// Palavras com a forma de Portugal no meio de nomes maiores ("Oblast de Moscovo", "Ilha de Vancôver").
const PT_BR_WORDS: [RegExp, string][] = [
  [/\bMoscovo\b/g, "Moscou"],
  [/\bVancôver\b/g, "Vancouver"],
  [/\bHelsínquia\b/g, "Helsinque"],
  [/\bCopenhaga\b/g, "Copenhague"],
  [/\bAmesterdão\b/g, "Amsterdã"],
  [/\bRoterdão\b/g, "Roterdã"],
  [/\bTeerão\b/g, "Teerã"],
  [/\bBanguecoque\b/g, "Bangkok"],
];

// Acentos de Portugal em nomes terminados em -ónia, -énia, -ónica, -ónoma, -énova, -ónaco...
// (Polónia → Polônia, Saxónia → Saxônia, Eslovénia → Eslovênia, Génova → Gênova, Autónoma → Autônoma).
// Só nessas terminações, para não mexer em nomes locais (franceses, espanhóis) que usam é/ó.
const PT_PT_ACCENTS = /([óé])([nm])(ia|ica|ico|io|ova|aco|oma|omo)\b/g;

function toBrazilian(value: string, countryCode: string): string {
  const fixed = PT_BR_NAMES[`${countryCode}|${value}`];

  if (fixed) return fixed;

  let result = value;

  for (const [pattern, replacement] of PT_BR_WORDS) result = result.replace(pattern, replacement);

  return result.replace(PT_PT_ACCENTS, (_, vowel: string, nasal: string, ending: string) =>
    `${vowel === "ó" ? "ô" : "ê"}${nasal}${ending}`,
  );
}

/* --------------------------------------------------------------------------
   Nomes do Brasil que a base não conhece
   A GeoNames só tem "Nova Iorque", "Moscovo", "Copenhaga"... Quem digita a forma
   brasileira não achava a cidade (ou achava outra com o mesmo nome). Para esses
   nomes, a busca em inglês procura pelo nome em inglês.
   -------------------------------------------------------------------------- */

const SEARCH_ALIASES: Record<string, string> = {
  "nova york": "New York",
  "nova orleans": "New Orleans",
  moscou: "Moscow",
  copenhague: "Copenhagen",
  helsinque: "Helsinki",
  amsterda: "Amsterdam",
  roterda: "Rotterdam",
  kiev: "Kyiv",
  quieve: "Kyiv",
  delhi: "Delhi",
  "nova delhi": "New Delhi",
  monaco: "Monaco",
  tunis: "Tunis",
  tessalonica: "Thessaloniki",
  ierevan: "Yerevan",
  "cidade do kuwait": "Kuwait City",
  reykjavik: "Reykjavik",
  teera: "Tehran",
};

// O texto a usar na busca em inglês: o nome em inglês, se a pessoa digitou uma forma
// brasileira conhecida (inteira ou já com 6 letras ou mais e sem ambiguidade), senão o próprio texto.
export function englishQuery(query: string): string {
  const typed = normalize(query);

  if (SEARCH_ALIASES[typed]) return SEARCH_ALIASES[typed];

  if (typed.length >= 6) {
    const matches = Object.keys(SEARCH_ALIASES).filter((alias) => alias.startsWith(typed));

    if (matches.length === 1) return SEARCH_ALIASES[matches[0]];
  }

  return query;
}

// O nome do lugar começa com o que foi digitado (em alguma palavra)? Serve para descartar
// resultados que a busca em inglês achou por apelidos antigos (buscar "Chicago" trazia "Willard").
export function nameMatches(query: string, name: string | undefined): boolean {
  if (!name) return false;

  const typed = normalize(query);

  const words = normalize(name);

  return words.startsWith(typed) || words.includes(` ${typed}`);
}

/* --------------------------------------------------------------------------
   Monta o nome final de um resultado
   `local` é o resultado no idioma do app; `english`, o mesmo lugar na busca em inglês
   (quando existe). Os dois têm o mesmo id na GeoNames.
   -------------------------------------------------------------------------- */

export function labelPlace(local: RawPlace, english: RawPlace | undefined, language: Language): PlaceLabel {
  const code = (local.country_code ?? english?.country_code ?? "").toUpperCase();

  // Em inglês, o resultado em inglês já é o local.
  const base = language === "en-US" ? (english ?? local) : local;

  let name = base.name;
  let admin1 = HIDE_ADMIN1.has(code) ? undefined : base.admin1;

  // Estados e províncias: pela tabela, a partir do nome em inglês.
  const subdivision = english?.admin1 ? SUBDIVISIONS[code]?.[english.admin1] : undefined;

  if (subdivision && admin1 !== undefined) {
    admin1 = language === "pt-BR" ? subdivision[0] : language === "es" ? subdivision[1] : english?.admin1;
  }

  if (language === "pt-BR") {
    name = toBrazilian(name, code);

    if (admin1 && !subdivision) admin1 = toBrazilian(admin1, code);
  }

  const country = countryName(code, language, base.country ?? english?.country ?? "");

  // Região igual à cidade ou ao país ("Tóquio, Tóquio", "Taiwan, Taiwan") não acrescenta nada.
  if (admin1 && (admin1 === name || admin1 === country)) admin1 = undefined;

  return { name, admin1, country };
}

/* --------------------------------------------------------------------------
   Ordem das sugestões
   A API devolve o primeiro nome que bate, mesmo que seja um vilarejo (buscar "Kiev"
   trazia um povoado russo; "Mecca", uma cidade da Califórnia). Aqui juntamos as duas
   buscas e ordenamos pela relevância: tamanho da cidade, nome exato e capitais primeiro.
   -------------------------------------------------------------------------- */

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[-'’.]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

// Que tipo de lugar entra nas sugestões: cidades e bairros (PPL...), ilhas, regiões e países.
// Ficam de fora aeroportos, picos, geleiras, parques, rios... que a API também devolve.
export function isSettlement(place: RawPlace): boolean {
  return /^(PPL|ISL|ADM|PCL)/.test(place.feature_code ?? "PPL");
}

export function placeScore(query: string, local: RawPlace, english: RawPlace | undefined): number {
  const wanted = normalize(query);

  const exact = [local.name, english?.name].some((name) => name && normalize(name) === wanted);

  // O nome não tem o que foi digitado: a API achou por um apelido antigo (buscar "Chicago" trazia
  // "Willard", que um dia se chamou "Chicago Junction"). Continua na lista, mas no fim.
  const matches = [local.name, english?.name].some((name) => nameMatches(query, name));

  const population = Math.log10((local.population ?? english?.population ?? 0) + 10);

  // Capitais de país e de estado são os lugares que as pessoas mais procuram.
  const capital = local.feature_code === "PPLC" ? 0.6 : local.feature_code === "PPLA" ? 0.3 : 0;

  return population + (exact ? 1.2 : 0) + capital - (matches ? 0 : 3);
}
