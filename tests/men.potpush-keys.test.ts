// SAL'S HANDS LET GO OF THE POT BEFORE HE TAKES THE KEYS (the lead's B10021 and B10035, Dec 17, 2026: "physical
// hand lets go before another action starts, no lost keys/talk/must or hands waiting for ever, no changes to
// poker, ledger, event times"; "Retain clip to release using its variant's actual let-go step ... Preserve
// existing busyUntil ... Keep separate red/green and non-keys control").
//
// Two games of seed 7 (the first hand's cards of tests/engine.keys-endings.test.ts, the player with one stack and
// no roll), the three bodies seated and Sal's hand steps given, nothing written to the world:
//   - "keys": the player buys the last lighter with his only stack, stakes his keys and loses them: the pot is
//     pushed and the keys are lost on ONE tick, and his puppet runs "push the pot" and "take the keys" one after
//     the other. MEASURED before on a545ef52b4: "take the keys" began on the pot stacks' touch (+44) and the
//     stacks rode his hands to +68 with "push the pot" over (15 stacks, 25 ticks each: 375 stack ticks).
//   - "plain" (the control): the player antes and loses the first hand, no keys in it: the push is whole.
// Read on every tick from the pot's push: his slice, the pot's stacks by id with the table's own steps for each
// (`stepsOnMove`: touch, let go), the key ring's stamp, the game's happenings and the lines begun.
// MEASURED in Node; a real headset: UNKNOWN. Ticks are counted; nothing waits on wall time.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import type { World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

type Night = "keys" | "plain";
const RANKS: Record<string, Card["rank"]> = { "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, T: 10, J: 11, Q: 12, K: 13, A: 14 };
const cards = (text: string): Card[] => text.trim().split(/\s+/).map((c) => ({ rank: RANKS[c[0]!]!, suit: c[1]!.toLowerCase() as Card["suit"] }));
const HANDS = { Donnie: cards("AS KS QS JS TS"), You: cards("2C 4D 6H 8S 9C"), Vince: cards("3C 5D 7H 9S TC"), Sal: cards("2D 4H 6S 8C TD") };
const DECK = ((): Card[] => {
  const first: Card[] = [];
  for (let i = 0; i < 5; i++) for (const seat of ["Donnie", "You", "Vince", "Sal"] as const) first.push(HANDS[seat][i]!);
  const used = new Set(first.map((c) => `${c.rank}${c.suit}`));
  return [...first, ...freshDeck().filter((c) => !used.has(`${c.rank}${c.suit}`))];
})();

interface Slice { action: string; variant: number; since: number; until: number; busy: number | null; queue: string[] }
interface Read {
  pot: number; keysLost: number; events: string[]; lines: string[];
  /** His slice on every tick from the pot's push, by the tick's offset from it. */
  slices: Slice[];
  /** The pot's stacks by id: the table's own touch and let go for each, as offsets from the pot's push. */
  stacks: { id: string; touch: number; letGo: number }[];
  /** The key ring's stamp: its kind and first tick (offset), and his action on that tick. */
  ring: { kind: string; first: number; under: string } | null;
}
const SPAN = 520;

const play = async (tier: "rough" | "film", night: Night): Promise<Read> => {
  await readTheList();
  const seated = await seatThree(tier);
  const offSal = registerSalHandSteps(seated.men.Sal as never, config);
  try {
    const cfg = structuredClone(config);
    cfg.game.startMoney = 10;
    cfg.game.startRolls = 0;
    cfg.game.startStacks = 1;
    const set = makeSystems({ config: cfg, playerByHands: false, stackedDeck: () => DECK });
    const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: night === "plain" });
    const w = engine.world as World;
    const out: Read = { pot: -1, keysLost: -1, events: [], lines: [], slices: [], stacks: [], ring: null };
    let bought = false;
    for (let i = 0; i < 40000 && (out.pot < 0 ? !w.game.over : w.tick < out.pot + SPAN); i++) {
      engine.step(1);
      const t = w.tick;
      if (night === "keys" && !bought && w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
        bought = true;
        engine.setSource(scriptedSource([{ tick: t + 1, presses: ["shop.buy:lighter"] }], cfg));
      }
      for (const e of w.game.happenings as unknown as { kind: string }[]) {
        if (e.kind === "keys_offered") {
          w.hands.autoplay = false;
          engine.setSource(scriptedSource([{ tick: t + 10, moves: [{ do: "stake_keys" }] }], cfg));
        }
        if (e.kind === "keys_staked") w.hands.autoplay = true;
        if (e.kind === "pot_pushed" && out.pot < 0) out.pot = t;
        if (e.kind === "keys_lost" && out.keysLost < 0) out.keysLost = t;
        if (out.pot >= 0 && ["pot_pushed", "keys_lost", "hand_ended", "hand_started", "night_ended"].includes(e.kind)) out.events.push(`+${t - out.pot} ${e.kind}`);
      }
      if (out.pot < 0) continue;
      for (const l of w.talk.started) out.lines.push(`+${t - out.pot} ${l.speaker} ${l.lineId}`);
      const s = w.men.Sal;
      out.slices[t - out.pot] = { action: String(s.action), variant: Number(s.variant), since: Number(s.actionSince) - out.pot, until: Number(s.actionUntil) - out.pot, busy: s.busyUntil === null || s.busyUntil === undefined ? null : Number(s.busyUntil) - out.pot, queue: (s.queue ?? []).map((q) => q.action) };
      for (const x of w.things.list) {
        if (!x) continue;
        if (x.kind === "stack" && x.data.mvKind === "pot" && x.data.mvSeat === "Sal" && Number(x.data.mvFirst) === out.pot) {
          const on = stepsOnMove(w.things.list, x);
          if (!on || on.alone === true) continue;
          const had = out.stacks.find((q) => q.id === x.id);
          if (!had) out.stacks.push({ id: x.id, touch: on.steps.touch - out.pot, letGo: on.steps.letGo - out.pot });
          else if (t - out.pot <= had.letGo) { had.touch = on.steps.touch - out.pot; had.letGo = on.steps.letGo - out.pot; }
        }
        if (x.kind === "keys" && !out.ring && x.data.mvKind !== undefined && Number(x.data.mvFirst) >= out.pot) out.ring = { kind: String(x.data.mvKind), first: Number(x.data.mvFirst) - out.pot, under: "" };
      }
      if (out.ring && out.ring.under === "" && t - out.pot >= out.ring.first) out.ring.under = out.slices[out.ring.first]?.action ?? String(s.action);
    }
    return out;
  } finally {
    offSal();
    seated.leave();
  }
};

/** His actions from the pot's push in order, each with the offsets it began and ended on. */
const runs = (r: Read): { action: string; from: number; to: number }[] => {
  const list: { action: string; from: number; to: number }[] = [];
  r.slices.forEach((s, at) => {
    const last = list[list.length - 1];
    if (last && last.action === s.action && s.since <= last.from) last.to = at;
    else list.push({ action: s.action, from: at, to: at });
  });
  return list;
};
/** His slice on the first tick of the push of this pot (his puppet takes it up on its own step). */
const pushOf = (r: Read): Slice | undefined => r.slices.find((s) => s.action === "push the pot");
/** The stack ticks, touch to let go, on which his action is not that push. */
const offThePush = (r: Read): number => {
  const push = pushOf(r);
  let off = 0;
  for (const q of r.stacks) for (let at = q.touch; at <= q.letGo; at++) if (!push || r.slices[at]?.action !== "push the pot" || r.slices[at]!.since !== push.since) off++;
  return off;
};
const say = (tier: string, night: Night, r: Read): void => {
  const first = runs(r).slice(0, 5).map((x) => `${x.action} +${x.from}..+${x.to}`).join(", ");
  const touch = Math.min(...r.stacks.map((q) => q.touch)), letGo = Math.max(...r.stacks.map((q) => q.letGo));
  console.log(`POTKEYS ${tier} ${night}: pot ${r.pot}, keys lost ${r.keysLost}; ${r.stacks.length} stacks with steps, touch +${touch}, last let go +${letGo}; stack ticks off the push ${offThePush(r)}; ` +
    `push variant ${pushOf(r)?.variant} since +${pushOf(r)?.since} until +${pushOf(r)?.until} busy +${pushOf(r)?.busy}; his actions: ${first}; ring ${r.ring ? `${r.ring.kind} +${r.ring.first} under ${r.ring.under}` : "no stamp"}; ` +
    `events ${r.events.join(", ")}; lines ${r.lines.join(", ")}`);
};

describe.each(["rough", "film"] as const)("%s: Sal's pot push and his take of the keys ordered on one tick (B10021)", (tier) => {
  let keys: Read, plain: Read;
  it("the two games are played and read", async () => {
    keys = await play(tier, "keys");
    plain = await play(tier, "plain");
    say(tier, "keys", keys);
    say(tier, "plain", plain);
    // The case stands: the pot pushed and the keys lost on one tick; in the control no keys are lost with the pot.
    expect(keys.pot, "keys: the pot is pushed").toBeGreaterThan(0);
    expect(keys.keysLost, "keys: the keys are lost on the tick the pot is pushed").toBe(keys.pot);
    expect(plain.pot, "plain: the pot is pushed").toBeGreaterThan(0);
    expect(plain.keysLost === plain.pot, "plain: no keys are lost with that pot").toBe(false);
    for (const r of [keys, plain]) {
      expect(r.stacks.length, "the pot's stacks have the table's hand steps").toBeGreaterThan(0);
      for (const q of r.stacks) expect(q.letGo, `${q.id}: a let go after its touch`).toBeGreaterThan(q.touch);
    }
  }, 900000);

  it("keys: on every tick a stack of the pot is in his hands, touch to let go, his action is the push", () => {
    expect(offThePush(keys), "stack ticks, touch to let go, with his action another than the push").toBe(0);
  });

  it("keys: he takes the keys after the last let go, once, and the ring is stamped under that action", () => {
    const took = runs(keys).filter((x) => x.action === "take the keys");
    expect(took.length, "runs of \"take the keys\"").toBe(1);
    expect(took[0]!.from, "it begins after the last let go").toBeGreaterThan(Math.max(...keys.stacks.map((q) => q.letGo)));
    expect(keys.ring, "the ring is stamped").not.toBeNull();
    expect(keys.ring!.kind).toBe("keys");
    expect(keys.ring!.under, "his action on the ring's first tick").toBe("take the keys");
    expect(keys.ring!.first, "the ring goes after the last let go").toBeGreaterThan(Math.max(...keys.stacks.map((q) => q.letGo)));
  });

  it("keys: what the game waits for and every event and line stay on their ticks; no hand waits for ever", () => {
    // The squeezed push's wait for the game, as before (MEASURED on a545ef52b4: +44).
    expect(pushOf(keys)?.since, "the push begins with the pot").toBe(0);
    expect(pushOf(keys)?.busy, "the push's busyUntil").toBe(44);
    // MEASURED on a545ef52b4 before the change, both tiers.
    expect(keys.pot).toBe(8404);
    expect(keys.events).toEqual(["+0 pot_pushed", "+0 keys_lost", "+120 hand_ended", "+499 night_ended"]);
    expect(keys.lines).toEqual(["+45 Vince B3.07", "+179 Sal B12.15"]);
    const order = runs(keys);
    const gather = order.find((x) => x.action === "gather the cards");
    expect(gather?.from, "\"gather the cards\" begins on the hand's end").toBe(120);
    // His hands are home before the gather: the keys' take is over and he rests.
    const took = order.find((x) => x.action === "take the keys")!;
    expect(took.to, "\"take the keys\" is over before the gather").toBeLessThan(120);
    expect(order.filter((x) => x.action === "push the pot").length, "one push").toBe(1);
    expect(keys.slices[keys.slices.length - 1]!.queue, "nothing left waiting in his queue").toEqual([]);
  });

  it("plain (the control): the push with no keys is whole and as it was", () => {
    expect(offThePush(plain), "stack ticks off the push").toBe(0);
    // MEASURED on a545ef52b4 before the change: the push's own 136 ticks, the game waiting for all of them.
    const push = pushOf(plain)!;
    expect(push.until - push.since, "the push's own length").toBe(136);
    expect(push.busy === null ? null : push.busy - push.since, "the push's busyUntil").toBe(136);
    expect(runs(plain).some((x) => x.action === "take the keys"), "no take of the keys").toBe(false);
    expect(plain.events.slice(0, 2)).toEqual(["+0 pot_pushed", "+138 hand_ended"]);
  });
});
