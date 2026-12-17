// DONNIE'S AND VINCE'S MATCH OF THE KEYS, AS THE GAME PLAYS IT (the lead's B9983, Dec 17, 2026: "cross-check
// Donnie/Vince new 4-stack actual match vs 5-stack at fresh keys offer, plus roll case if needed ... Measure
// matching gesture contact and wrist movement under real match, not generic call, both tiers").
//
// Two games of tests/engine.keys-endings.test.ts (seed 7, the player with one stack and no roll), the two bodies
// drawn (`seatMen`), the table's own stamps and steps read, nothing written to the world:
//   - "four": the three men ante, the player buys the last lighter with his only stack before his own ante, the
//     keys are offered and staked: each man matches with FOUR stacks beside his ante (the lead's 9046a48543);
//   - "five": the player antes and loses the first hand, the second begins with the keys offered and staked: each
//     man matches with FIVE stacks.
// Read on every tick from a man's "keys_matched" to after his action's end: his state, each stack of the match
// by id (whether his hand has it, its touch and let go, the part the table draws, its step in a tick, the nearest
// finger tip skin of either hand, his skin's points in it), both wrists' steps. The bars are the ones of the
// men's other pushes (tests/men.reach, tests/men.mixedsix-own): a finger tip within 30 mm of a stack on its touch
// and while he holds it, no step of a piece or of his wrist's body step over 60 mm; no skin in a stack he holds is
// a row of its own.
// MEASURED in Node; a real headset: UNKNOWN. Ticks are counted; nothing waits on wall time.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import type { World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { REACH } from "../src/scenes/men/reach";
import { kindOf } from "../src/scenes/table/kinds";
import { moneyOf } from "../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";

type Man = "Donnie" | "Vince";
type Case = "four" | "five";
const MEN: readonly Man[] = ["Donnie", "Vince"];
const K = 4;
const mm = (v: number): string => (v * 1000).toFixed(1);

// The first hand's cards as tests/engine.keys-endings.test.ts stacks them (Donnie wins it).
const RANKS: Record<string, Card["rank"]> = { "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, T: 10, J: 11, Q: 12, K: 13, A: 14 };
const cards = (text: string): Card[] => text.trim().split(/\s+/).map((c) => ({ rank: RANKS[c[0]!]!, suit: c[1]!.toLowerCase() as Card["suit"] }));
const HANDS = { Donnie: cards("AS KS QS JS TS"), You: cards("2C 4D 6H 8S 9C"), Vince: cards("3C 5D 7H 9S TC"), Sal: cards("2D 4H 6S 8C TD") };
const DECK = ((): Card[] => {
  const first: Card[] = [];
  for (let i = 0; i < 5; i++) for (const seat of ["Donnie", "You", "Vince", "Sal"] as const) first.push(HANDS[seat][i]!);
  const used = new Set(first.map((c) => `${c.rank}${c.suit}`));
  return [...first, ...freshDeck().filter((c) => !used.has(`${c.rank}${c.suit}`))];
})();

/** The skin's points of a man's two hands, in the room, as drawn: the finger tips' (`tips`) and all of them (`all`). */
const skinOf = (root: THREE.Object3D) => {
  const pads: { mesh: THREE.SkinnedMesh; i: number; tip: boolean; side: string }[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const indices = mesh.geometry.getAttribute("skinIndex");
    const weights = mesh.geometry.getAttribute("skinWeight");
    for (let i = 0; i < indices.count; i++) {
      let best = 0;
      for (let j = 1; j < 4; j++) if (weights.getComponent(i, j) > weights.getComponent(i, best)) best = j;
      const bone = mesh.skeleton.bones[indices.getComponent(i, best)]!;
      const m = /^(?:(?:thumb|index|middle|ring|little|pinky)_([123])|hand)_([RL])$/.exec(bone.name);
      if (m) pads.push({ mesh, i, tip: m[1] === "3", side: m[2]! });
    }
  });
  const skeletons = new Set(pads.map((p) => p.mesh.skeleton));
  return () => {
    for (const skeleton of skeletons) skeleton.update();
    const all = pads.map(({ mesh, i }) => mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
    return { all, tips: all.map((v, n) => ({ v, side: pads[n]!.side })).filter((_, n) => pads[n]!.tip) };
  };
};
const [width, height, depth] = kindOf("stack").size;
/** How many of the skin's points are inside a stack's box as drawn, and how deep the deepest, metres. */
const inside = (points: readonly THREE.Vector3[], center: THREE.Vector3, turn: THREE.Quaternion): { count: number; deep: number } => {
  const back = turn.clone().invert();
  let count = 0, deep = 0;
  for (const v of points) {
    const l = v.clone().sub(center).applyQuaternion(back);
    const pen = Math.min(width / 2 - Math.abs(l.x), height / 2 - Math.abs(l.y), depth / 2 - Math.abs(l.z));
    if (pen <= 1e-9) continue;
    count++;
    deep = Math.max(deep, pen);
  }
  return { count, deep };
};

interface Tick { t: number; part: string; hidden: boolean; step: number; tip: number; side: string; skin: number; deep: number }
interface Piece { id: string; kind: string; mvKind: string; nth: number; of: number; fromHand: boolean; alone: boolean; since: number; changed: number; touch: number; letGo: number; from: string; way: Tick[] }
interface Match {
  man: Man; at: number; stacks: number; state: [string, number, number, number]; lying: number; rolls: number; rollsAfter: number;
  pieces: Piece[]; wrist: Record<"R" | "L", { most: number; mostAt: number; between: number; way: number }>;
}

/** One game played to its matches of the keys; each of the two men's read from his "keys_matched" for `SPAN` ticks. */
const SPAN = 160;
const read = async (tier: "rough" | "film", which: Case): Promise<Match[]> => {
  const seated = await seatMen(tier);
  try {
    await readTheList();
    const cfg = structuredClone(config);
    cfg.game.startMoney = 10;
    cfg.game.startRolls = 0;
    cfg.game.startStacks = 1;
    const set = makeSystems({ config: cfg, playerByHands: false, stackedDeck: () => DECK });
    const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: which === "five" });
    const w = engine.world as World;
    const out: Match[] = [];
    const open = new Map<Man, { m: Match; was: Record<"R" | "L", THREE.Vector3 | null>; last: Map<string, THREE.Vector3> }>();
    const skins = new Map(MEN.map((man) => [man, skinOf(seated.men[man].root)]));
    const before = new Map<Man, { lying: number; rolls: number }>();
    let bought = false, end = Infinity;
    for (let i = 0; i < 40000 && !w.game.over && w.tick < end; i++) {
      // What lies before him on the tick before the game's step (the match is paid inside the step).
      for (const man of MEN) {
        const money = moneyOf(w.things, man);
        before.set(man, { lying: money.filter((o) => o.kind === "stack").length, rolls: money.filter((o) => o.kind === "roll").length });
      }
      engine.step(1);
      const t = w.tick;
      if (which === "four" && !bought && w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
        bought = true;
        engine.setSource(scriptedSource([{ tick: t + 1, presses: ["shop.buy:lighter"] }], cfg));
      }
      for (const e of w.game.happenings as unknown as { kind: string; man?: string; stacks?: number }[]) {
        if (e.kind === "keys_offered") {
          w.hands.autoplay = false;
          engine.setSource(scriptedSource([{ tick: t + 10, moves: [{ do: "stake_keys" }] }], cfg));
        }
        if (e.kind === "keys_staked") w.hands.autoplay = true;
        if (e.kind === "keys_matched" && (e.man === "Donnie" || e.man === "Vince")) {
          const s = w.men[e.man];
          const b = before.get(e.man)!;
          const m: Match = {
            man: e.man, at: t, stacks: Number(e.stacks), state: [String(s.action), Number(s.variant), Number(s.actionSince), Number(s.busyUntil)], lying: b.lying, rolls: b.rolls,
            rollsAfter: moneyOf(w.things, e.man).filter((o) => o.kind === "roll").length, pieces: [],
            wrist: { R: { most: 0, mostAt: -1, between: 0, way: 0 }, L: { most: 0, mostAt: -1, between: 0, way: 0 } },
          };
          out.push(m);
          open.set(e.man, { m, was: { R: null, L: null }, last: new Map() });
          end = t + SPAN + 2;
        }
      }
      for (const [man, o] of open) {
        const { m } = o;
        if (t > m.at + SPAN) continue;
        const s = w.men[man];
        // (his puppet takes the match up on its own step: his state is read on the first tick it is "match the keys")
        if (m.state[0] !== "match the keys" && s.action === "match the keys") m.state = [String(s.action), Number(s.variant), Number(s.actionSince), Number(s.busyUntil)];
        const body = seated.men[man];
        body.drawAt(w, t);
        body.root.updateMatrixWorld(true);
        for (const side of ["R", "L"] as const) {
          const at = body.root.getObjectByName("hand_" + side)!.getWorldPosition(new THREE.Vector3());
          const was = o.was[side];
          if (was) {
            const step = at.distanceTo(was);
            m.wrist[side].way += step;
            if ((t - m.state[2]) % K) m.wrist[side].between = Math.max(m.wrist[side].between, step);
            else if (step > m.wrist[side].most) { m.wrist[side].most = step; m.wrist[side].mostAt = t; }
          }
          o.was[side] = at;
        }
        const points = skins.get(man)!();
        // The stacks of this match, and what a break of a roll of his for it brings (its roll, its change).
        const mine = w.things.list.filter((x) => x && x.data.mvSeat === man && x.data.mvFirst === m.at && (x.kind === "stack" || x.kind === "roll"));
        for (const x of mine) {
          const had = m.pieces.find((q) => q.id === x.id);
          const on = stepsOnMove(w.things.list, x);
          const p: Piece = had ?? {
              id: x.id, kind: x.kind, mvKind: String(x.data.mvKind), nth: Number(x.data.mvNth), of: Number(x.data.mvOf), fromHand: x.data.mvFromHand === true,
              alone: true, since: -1, changed: 0, touch: -1, letGo: -1,
              from: [x.data.mvFx, x.data.mvFy, x.data.mvFz].map((n) => mm(Number(n))).join(", "), way: [],
            };
          if (!had) m.pieces.push(p);
          // (the table writes his action on the stamp on his puppet's step: his hand's steps are read on every tick to its let go)
          if (on && on.alone !== true && (p.alone || t <= p.letGo)) {
            if (p.alone) p.since = t;
            else if (on.steps.touch !== p.touch || on.steps.letGo !== p.letGo) p.changed++;
            p.alone = false;
            p.touch = on.steps.touch;
            p.letGo = on.steps.letGo;
          }
          const d = drawnOnMove(w, x, t);
          const at = new THREE.Vector3(...(d?.p ?? x.p));
          const turn = new THREE.Quaternion(...(d?.q ?? x.q));
          const prev = o.last.get(x.id);
          o.last.set(x.id, at);
          let tip = Infinity, side = "";
          for (const q of points.tips) {
            const far = q.v.distanceTo(at);
            if (far < tip) { tip = far; side = q.side; }
          }
          const pen = x.kind === "stack" && !(d?.hidden) ? inside(points.all, at, turn) : { count: 0, deep: 0 };
          p.way.push({ t, part: d ? d.part : x.where, hidden: d?.hidden === true, step: prev ? at.distanceTo(prev) : 0, tip, side, skin: pen.count, deep: pen.deep });
        }
      }
    }
    return out;
  } finally { seated.leave(); }
};
const readings = new Map<string, Promise<Match[]>>();
const readingOf = (tier: "rough" | "film", which: Case) => {
  const key = tier + " " + which;
  if (!readings.has(key)) readings.set(key, read(tier, which));
  return readings.get(key)!;
};

describe("Donnie's and Vince's match of the keys as the game plays it (B9983)", () => {
  for (const tier of ["rough", "film"] as const) for (const which of ["four", "five"] as const) {
    it(`a match of ${which} stacks, seed 7 (${tier}): his hand at each stack before it moves and while he holds it`, async () => {
      const matches = await readingOf(tier, which);
      expect(matches.map((m) => m.man), "the two men's matches").toEqual(MEN);
      for (const m of matches) {
        const name = `${m.man}'s match of ${m.stacks}`;
        const rel = (t: number): string => (t < 0 ? "-" : "+" + (t - m.at));
        console.log(`MEN KEYS MATCH ${which} ${tier} ${m.man}: keys_matched on ${m.at}, ${m.stacks} stacks; before it ${m.lying} stacks and ${m.rolls} rolls of his lay, after it ${m.rollsAfter} rolls; his state ${JSON.stringify(m.state.slice(0, 2))}, since ${rel(m.state[2])}, busy until ${rel(m.state[3])}; ` +
          (["R", "L"] as const).map((s) => `wrist ${s}: way ${mm(m.wrist[s].way)} mm, longest step of his body ${mm(m.wrist[s].most)} mm (${rel(m.wrist[s].mostAt)}), between steps ${(m.wrist[s].between * 1000).toFixed(3)} mm`).join("; "));
        expect(m.stacks, name + ": the game's count").toBe(which === "four" ? config.game.keysMatchStacks - config.game.anteStacks : config.game.keysMatchStacks);
        const paid = m.pieces.filter((p) => p.kind === "stack" && p.mvKind === "call");
        expect.soft(paid.length, name + ": stacks stamped as his match").toBe(m.stacks);
        for (const p of [...m.pieces].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))) {
          const held = p.way.filter((x) => !p.alone && x.t >= p.touch && x.t <= p.letGo);
          const pre = p.way.filter((x) => p.alone || x.t < p.touch);
          const after = p.way.filter((x) => !p.alone && x.t > p.letGo && x.part !== "landed");
          const moved = pre.filter((x) => x.step > 1e-6);
          const most = (list: Tick[], f: (x: Tick) => number): number => list.reduce((n, x) => Math.max(n, f(x)), 0);
          const farStep = after.reduce((n, x) => (x.step > n.step ? x : n), { step: 0, t: -1 } as { step: number; t: number });
          const landed = p.way.find((x) => x.part === "landed");
          const atTouch = p.way.find((x) => x.t === p.touch);
          console.log(`MEN KEYS MATCH ${which} ${tier} ${m.man} ${p.id} (${p.mvKind} ${p.nth} of ${p.of}${p.fromHand ? ", not out yet" : ""}, from ${p.from}): ` +
            (p.alone ? `NOT HIS HAND'S: it goes alone; moved on ${moved.length} ticks (${moved.length ? rel(moved[0]!.t) + " to " + rel(moved[moved.length - 1]!.t) : "-"}), nearest finger tip skin on those ${mm(Math.min(...moved.map((x) => x.tip)))} to ${mm(most(moved, (x) => x.tip))} mm, longest step ${mm(most(moved, (x) => x.step))} mm`
              : `his hand's from ${rel(p.since)} (steps changed after on ${p.changed} ticks), touch ${rel(p.touch)}, let go ${rel(p.letGo)}; at the touch the nearest finger tip skin ${atTouch ? mm(atTouch.tip) + " mm (" + atTouch.side + ")" : "-"}; moved before the touch on ${moved.length} ticks; in his hand ${held.length} ticks (${[...new Set(held.map((x) => x.part))].join("/")}), tip most ${mm(most(held, (x) => x.tip))} mm, longest step ${mm(most(held, (x) => x.step))} mm, skin in it ${held.reduce((n, x) => n + x.skin, 0)} points${held.some((x) => x.skin) ? " (" + mm(most(held, (x) => x.deep)) + " mm)" : ""}; ` +
                `its way ${after.length} ticks (${[...new Set(after.map((x) => x.part))].join("/")}), ticks missing ${after.filter((x, i) => x.t !== p.letGo + 1 + i).length}, longest step ${mm(farStep.step)} mm on ${rel(farStep.t)}, skin in it on its way: ${after.filter((x) => x.skin).map((x) => `${rel(x.t)}: ${x.skin} points, ${mm(x.deep)} mm`).join("; ") || "none"}`) +
            `; landed ${landed ? rel(landed.t) : "not inside the reading"}`);
          if (p.kind !== "stack") continue;
          expect.soft(p.alone, `${name}, ${p.id}: his hand's, not alone`).toBe(false);
          if (p.alone) continue;
          expect.soft(moved.length, `${name}, ${p.id}: ticks it moved on before his touch`).toBe(0);
          expect.soft(atTouch?.tip ?? Infinity, `${name}, ${p.id}: a finger tip at it on his touch`).toBeLessThanOrEqual(0.030);
          expect.soft(held.length, `${name}, ${p.id}: in his hand on every tick from its touch to its let go`).toBe(p.letGo - p.touch + 1);
          expect.soft([...new Set(held.map((x) => x.part))], `${name}, ${p.id}: drawn riding his hand`).toEqual(["rides"]);
          expect.soft(most(held, (x) => x.tip), `${name}, ${p.id}: a finger tip at it on every tick in his hand`).toBeLessThanOrEqual(0.030);
          expect.soft(most(held, (x) => x.step), `${name}, ${p.id}: its step in a tick in his hand`).toBeLessThanOrEqual(0.060 + 1e-9);
          expect.soft(after.filter((x, i) => x.t !== p.letGo + 1 + i).length, `${name}, ${p.id}: no tick missing on its way`).toBe(0);
          expect.soft(farStep.step, `${name}, ${p.id}: its step in a tick on its way`).toBeLessThanOrEqual(0.060 + 1e-9);
        }
        for (const s of ["R", "L"] as const) {
          expect.soft(m.wrist[s].most, `${name}: wrist ${s}'s step of his body`).toBeLessThanOrEqual(REACH.stepMostM + 1e-9);
          expect.soft(m.wrist[s].between, `${name}: wrist ${s} stands between the steps of his body`).toBeLessThan(1e-6);
        }
      }
    }, 900000);
    // A ROW OF ITS OWN, RED AS MEASURED (rough and film, four and five alike): the skin of his pushing hand is drawn
    // inside a stack he holds (Donnie the highest of his first pile, Vince two of his second). Point-ticks over
    // the ticks of his hold, and the deepest.
    it(`a match of ${which} stacks, seed 7 (${tier}): no skin of his hand inside a stack he holds`, async () => {
      const matches = await readingOf(tier, which);
      for (const m of matches) for (const p of m.pieces.filter((q) => q.kind === "stack" && !q.alone)) {
        const held = p.way.filter((x) => x.t >= p.touch && x.t <= p.letGo);
        expect.soft(held.reduce((n, x) => n + x.skin, 0), `${m.man}'s match of ${m.stacks}, ${p.id}: points of his skin in it over ${held.length} ticks, deepest ${mm(held.reduce((n, x) => Math.max(n, x.deep), 0))} mm`).toBe(0);
      }
    }, 900000);
  }
});
