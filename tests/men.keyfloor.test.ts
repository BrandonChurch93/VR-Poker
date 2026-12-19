// A KEY PAYS FROM THE TABLE (the lead's B12083 and B12093, Dec 18, 2026; men_builder).
// Nights played BY HANDS (night.first, seed 1987, live, the made-up player), the men seated and Sal's hand steps
// registered as the page has them. On the tick a prompt of the player's opens, a second scripted hand (the test's)
// takes the top stack of his pile and tosses it off the table; the table has the nearest man put it back. While the
// stack is where a row says, the desktop key A is pressed (autoplay off, as capture/api.ts presses: a key is a live
// player's). Nothing is written into the world but that one flag.
//   - red on the stock tree: a key pressed while the money it must take lies on the FLOOR is taken, and the stack
//     goes from the floor to the pot through the air with no hand on it (rows "the floor" below).
//   - the same on both trees: the key while his stack is in the air of his own toss, with the man, in the air on its
//     way back (not taken: the reader's own rule); the key once it lies again (taken, from the table); a key whose
//     payment does not need the stack on the floor, an ante and a call (taken, from the table).
// NOT HERE: an ante that needs money on the floor (two tries with two hands did not put both of his stacks on the
// floor on one tick); a roll or the keys on the floor. Those are at the port alone: men.keyfloor.port.test.ts.
// On every tick of every night: the table's money is the game's (each seat and the pot), and no id is twice in the list.
// By ticks and ids only. A real headset is UNKNOWN: these are desktop keys.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { Inputs, InputSource, Thing, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { pokerKeys } from "../src/hands/shortcuts";
import { tablePort } from "../src/hands/table-port";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { readTheList } from "../src/sound/testing/listread";

type At = "air" | "floor" | "man" | "air back" | "lies";
/**
 * `waits`: the made-up player's script is off from the scene's opening to its end (a player who tosses and then
 * presses his key does nothing else: with the script on, its own hand pays the ante while the stack flies, and a key
 * during a hand's payment is dropped on the stock tree too). Without it the script is off for the key's one tick.
 */
interface Scene { name: string; hand: number; what: "turn" | "ante"; bank: (stacks: number) => boolean; keys: At[]; waits?: boolean }
interface Press { scene: string; at: At; tick: number; id: string | null; tossed: string[]; his: string[]; took: string[]; paid: string[] }
interface Played { presses: Press[]; cashOff: string[]; twice: string[]; opened: string[]; cameBack: string[]; tossedAtEnd: string[]; endTick: number }

const SEATS = ["Donnie", "You", "Vince", "Sal"] as const;
const HAND = "right", TOWARD: [number, number] = [1.4, 0.9];
const lies = (t: Thing | undefined): boolean => !!t && t.where === "table" && t.heldBy === null && t.data.path !== true;

/** One night to the end of its scenes (and `after` ticks more), or to `mostTicks`. */
const play = async (scenes: Scene[], after: number, mostTicks: number): Promise<Played> => {
  const seats = await seatThree("rough", true);
  const offSal = registerSalHandSteps(seats.men.Sal as never, config);
  try {
    const night = startNight({ preset: "night.first", seed: 1987, mode: "live", autoplay: true, byHands: true } as never);
    const e = night.engine, w = e.world as World;
    const own = night.handsSource as InputSource;
    type Script = { at(tick: number, world: Readonly<World>): Inputs; add(steps: never): void; idle(): boolean };
    // Its own stream, stepped every tick; the right hand is the test's only from its take to the end of its toss.
    const mine = scriptedHands(config, tablePort, createRandom(987_654), []) as unknown as Script;
    let tossing = false;
    const keys = pokerKeys();
    let pressNow = false, pressed: string | null = null, last: Inputs | null = null;
    e.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, world: Readonly<World>): Inputs => {
      const b = mine.at(tick, world);
      if (pressNow && last) {
        pressed = keys.press(world, "a");
        return { ...last, tick, presses: pressed ? [pressed] : [] };
      }
      const a = own.at(tick, world);
      last = a;
      if (!tossing) return a;
      if (mine.idle()) { tossing = false; return a; }
      return { ...a, hands: { ...a.hands, [HAND]: b.hands[HAND] } };
    } } as unknown as InputSource);

    const out: Played = { presses: [], cashOff: [], twice: [], opened: [], cameBack: [], tossedAtEnd: [], endTick: -1 };
    let n = 0, k = 0, tossed: string[] = [], open = false, end = Infinity;
    const back = new Map<string, number>();
    let pressing: At | null = null;
    while (!w.game.over && w.tick < mostTicks && w.tick < end) {
      const hisBefore = moneyOf(w.things, "You").map((t) => `${t.id}:${t.where}`);
      const whereBefore = new Map(w.things.list.map((t) => [t.id, t.where] as const));
      const wasHis = new Set(moneyOf(w.things, "You").map((t) => t.id));
      e.step(1);
      const v = w.game.view; if (!v) continue;
      const hs = w.game.happenings as unknown as Array<Record<string, unknown>>;
      if (pressing) {
        (w.hands as { autoplay: boolean }).autoplay = scenes[n]!.waits !== true; pressNow = false;
        const went = w.things.list.filter((t) => wasHis.has(t.id) && t.data.spot === "pot");
        out.presses.push({ scene: scenes[n]!.name, at: pressing, tick: w.tick, id: pressed, tossed: [...tossed], his: hisBefore,
          took: went.map((t) => `${t.id} from ${String(whereBefore.get(t.id))}`),
          paid: hs.filter((h) => h.seat === "You" && (h.kind === "move" || h.kind === "ante_paid")).map((h) => `${String(h.kind)} ${String(h.move ?? "")} ${String(h.stacks)}${h.allIn === true ? " all in" : ""}`.replace("  ", " ")) });
        pressing = null; k++;
      }
      // The cash, every tick: the table against the game, each seat and the pot; and no id twice.
      const game = [...SEATS.map((s) => v.seats[s].stacks), v.potStacks], real = [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
      if (game.join() !== real.join()) out.cashOff.push(`t${w.tick} game ${game.join(" ")} table ${real.join(" ")}`);
      if (new Set(w.things.list.map((t) => t.id)).size !== w.things.list.length) out.twice.push(`t${w.tick}`);
      for (const h of w.things.happened as unknown as Array<Record<string, unknown>>)
        if (h.what === "came_back" && tossed.includes(String(h.id)) && !back.has(String(h.id))) { back.set(String(h.id), w.tick); out.cameBack.push(`${String(h.id)} t${w.tick} on ${String(h.on)}`); }
      const scene = scenes[n];
      if (!scene) continue;
      const mineNow = w.game.pending?.actor === "You" && w.game.pending.what === scene.what;
      if (!open) {
        const opens = v.handNumber >= scene.hand && scene.bank(v.seats.You.stacks) && mineNow &&
          (scene.what === "ante" || hs.some((h) => h.kind === "turn_started" && h.seat === "You" && Number(h.toCallStacks) >= 1));
        if (!opens) continue;
        const top = moneyOf(w.things, "You").filter((t) => t.kind === "stack" && lies(t)).sort((a, b) => b.p[1] - a.p[1]).slice(0, 1);
        tossed = top.map((t) => t.id); back.clear(); open = true; k = 0;
        if (scene.waits) (w.hands as { autoplay: boolean }).autoplay = false;
        tossing = true;
        mine.add([{ do: "take", hand: HAND, thing: tossed[0]! }, { do: "toss", hand: HAND, toward: TOWARD }, { do: "rest", hand: HAND }] as never);
        out.opened.push(`${scene.name} t${w.tick} hand ${v.handNumber} he has ${v.seats.You.stacks} to call ${v.toCallStacks}: tossed ${tossed.join(" ")}`);
        continue;
      }
      const things = tossed.map((id) => w.things.list.find((t) => t.id === id));
      const first = things[0], cb = back.get(tossed[0]!) ?? -1;
      const at = scene.keys[k];
      if (at === undefined) {
        // The scene is over when what was tossed lies again or is the pot's.
        if (things.every((t) => lies(t))) { if (scene.waits) (w.hands as { autoplay: boolean }).autoplay = true; n++; open = false; if (n === scenes.length) end = w.tick + after; }
        continue;
      }
      // His prompt closed with keys of the scene left: the night ends here and the rows say what was taken.
      if (!mineNow) { out.opened.push(`${scene.name} t${w.tick}: his prompt closed before the key "${at}"`); (w.hands as { autoplay: boolean }).autoplay = true; end = w.tick + after; n = scenes.length; continue; }
      const now = at === "air" ? first?.where === "air" && cb < 0
        : at === "floor" ? things.every((t) => t?.where === "floor")
        : at === "man" ? first?.where === "man" && cb > 0 && w.tick >= cb + 40
        : at === "air back" ? first?.where === "air" && cb > 0
        : tossed.every((id) => back.has(id)) && things.every((t) => lies(t));
      if (now) { pressing = at; pressNow = true; pressed = null; (w.hands as { autoplay: boolean }).autoplay = false; }
    }
    out.endTick = w.tick;
    out.tossedAtEnd = tossed.map((id) => { const t = w.things.list.find((x) => x.id === id); return `${id} ${String(t?.where)} owner ${String(t?.owner)} spot ${String(t?.data.spot)}`; });
    console.log(`KEYFLOOR\n  ${[...out.opened, ...out.presses.map((p) => `t${p.tick} ${p.scene}: key A with ${p.tossed.join(" ")} ${p.at}: prompt ${p.id ?? "NONE"}; took [${p.took.join(", ")}]; the game: [${p.paid.join(", ")}]; his money the tick before: ${p.his.join(" ")}`), `came back: ${out.cameBack.join("; ") || "none"}`, `at the end t${out.endTick}: ${out.tossedAtEnd.join("; ")}`, `cash off ${out.cashOff.length} ticks; an id twice ${out.twice.length} ticks`].join("\n  ")}`);
    return out;
  } finally { offSal(); seats.leave(); }
};

beforeAll(async () => { await readTheList(); }, 90_000);

describe("a key pays from the table (B12083)", () => {
  it("hand 7, his last stack tossed off the table: the call key is taken only once the stack lies on the table again", async () => {
    const p = await play([{ name: "his last stack", hand: 7, what: "turn", bank: (s) => s === 1, keys: ["air", "floor", "man", "air back", "lies"] }], 8, 46_000);
    expect(p.cashOff, "cash off").toEqual([]);
    expect(p.twice, "an id twice").toEqual([]);
    const floor = p.presses.find((x) => x.at === "floor");
    expect(floor?.id ?? null, "his prompt was open at the key with his stack on the floor").not.toBeNull();
    expect(floor?.took, "the key with his stack on the floor took").toEqual([]);
    expect(p.presses.map((x) => x.at)).toEqual(["air", "floor", "man", "air back", "lies"]);
    expect(p.presses.map((x) => x.id !== null), "his prompt was open at each key").toEqual([true, true, true, true, true]);
    const stack = p.presses[0]!.tossed[0]!;
    for (const x of p.presses.slice(0, 4)) {
      expect(x.took, `the key with his stack ${x.at} (t${x.tick}) took`).toEqual([]);
      expect(x.paid, `the key with his stack ${x.at} (t${x.tick}) paid`).toEqual([]);
    }
    expect(p.cameBack.length, "a man put it back").toBe(1);
    expect(p.presses[4]!.took).toEqual([`${stack} from table`]);
    expect(p.presses[4]!.paid).toEqual(["move call 1 all in"]);
  }, 600_000);

  it("hand 1, one stack on the floor that the payment does not need: the ante key and the call key pay from the table", async () => {
    const p = await play([
      { name: "the ante", hand: 1, what: "ante", bank: (s) => s >= 2, keys: ["floor"], waits: true },
      { name: "a call", hand: 1, what: "turn", bank: (s) => s >= 2, keys: ["floor"] },
    ], 8, 20_000);
    expect(p.cashOff, "cash off").toEqual([]);
    expect(p.twice, "an id twice").toEqual([]);
    expect(p.presses.map((x) => `${x.scene} ${x.at}`)).toEqual(["the ante floor", "a call floor"]);
    for (const x of p.presses) {
      expect(x.id, `${x.scene}: his prompt was open`).not.toBeNull();
      expect(x.paid.length, `${x.scene}: the key was taken`).toBe(1);
      expect(x.took.length, `${x.scene}: stacks went to the pot`).toBeGreaterThan(0);
      expect(x.took.filter((t) => !t.endsWith(" from table")), `${x.scene}: taken from off the table`).toEqual([]);
      expect(x.took.some((t) => t.startsWith(`${x.tossed[0]} `)), `${x.scene}: the stack on the floor was taken`).toBe(false);
    }
    expect(p.cameBack.length).toBe(2);
    expect(p.tossedAtEnd.every((t) => t.endsWith(" table owner You spot pile")), `at the end: ${p.tossedAtEnd.join("; ")}`).toBe(true);
  }, 600_000);
});
