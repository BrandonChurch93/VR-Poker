// The address parameters (kit/05-ARCHITECTURE.md, Modes: the review menu), read in one place.
// A bad value is repaired to the nearest good one with a note for the console; it never fails a visitor.
// Nothing here touches the page: main.ts hands in the text after the "?" and prints the notes.
import type { Card } from "../game/events";
import type { Tier } from "./config";
import type { Mode } from "./world";

/** The probe measures a real visit. It has the same seat, sound and controls as ordinary play. */
export const isLivePage = (mode: Mode): boolean => mode === "live" || mode === "probe";

export interface Known {
  modes: readonly Mode[];
  /** Modes that are named in the plan and answer with a stub today. */
  stubModes: readonly Mode[];
  tiers: readonly Tier[];
  presets: readonly string[];
  views: readonly string[];
  cameras: readonly string[];
  lines: readonly string[];
  gags: readonly string[];
  defaults: { mode: Mode; tier: Tier; preset: string; view: string; camera: string; seed: number; width: number; height: number; captions: boolean };
}

export interface Address {
  mode: Mode;
  tier: Tier;
  /** Null: no seed was named (live play draws one at "Sit down"). */
  seed: number | null;
  preset: string;
  presetNamed: boolean;
  /** The player's first five cards, or null. */
  cards: Card[] | null;
  line: string | null;
  gag: string | null;
  captions: boolean;
  stats: boolean;
  view: string;
  camera: string;
  width: number;
  height: number;
  notes: string[];
}

/** How many single letters must be added, dropped or changed to turn one word into the other. */
export const lettersApart = (a: string, b: string): number => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
};

/** The nearest good name: the same letters in any case first, then the fewest letters apart (the earlier in the list on a tie). */
export const nearestName = (given: string, good: readonly string[], fallback: string): string => {
  const low = given.trim().toLowerCase();
  const same = good.find((g) => g.toLowerCase() === low);
  if (same !== undefined) return same;
  let best = fallback;
  let bestApart = Infinity;
  for (const g of good) {
    const apart = lettersApart(low, g.toLowerCase());
    // Only a name that is more alike than not is "nearest"; anything further off gets the usual one.
    if (apart < bestApart && apart <= Math.max(2, Math.floor(g.length / 2))) {
      best = g;
      bestApart = apart;
    }
  }
  return best;
};

const RANKS: Record<string, number> = { "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, "10": 10, t: 10, j: 11, q: 12, k: 13, a: 14 };
/** Reads "As,Kd,10h,9c,2s". Returns the cards that could be read, without doubles. */
export const readCards = (text: string): { cards: Card[]; bad: string[] } => {
  const cards: Card[] = [];
  const bad: string[] = [];
  for (const piece of text.split(/[\s,.+]+/).filter(Boolean)) {
    const m = /^(10|[2-9tjqka])([cdhs])$/i.exec(piece);
    const card = m ? { rank: RANKS[m[1].toLowerCase()], suit: m[2].toLowerCase() as Card["suit"] } : null;
    if (!card || cards.some((c) => c.rank === card.rank && c.suit === card.suit)) bad.push(piece);
    else cards.push(card);
  }
  return { cards, bad };
};

const SEED_TOP = 4294967295;

export const readAddress = (search: string, known: Known): Address => {
  const params = new URLSearchParams(search);
  const notes: string[] = [];
  const d = known.defaults;
  const repaired = (name: string, given: string, used: string | number) => notes.push(`VR Poker: ${name}=${given} is not usable; using ${used}.`);

  const name = (key: string, good: readonly string[], fallback: string): string => {
    const given = params.get(key);
    if (given === null) return fallback;
    const used = nearestName(given, good, fallback);
    if (used !== given) repaired(key, given, used);
    return used;
  };
  const whole = (key: string, fallback: number, low: number, high: number): number => {
    const given = params.get(key);
    if (given === null) return fallback;
    const v = Number(given);
    if (given.trim() === "" || !Number.isFinite(v)) {
      repaired(key, given, fallback);
      return fallback;
    }
    const used = Math.min(high, Math.max(low, Math.round(v)));
    if (used !== v) repaired(key, given, used);
    return used;
  };
  const yesNo = (key: string, fallback: boolean): boolean => {
    const given = params.get(key);
    if (given === null) return fallback;
    const low = given.trim().toLowerCase();
    if (["1", "true", "on", "yes", ""].includes(low)) return true;
    if (["0", "false", "off", "no"].includes(low)) return false;
    repaired(key, given, fallback ? 1 : 0);
    return fallback;
  };

  const mode = name("mode", [...known.modes, ...known.stubModes], d.mode) as Mode;
  if (known.stubModes.includes(mode) && !known.modes.includes(mode)) notes.push(`VR Poker: mode=${mode} is a stub in this phase: the page says so and shows the ${d.mode} game.`);
  const tier = name("tier", known.tiers, d.tier) as Tier;
  const seed = params.has("seed") ? whole("seed", d.seed, 0, SEED_TOP) : null;
  const preset = name("preset", known.presets, d.preset);
  const view = name("view", known.views, d.view);
  const camera = name("camera", known.cameras, d.camera);

  let cards: Card[] | null = null;
  const cardsGiven = params.get("cards");
  if (cardsGiven !== null) {
    const read = readCards(cardsGiven);
    cards = read.cards.slice(0, 5);
    if (read.bad.length || read.cards.length !== 5) {
      notes.push(`VR Poker: cards=${cardsGiven} should be five different cards such as As,Kd,10h,9c,2s; using ${cards.length ? cards.map((c) => `${c.rank > 10 ? "JQKA"[c.rank - 11] : c.rank}${c.suit}`).join(",") + " and dealt cards for the rest" : "dealt cards"}.`);
    }
    if (cards.length === 0) cards = null;
  }

  let line: string | null = null;
  const lineGiven = params.get("line");
  if (lineGiven !== null) {
    const used = nearestName(lineGiven, known.lines, "");
    if (used === "") notes.push(`VR Poker: line=${lineGiven} is no row of script/lines.json; no line is played.`);
    else {
      if (used !== lineGiven) repaired("line", lineGiven, used);
      line = used;
    }
  }
  let gag: string | null = null;
  const gagGiven = params.get("gag");
  if (gagGiven !== null) {
    const used = nearestName(gagGiven, known.gags, "");
    if (used === "") notes.push(`VR Poker: gag=${gagGiven} is no gag of the shop; no gag is played.`);
    else {
      if (used !== gagGiven) repaired("gag", gagGiven, used);
      gag = used;
    }
  }

  return {
    mode,
    tier,
    seed,
    preset,
    presetNamed: params.has("preset"),
    cards,
    line,
    gag,
    captions: yesNo("captions", d.captions),
    stats: yesNo("stats", false),
    view,
    camera,
    width: whole("w", d.width, 16, 8192),
    height: whole("h", d.height, 16, 8192),
    notes,
  };
};
