// The trigger table as a list a person can read (kit/11-TALK.md, section 4). It is printed from
// the same rows the engine runs (src/talk/triggers.ts), so the list and the engine cannot differ.
// No line's words are printed: the list names moments and line ids only.
import { CONDITION_WORDS, MOMENT, MOMENTS, SHOP_EVENT } from "./data";
import { TABLE_KINDS } from "./facts";
import { OWN_KINDS, ROWS, type TriggerRow } from "./triggers";

const cell = (text: string) => text.replace(/\|/g, "/").replace(/\s+/g, " ").trim();

/** What a happening's name means, in plain words. */
const KIND_WORDS: Record<string, string> = {
  "night.start": "the night starts: the player sits down",
  "hand.start": "a hand starts, and the ante is due",
  "shuffle.start": "Sal starts to shuffle",
  "round.start": "a betting round starts",
  "turn.start": "a turn starts",
  move: "a seat moves: check, bet, call, raise or fold",
  "player.all_in": "the player's first all-in tonight comes from the ante or spending in the hand",
  "move.out_of_turn": "the player moves before his turn",
  "draw.start": "the draw starts",
  "draw.turn": "the draw comes round to a seat",
  "draw.swap": "a seat has swapped cards or stands pat",
  "draw.too_many": "the player slides over too many cards",
  "showdown.start": "Sal calls for the cards",
  "hand.shown": "a seat shows his cards",
  "pot.end": "the pot ends: at the showdown, or because everybody folded to one seat",
  "pot.pushed": "the pot has been pushed to the winner",
  "player.shows": "the player turns his cards up after everybody folded to him",
  top_up: "a man pulls out more money",
  "player.broke": "the player cannot pay the ante",
  "keys.in": "the player puts the keys past the line",
  "keys.kept": "the game says the hold is over and the keys were kept",
  "keys.won": "the player wins the hand for the keys",
  "keys.lost": "the player loses the hand for the keys",
  "player.leaves": "the player leaves",
  "cards.seen": "the faces of the player's cards were turned to a man's eyes for more than game.cardsSeenSeconds",
  "lean.cards": "the player leans toward a neighbour's cards",
  "money.take.pot": "the player takes money out of the pot",
  "ranking_card.pickup": "the player picks up the hand-ranking card",
  "watch.help": "the player opens the help on his wrist",
  sip: "the player sips his whiskey",
  "drink.bottle": "the player drinks from the bottle",
  "pour.own": "the player pours his own",
  "pour.overfill": "the player overfills a glass",
  "pour.for": "the player pours for a man",
  "glass.up": "the player holds his glass up",
  "beer.take": "the player takes a beer",
  "beer.struggle": "the player struggles with the cap",
  "beer.pop": "the cap pops",
  "glass.over": "a glass is knocked over",
  "peanut.eat": "the player eats a peanut",
  "peanut.in_glass": "a peanut lands in Sal's glass",
  "dice.roll": "the player rolls the dice",
  "dice.seven": "the dice show a seven",
  "dice.off_table": "a die leaves the table",
  "lamp.out": "the lamp goes out",
  "lamp.on": "the lamp comes back on",
  "lamp.reach": "the player's hand comes near the lamp's chain",
  "bottle.pickup": "the player picks up the whiskey bottle",
  "lighter.flick": "the player flicks the lighter",
  "cards.floor": "a card of the player's lands on the floor",
  "lean.back": "the player leans back",
  "look.pink_light": "the player looks at the pink light",
  "look.pink_light.end": "the player looks away from the pink light",
  "cigar.light": "the player lights a cigar",
};

/** The plain words of a happening's name: the list's own for the table, the file's for an event of the shop. */
export const kindWords = (kind: string): string | null => OWN_KINDS[kind] ?? SHOP_EVENT.get(kind)?.when ?? KIND_WORDS[kind] ?? null;

const conditionsOf = (row: TriggerRow): string => {
  const m = MOMENT.get(row.moment);
  if (!m) return "";
  const parts: string[] = [];
  for (const name of m.needs) parts.push(`the whole moment needs \`${name}\`: ${CONDITION_WORDS[name]}`);
  for (const e of m.entries) for (const name of e.needs) parts.push(`${e.id} needs \`${name}\`: ${CONDITION_WORDS[name]}`);
  for (const e of m.entries) if (e.nth !== null) parts.push(`${e.id} is for time ${e.nth} tonight`);
  for (const e of m.entries) if (e.chance < 1) parts.push(`${e.id} on a chance of ${e.chance}`);
  return parts.join("; ");
};

/** The whole list as Markdown. */
export const triggerListMarkdown = (): string => {
  const out: string[] = [];
  out.push("# VR Poker: the trigger list");
  out.push("");
  out.push("Every moment of `script/moments.json`, what sets it off in plain words, and its conditions. Printed by `src/talk/list.ts` from the rows of `src/talk/triggers.ts`, the same rows the talk engine runs. Do not edit by hand.");
  out.push("");
  out.push(`${ROWS.length} rows for ${MOMENTS.length} moments.`);
  out.push("");
  out.push("How to read it:");
  out.push("");
  out.push("- Set off by: the name of the happening the game tells the talk, and what it means. A name that begins `buy.`, `use.`, `hands.` or `temper.` is an event of `script/shop_events.json`. A name that begins `talk.` is the engine's own: a timer of its own or the state of the table.");
  out.push("- Test: what has to be true of that happening for this moment, in plain words.");
  out.push("- Starting rule: the rule of `kit/11-TALK.md`, section 4, where the kit gives one. Where the cell is empty the moment is set off by its When as written.");
  out.push("- Conditions: the `needs` of the moment and of its lines, in the words of the data.");
  out.push("- Measure: for a moment set off by where the player's head, hands or things are, the distance, angle or time. Each is a starting number of the build's, kept in `src/talk/tuning.ts`.");
  let block = "";
  for (const m of MOMENTS) {
    const rows = ROWS.filter((r) => r.moment === m.id);
    if (m.block !== block) {
      block = m.block;
      out.push("");
      out.push(`## ${m.block} ${m.block_title}`);
      out.push("");
      out.push("| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |");
      out.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
    }
    if (!rows.length) {
      out.push(`| ${m.id} | ${cell(m.when)} | ${m.level} | NOTHING YET | | | | |`);
      continue;
    }
    for (const r of rows) {
      const on = r.on.map((k) => `\`${k}\`${kindWords(k) ? ` (${cell(kindWords(k) as string)})` : ""}`).join("; ");
      out.push(`| ${m.id} | ${cell(m.when)} | ${m.level} | ${on} | ${cell(r.words)} | ${cell(r.rule ?? "")} | ${cell(conditionsOf(r))} | ${cell(r.measure ?? "")} |`);
    }
  }
  out.push("");
  return out.join("\n");
};

/** Every name the list can explain: for the test that no name is printed without its meaning. */
export const KNOWN_KINDS: readonly string[] = [...TABLE_KINDS, ...Object.keys(OWN_KINDS)];
