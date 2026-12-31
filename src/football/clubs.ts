// One palette for every shirt and badge, so two clubs with the same colours are
// drawn alike and the game can tell which shirts look the same.
export const COLOURS = {
  red: { hex: "#D7182A", name: "red" },
  darkred: { hex: "#A0153E", name: "dark red" },
  claret: { hex: "#6E1631", name: "claret" },
  blue: { hex: "#1F4BB0", name: "blue" },
  navy: { hex: "#152A55", name: "navy" },
  sky: { hex: "#76B8E6", name: "sky blue" },
  white: { hex: "#FFFFFF", name: "white" },
  black: { hex: "#1C1C1C", name: "black" },
  yellow: { hex: "#FFD21F", name: "yellow" },
  green: { hex: "#0B8A4C", name: "green" },
  purple: { hex: "#5B2C8C", name: "purple" },
  orange: { hex: "#F08A1C", name: "orange" },
  gold: { hex: "#D9A53B", name: "gold" },
} as const;

export type Colour = keyof typeof COLOURS;

// Two colours: stripes and hoops alternate them, halves split them left and
// right, sleeves and band put the second on the sleeves or a centre band, and
// diagonal puts the first above a line from the right shoulder to the left hip.
export type Kit = {
  pattern: "plain" | "stripes" | "hoops" | "halves" | "sleeves" | "band" | "diagonal";
  colours: [Colour] | [Colour, Colour];
  trim: Colour;
  shorts: Colour;
  edge?: Colour;
};

// The stand-in the game draws when the official badge has not been downloaded,
// from the club's colours, letters and best-known emblem.
// With an emblem or mark, the letters sit on a band in the ring colour.
// Without one, they sit large on a plate in the middle.
export type Badge = {
  shape: "shield" | "circle" | "diamond";
  pattern: "plain" | "stripes" | "halves" | "lozenges";
  colours: [Colour] | [Colour, Colour];
  ring: Colour;
  letters: string;
  ink: Colour;
  plate?: Colour;
  emblem?: string;
  mark?: "cannon" | "hammers" | "tower";
};

export const COUNTRIES = {
  "gb-eng": "England",
  "gb-sct": "Scotland",
  es: "Spain",
  it: "Italy",
  de: "Germany",
  fr: "France",
  pt: "Portugal",
  nl: "Netherlands",
  be: "Belgium",
  tr: "Turkey",
  gr: "Greece",
} as const;

export type CountryCode = keyof typeof COUNTRIES;

export type Club = {
  id: string;
  name: string;
  country: CountryCode;
  // 1 is the best-known club for a child in Britain. Rounds climb through these.
  rank: number;
  kit: Kit;
  badge: Badge;
};

export const CLUBS: Club[] = [
  {
    id: "man-utd",
    name: "Manchester United",
    country: "gb-eng",
    rank: 1,
    kit: { pattern: "plain", colours: ["red"], trim: "white", shorts: "white" },
    badge: { shape: "shield", pattern: "plain", colours: ["red"], ring: "black", letters: "MUFC", ink: "gold", emblem: "😈" },
  },
  {
    id: "liverpool",
    name: "Liverpool",
    country: "gb-eng",
    rank: 2,
    kit: { pattern: "plain", colours: ["red"], trim: "white", shorts: "red" },
    badge: { shape: "shield", pattern: "plain", colours: ["red"], ring: "gold", letters: "LFC", ink: "black", emblem: "🐦" },
  },
  {
    id: "arsenal",
    name: "Arsenal",
    country: "gb-eng",
    rank: 3,
    kit: { pattern: "sleeves", colours: ["red", "white"], trim: "white", shorts: "white" },
    badge: { shape: "shield", pattern: "plain", colours: ["red"], ring: "navy", letters: "AFC", ink: "white", mark: "cannon" },
  },
  {
    id: "chelsea",
    name: "Chelsea",
    country: "gb-eng",
    rank: 4,
    kit: { pattern: "plain", colours: ["blue"], trim: "white", shorts: "blue" },
    badge: { shape: "circle", pattern: "plain", colours: ["blue"], ring: "gold", letters: "CFC", ink: "navy", emblem: "🦁" },
  },
  {
    id: "man-city",
    name: "Manchester City",
    country: "gb-eng",
    rank: 5,
    kit: { pattern: "plain", colours: ["sky"], trim: "navy", shorts: "white" },
    badge: { shape: "circle", pattern: "plain", colours: ["sky"], ring: "navy", letters: "MCFC", ink: "white", emblem: "⛵" },
  },
  {
    id: "real-madrid",
    name: "Real Madrid",
    country: "es",
    rank: 6,
    kit: { pattern: "plain", colours: ["white"], trim: "gold", shorts: "white" },
    badge: { shape: "circle", pattern: "plain", colours: ["white"], ring: "gold", letters: "RM", ink: "navy", emblem: "👑" },
  },
  {
    id: "barcelona",
    name: "Barcelona",
    country: "es",
    rank: 7,
    kit: { pattern: "stripes", colours: ["blue", "darkred"], trim: "gold", shorts: "blue" },
    badge: { shape: "shield", pattern: "stripes", colours: ["blue", "darkred"], ring: "gold", letters: "FCB", ink: "navy", emblem: "⚽" },
  },
  {
    id: "tottenham",
    name: "Tottenham Hotspur",
    country: "gb-eng",
    rank: 8,
    kit: { pattern: "plain", colours: ["white"], trim: "navy", shorts: "navy" },
    badge: { shape: "circle", pattern: "plain", colours: ["white"], ring: "navy", letters: "THFC", ink: "white", emblem: "🐓" },
  },
  {
    id: "bayern",
    name: "Bayern Munich",
    country: "de",
    rank: 9,
    kit: { pattern: "plain", colours: ["red"], trim: "white", shorts: "red" },
    badge: { shape: "circle", pattern: "lozenges", colours: ["blue", "white"], ring: "red", letters: "FCB", ink: "white", plate: "red" },
  },
  {
    id: "juventus",
    name: "Juventus",
    country: "it",
    rank: 10,
    kit: { pattern: "stripes", colours: ["black", "white"], trim: "white", shorts: "white" },
    badge: { shape: "shield", pattern: "stripes", colours: ["black", "white"], ring: "black", letters: "J", ink: "black", plate: "white" },
  },
  {
    id: "psg",
    name: "Paris Saint-Germain",
    country: "fr",
    rank: 11,
    kit: { pattern: "band", colours: ["navy", "red"], trim: "navy", shorts: "navy", edge: "white" },
    badge: { shape: "circle", pattern: "plain", colours: ["navy"], ring: "white", letters: "PSG", ink: "navy", emblem: "🗼" },
  },
  {
    id: "celtic",
    name: "Celtic",
    country: "gb-sct",
    rank: 12,
    kit: { pattern: "hoops", colours: ["green", "white"], trim: "white", shorts: "white" },
    badge: { shape: "circle", pattern: "plain", colours: ["white"], ring: "green", letters: "CFC", ink: "white", emblem: "🍀" },
  },
  {
    id: "dortmund",
    name: "Borussia Dortmund",
    country: "de",
    rank: 13,
    kit: { pattern: "plain", colours: ["yellow"], trim: "black", shorts: "black" },
    badge: { shape: "circle", pattern: "plain", colours: ["yellow"], ring: "black", letters: "BVB", ink: "black", plate: "yellow" },
  },
  {
    id: "newcastle",
    name: "Newcastle United",
    country: "gb-eng",
    rank: 14,
    kit: { pattern: "stripes", colours: ["black", "white"], trim: "black", shorts: "black" },
    badge: { shape: "shield", pattern: "stripes", colours: ["black", "white"], ring: "black", letters: "NUFC", ink: "white", emblem: "🏰" },
  },
  {
    id: "milan",
    name: "AC Milan",
    country: "it",
    rank: 15,
    kit: { pattern: "stripes", colours: ["red", "black"], trim: "black", shorts: "white" },
    badge: { shape: "circle", pattern: "stripes", colours: ["red", "black"], ring: "gold", letters: "ACM", ink: "red", plate: "white" },
  },
  {
    id: "rangers",
    name: "Rangers",
    country: "gb-sct",
    rank: 16,
    kit: { pattern: "plain", colours: ["blue"], trim: "red", shorts: "white" },
    badge: { shape: "circle", pattern: "plain", colours: ["blue"], ring: "red", letters: "RFC", ink: "white", plate: "blue" },
  },
  {
    id: "inter",
    name: "Inter Milan",
    country: "it",
    rank: 17,
    kit: { pattern: "stripes", colours: ["blue", "black"], trim: "black", shorts: "black" },
    badge: { shape: "circle", pattern: "stripes", colours: ["blue", "black"], ring: "gold", letters: "IM", ink: "navy", plate: "gold" },
  },
  {
    id: "aston-villa",
    name: "Aston Villa",
    country: "gb-eng",
    rank: 18,
    kit: { pattern: "sleeves", colours: ["claret", "sky"], trim: "sky", shorts: "white" },
    badge: { shape: "shield", pattern: "plain", colours: ["claret"], ring: "sky", letters: "AVFC", ink: "claret", emblem: "🦁" },
  },
  {
    id: "everton",
    name: "Everton",
    country: "gb-eng",
    rank: 19,
    kit: { pattern: "plain", colours: ["blue"], trim: "white", shorts: "white" },
    badge: { shape: "circle", pattern: "plain", colours: ["blue"], ring: "white", letters: "EFC", ink: "blue", mark: "tower" },
  },
  {
    id: "west-ham",
    name: "West Ham United",
    country: "gb-eng",
    rank: 20,
    kit: { pattern: "sleeves", colours: ["claret", "sky"], trim: "sky", shorts: "white" },
    badge: { shape: "shield", pattern: "plain", colours: ["claret"], ring: "sky", letters: "WHU", ink: "claret", mark: "hammers" },
  },
  {
    id: "atletico",
    name: "Atlético Madrid",
    country: "es",
    rank: 21,
    kit: { pattern: "stripes", colours: ["red", "white"], trim: "navy", shorts: "navy" },
    badge: { shape: "shield", pattern: "stripes", colours: ["red", "white"], ring: "navy", letters: "ATM", ink: "white", emblem: "🐻" },
  },
  {
    id: "ajax",
    name: "Ajax",
    country: "nl",
    rank: 22,
    kit: { pattern: "band", colours: ["white", "red"], trim: "white", shorts: "white" },
    badge: { shape: "circle", pattern: "plain", colours: ["red"], ring: "white", letters: "AJAX", ink: "red", plate: "white" },
  },
  {
    id: "benfica",
    name: "Benfica",
    country: "pt",
    rank: 23,
    kit: { pattern: "plain", colours: ["red"], trim: "white", shorts: "white" },
    badge: { shape: "shield", pattern: "halves", colours: ["red", "white"], ring: "gold", letters: "SLB", ink: "red", emblem: "🦅" },
  },
  {
    id: "porto",
    name: "Porto",
    country: "pt",
    rank: 24,
    kit: { pattern: "stripes", colours: ["blue", "white"], trim: "blue", shorts: "blue" },
    badge: { shape: "shield", pattern: "plain", colours: ["blue"], ring: "gold", letters: "FCP", ink: "blue", emblem: "🐉" },
  },
  {
    id: "roma",
    name: "Roma",
    country: "it",
    rank: 25,
    kit: { pattern: "plain", colours: ["darkred"], trim: "orange", shorts: "white" },
    badge: { shape: "shield", pattern: "plain", colours: ["darkred"], ring: "orange", letters: "ASR", ink: "darkred", emblem: "🐺" },
  },
  {
    id: "napoli",
    name: "Napoli",
    country: "it",
    rank: 26,
    kit: { pattern: "plain", colours: ["sky"], trim: "white", shorts: "white" },
    badge: { shape: "circle", pattern: "plain", colours: ["blue"], ring: "white", letters: "N", ink: "white", plate: "sky" },
  },
  {
    id: "marseille",
    name: "Marseille",
    country: "fr",
    rank: 27,
    kit: { pattern: "plain", colours: ["white"], trim: "sky", shorts: "white" },
    badge: { shape: "shield", pattern: "plain", colours: ["white"], ring: "sky", letters: "OM", ink: "white", emblem: "⭐" },
  },
  {
    id: "valencia",
    name: "Valencia",
    country: "es",
    rank: 28,
    kit: { pattern: "plain", colours: ["white"], trim: "orange", shorts: "black" },
    badge: { shape: "shield", pattern: "stripes", colours: ["yellow", "red"], ring: "black", letters: "VCF", ink: "white", emblem: "🦇" },
  },
  {
    id: "sporting",
    name: "Sporting CP",
    country: "pt",
    rank: 29,
    kit: { pattern: "hoops", colours: ["green", "white"], trim: "green", shorts: "black" },
    badge: { shape: "shield", pattern: "plain", colours: ["green"], ring: "gold", letters: "SCP", ink: "green", emblem: "🦁" },
  },
  {
    id: "lyon",
    name: "Lyon",
    country: "fr",
    rank: 30,
    kit: { pattern: "plain", colours: ["white"], trim: "red", shorts: "white" },
    badge: { shape: "shield", pattern: "halves", colours: ["red", "blue"], ring: "white", letters: "OL", ink: "blue", emblem: "🦁" },
  },
  {
    id: "galatasaray",
    name: "Galatasaray",
    country: "tr",
    rank: 31,
    kit: { pattern: "halves", colours: ["yellow", "red"], trim: "red", shorts: "red" },
    badge: { shape: "circle", pattern: "halves", colours: ["yellow", "red"], ring: "red", letters: "GS", ink: "red", plate: "yellow" },
  },
  {
    id: "sevilla",
    name: "Sevilla",
    country: "es",
    rank: 32,
    kit: { pattern: "plain", colours: ["white"], trim: "red", shorts: "white" },
    badge: { shape: "shield", pattern: "halves", colours: ["red", "white"], ring: "gold", letters: "SFC", ink: "red", plate: "white" },
  },
  {
    id: "lazio",
    name: "Lazio",
    country: "it",
    rank: 33,
    kit: { pattern: "plain", colours: ["sky"], trim: "navy", shorts: "white" },
    badge: { shape: "shield", pattern: "plain", colours: ["sky"], ring: "white", letters: "SSL", ink: "sky", emblem: "🦅" },
  },
  {
    id: "fiorentina",
    name: "Fiorentina",
    country: "it",
    rank: 34,
    kit: { pattern: "plain", colours: ["purple"], trim: "white", shorts: "white" },
    badge: { shape: "shield", pattern: "plain", colours: ["white"], ring: "purple", letters: "ACF", ink: "white", emblem: "⚜️" },
  },
  {
    id: "monaco",
    name: "Monaco",
    country: "fr",
    rank: 35,
    kit: { pattern: "diagonal", colours: ["red", "white"], trim: "red", shorts: "white" },
    badge: { shape: "shield", pattern: "lozenges", colours: ["red", "white"], ring: "red", letters: "ASM", ink: "white", emblem: "👑" },
  },
  {
    id: "psv",
    name: "PSV Eindhoven",
    country: "nl",
    rank: 36,
    kit: { pattern: "stripes", colours: ["red", "white"], trim: "black", shorts: "black" },
    badge: { shape: "shield", pattern: "stripes", colours: ["red", "white"], ring: "black", letters: "PSV", ink: "red", plate: "white" },
  },
  {
    id: "athletic",
    name: "Athletic Club",
    country: "es",
    rank: 37,
    kit: { pattern: "stripes", colours: ["red", "white"], trim: "white", shorts: "black" },
    badge: { shape: "shield", pattern: "stripes", colours: ["red", "white"], ring: "gold", letters: "AC", ink: "red", emblem: "🌳" },
  },
  {
    id: "schalke",
    name: "Schalke 04",
    country: "de",
    rank: 38,
    kit: { pattern: "plain", colours: ["blue"], trim: "white", shorts: "white" },
    badge: { shape: "circle", pattern: "plain", colours: ["white"], ring: "blue", letters: "S04", ink: "white", plate: "blue" },
  },
  {
    id: "atalanta",
    name: "Atalanta",
    country: "it",
    rank: 39,
    kit: { pattern: "stripes", colours: ["black", "blue"], trim: "black", shorts: "black" },
    badge: { shape: "circle", pattern: "stripes", colours: ["black", "blue"], ring: "black", letters: "A", ink: "black", plate: "white" },
  },
  {
    id: "fenerbahce",
    name: "Fenerbahçe",
    country: "tr",
    rank: 40,
    kit: { pattern: "stripes", colours: ["yellow", "navy"], trim: "navy", shorts: "white" },
    badge: { shape: "circle", pattern: "halves", colours: ["yellow", "navy"], ring: "white", letters: "FB", ink: "navy", plate: "white" },
  },
  {
    id: "besiktas",
    name: "Beşiktaş",
    country: "tr",
    rank: 41,
    kit: { pattern: "stripes", colours: ["black", "white"], trim: "white", shorts: "black" },
    badge: { shape: "circle", pattern: "stripes", colours: ["black", "white"], ring: "black", letters: "BJK", ink: "white", plate: "red" },
  },
  {
    id: "werder",
    name: "Werder Bremen",
    country: "de",
    rank: 42,
    kit: { pattern: "plain", colours: ["green"], trim: "white", shorts: "white" },
    badge: { shape: "diamond", pattern: "plain", colours: ["green"], ring: "white", letters: "W", ink: "white", plate: "green" },
  },
  {
    id: "real-sociedad",
    name: "Real Sociedad",
    country: "es",
    rank: 43,
    kit: { pattern: "stripes", colours: ["blue", "white"], trim: "white", shorts: "white" },
    badge: { shape: "circle", pattern: "stripes", colours: ["blue", "white"], ring: "gold", letters: "RS", ink: "blue", emblem: "👑" },
  },
  {
    id: "betis",
    name: "Real Betis",
    country: "es",
    rank: 44,
    kit: { pattern: "stripes", colours: ["green", "white"], trim: "green", shorts: "white" },
    badge: { shape: "shield", pattern: "stripes", colours: ["green", "white"], ring: "gold", letters: "RB", ink: "green", emblem: "👑" },
  },
  {
    id: "lille",
    name: "Lille",
    country: "fr",
    rank: 45,
    kit: { pattern: "plain", colours: ["red"], trim: "navy", shorts: "navy" },
    badge: { shape: "circle", pattern: "plain", colours: ["red"], ring: "navy", letters: "LOSC", ink: "white", emblem: "🐕" },
  },
  {
    id: "club-brugge",
    name: "Club Brugge",
    country: "be",
    rank: 46,
    kit: { pattern: "stripes", colours: ["blue", "black"], trim: "blue", shorts: "black" },
    badge: { shape: "shield", pattern: "plain", colours: ["blue"], ring: "black", letters: "CB", ink: "white", plate: "black" },
  },
  {
    id: "anderlecht",
    name: "Anderlecht",
    country: "be",
    rank: 47,
    kit: { pattern: "plain", colours: ["purple"], trim: "white", shorts: "purple" },
    badge: { shape: "shield", pattern: "plain", colours: ["white"], ring: "purple", letters: "RSCA", ink: "white", plate: "purple" },
  },
  {
    id: "panathinaikos",
    name: "Panathinaikos",
    country: "gr",
    rank: 48,
    kit: { pattern: "plain", colours: ["green"], trim: "white", shorts: "green" },
    badge: { shape: "circle", pattern: "plain", colours: ["green"], ring: "white", letters: "PAO", ink: "green", emblem: "☘️" },
  },
];
