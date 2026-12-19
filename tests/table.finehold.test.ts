// B12161 (d). SAL'S FAN THROUGH A REAL FINE, AS DRAWN: THE PORT IS WHERE HIS LEFT HAND HOLDS IT.
//
// In a take ("take the money") his drawer lays his left wrist back where the pose had it before his face, his
// body and his shoulders were laid (src/scenes/sal/built/finerig.ts, `arm`), and a take begun on an action cut
// short comes there over its first steps (`fineSeamOf`). The table's port of his hold (src/scenes/table/
// fanhold.ts) carried the hand by his trunk and lifted it over the rail through all of it. MEASURED before the
// mend (T21, Dec 18, 2026; nights 1987, 26, 7; his built rough files): the port 45.6, 47.3 and 42.7 mm at most from
// sal_hold_L as drawn with five cards in that hand, each card as far from where the port aimed it.
//
// The fine is real and started as tests/table.fine.test.ts starts one: the night plays itself to its first
// betting round, a fist on him, then a slap. Nothing is stamped on his state. The bar is tests/table.fancarry.
// test.ts's own (28 mm).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import type { Ctx, FrameInfo, InputSource, Stage, World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { FINE, FINE_PIVOTS, TAKE_ACTION, fineOn, fineRoom, fineStepAt } from "../src/scenes/sal/built/fine";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { fineSeamOf } from "../src/scenes/sal/built/finerig";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { spotOf } from "../src/scenes/table/cards";
import { fanAimIn, salHoldNodeAt } from "../src/scenes/table/fanhold";
import { secondsToTicks } from "../src/shop";
import { readTheList } from "../src/sound/testing/listread";

/** tests/table.fancarry.test.ts, its bar: a card as drawn from the port's place of it, and his hold from its node. */
const BAR_M = 0.028;
// Night 9: the worst of nights 1 to 12 before the mend (48.0 mm, the take cutting "turn to the player").
const NIGHTS = [1987, 26, 7, 9] as const;
/**
 * The takes read. `wait`: ticks the night runs on past the quiet moment before the slap, so the take is begun on
 * whatever he is doing then; `cut` and `into` are that action and how far into it he was, asserted off his own
 * state before any bar; `eased`: the take's seam is on (an action cut short, `fineSeamOf`). MEASURED before the
 * mend (T21, Dec 18, 2026): night 1987 at 90, 140 and 260 ticks, 14.5 to 47.6 mm.
 */
const CASES: readonly { seed: number; wait: number; cut?: string; into?: number; eased: boolean }[] = [
  ...NIGHTS.map((seed) => ({ seed, wait: 0, eased: true })),
  { seed: 1987, wait: 90, cut: "turn to the player", into: 40, eased: true },
  { seed: 1987, wait: 140, cut: "turn to the player", into: 88, eased: true },
  // The take begun on the tick his "call" ran out: no seam, the hand planted from its first steps.
  { seed: 1987, wait: 260, cut: "call", into: 52, eased: false },
];
/** Ticks read before the take and after it: his hand as it is carried outside the take, at the same bar. */
const AROUND = 24;
const AFTER_SLAP = 900;
/** Test 2, the one made-up input: the loose stacks the player sits down with (config.game.startStacks is 15). */
const PURSE = 30;
/** Test 2: one press of the shop every so many ticks, and the night's length (the reserve take ends at 18908). */
const PURSE_EVERY = 500;
const PURSE_UNTIL = 19000;
const FAN = 5;
const PER_STEP = config.clock.tickHz / config.clock.puppetStepHz;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number): string => (m * 1000).toFixed(1);

/** One real fine on the night: to its first betting round with Sal idle and the cards at rest, a fist, a slap. */
const open = (seed: number, wait = 0): { world: World; step: () => void; slapped: number } => {
  const set = makeSystems();
  const engine = createEngine({ seed, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
  const w = engine.world;
  const quiet = (): boolean => w.men.Sal.action === "idle" && w.things.waitingDeal === null && !w.things.list.some((t) => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);
  for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) engine.step(1);
  for (let i = 0; i < 3000 && !quiet(); i++) engine.step(1);
  const shop = set.shop.engine();
  shop.handOnMan({ kind: "fist", man: "Sal" });
  engine.step(secondsToTicks(config.talk.betweenCausesSeconds) + 2);
  for (let i = 0; i < 3000 && !quiet(); i++) engine.step(1);
  expect(w.game.view?.stage, `night ${seed}: the first betting round at the quiet moment`).toBe("before_draw");
  if (wait > 0) engine.step(wait);
  expect(w.game.over, `night ${seed}, ${wait} ticks on: the night still on at the slap`).toBeFalsy();
  shop.handOnMan({ kind: "slap", man: "Sal" });
  return { world: w, step: () => engine.step(1), slapped: w.tick };
};

interface Read {
  ticks: number;
  hold: number;
  holdAt: number;
  cards: number;
  card: number;
  cardAt: number;
  noPort: number;
}
const fresh = (): Read => ({ ticks: 0, hold: 0, holdAt: -1, cards: 0, card: 0, cardAt: -1, noPort: 0 });

describe("Sal's fan through a real fine, as drawn: the port is where his left hand holds it", () => {
  it(`1. nights ${NIGHTS.join(", ")} and night 1987 with the slap ${CASES.filter((c) => c.wait > 0).map((c) => c.wait).join(", ")} ticks later, a fist and then a slap on him in the first betting round: on every tick of his take, with five cards in his left hand, the port's node is within 28 mm of sal_hold_L as drawn and every card as drawn within 28 mm of the port's place of it; the same on the ${AROUND} ticks before and after`, async () => {
    await readTheList();
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const sal = (await builtSal({
      standIn: (): never => {
        throw new Error("a stand-in was asked for: the built files did not load");
      },
      load: () => joinSalFromDisk("rough"),
    })(SAL, stage, ctx)) as unknown as { draw: (world: World, f: FrameInfo) => void };
    expect(builtSalState().drawn, "Sal is built").toBe("built");
    await tableSystem.build!(stage, ctx);
    let mesh: THREE.InstancedMesh | null = null;
    root.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
    });
    expect(mesh, "the table's one mesh of cards").toBeTruthy();
    const at = new THREE.Vector3();
    for (const c of CASES) {
      const seed = c.seed;
      // The take, from the engine alone: the action his state names after the slap.
      let take: { since: number; until: number } | null = null;
      let takes = 0;
      let cut: { action: string; into: number } | null = null;
      {
        const n = open(seed, c.wait);
        while (n.world.tick < n.slapped + AFTER_SLAP && !n.world.game.over) {
          n.step();
          const s = n.world.men.Sal;
          if (s.action !== TAKE_ACTION || !fineOn(s, n.world.tick, PER_STEP)) continue;
          if (!take || take.since !== s.actionSince) {
            takes += 1;
            const b = (s as { before?: { action: string; since: number } | null }).before;
            cut = b ? { action: b.action, into: s.actionSince - b.since } : null;
          }
          take = { since: s.actionSince, until: s.actionUntil };
        }
      }
      expect(takes, `night ${seed}: one take of the fine after the slap`).toBe(1);
      const t = take!;
      // The circumstance asked for, before any bar: what the take was begun on, off his own state.
      const was = cut as { action: string; into: number } | null;
      console.log(`FINEHOLD night ${seed}, the slap ${c.wait} ticks past quiet: the take ${t.since} to ${t.until} begun on ${was ? `"${was.action}", ${was.into} ticks in` : "nothing"}`);
      if (c.cut !== undefined) {
        expect(was?.action, `night ${seed}, ${c.wait} ticks on: the action his take was begun on`).toBe(c.cut);
        expect(was?.into, `night ${seed}, ${c.wait} ticks on: ticks into that action`).toBe(c.into);
      }
      const before = fresh();
      const during = fresh();
      const after = fresh();
      let seam = 0;
      let planted = 0;
      const n = open(seed, c.wait);
      const world = n.world;
      while (world.tick < t.until + AROUND - 1 && !world.game.over) {
        n.step();
        const tick = world.tick;
        if (tick < t.since - AROUND) continue;
        const s = world.men.Sal;
        const on = s.action === TAKE_ACTION ? fineOn(s, tick, PER_STEP) : null;
        expect(!!on, `night ${seed}, tick ${tick}: his state names the take on its own ticks and on no other read`).toBe(tick >= t.since && tick < t.until);
        const r = tick < t.since ? before : on ? during : after;
        r.ticks += 1;
        if (on) {
          if (fineSeamOf(s, on.j, on.ticks, PER_STEP) !== undefined) seam += 1;
          else if (on.j > 1) planted += 1;
        }
        const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
        sal.draw(world, f);
        tableSystem.draw!(world, f);
        root.updateMatrixWorld(true);
        root.getObjectByName("sal_hold_L")!.getWorldPosition(at);
        const his = world.things.list.filter((c) => c.kind === "card" && c.data.seat === "Sal" && spotOf(c) === "fan");
        expect(his.length, `night ${seed}, tick ${tick}: the cards in his left hand`).toBe(FAN);
        const port = salHoldNodeAt(s, tick, world);
        if (!port) {
          r.noPort += 1;
          continue;
        }
        const off = far(port.p, [at.x, at.y, at.z]);
        if (off > r.hold) [r.hold, r.holdAt] = [off, tick];
        const aim = fanAimIn(world, tick);
        const rows = mesh!.userData.rows as string[];
        const place = mesh!.userData.place as (row: number) => number[];
        for (const c of his) {
          const i = rows.indexOf(c.id);
          const p = aim(c);
          if (i < 0 || !p) continue;
          const e = place(i);
          const d = far(p, [e[12]!, e[13]!, e[14]!]);
          r.cards += 1;
          if (d > r.card) [r.card, r.cardAt] = [d, tick];
        }
      }
      console.log(`FINEHOLD night ${seed}, take ${t.since} to ${t.until}: ${seam} ticks of a seam, ${planted} planted; before ${before.ticks} ticks, hold ${mm(before.hold)} mm, ${before.cards} card-ticks ${mm(before.card)} mm; during ${during.ticks} ticks, hold ${mm(during.hold)} mm (tick ${during.holdAt}), ${during.cards} card-ticks ${mm(during.card)} mm (tick ${during.cardAt}); after ${after.ticks} ticks, hold ${mm(after.hold)} mm, ${after.cards} card-ticks ${mm(after.card)} mm`);
      // The circumstances: the whole take was read, it was begun on an action cut short and then stood planted.
      expect(during.ticks, `night ${seed}: every tick of the take read`).toBe(t.until - t.since);
      expect(before.ticks, `night ${seed}: the ticks before the take`).toBe(AROUND);
      expect(after.ticks, `night ${seed}: the ticks after the take`).toBe(AROUND);
      if (c.eased) expect(seam, `night ${seed}: ticks of the take's seam (it was begun on an action cut short)`).toBeGreaterThan(0);
      else expect(seam, `night ${seed}, ${c.wait} ticks on: ticks of a seam (the take was begun as the action before it ran out)`).toBe(0);
      expect(planted, `night ${seed}: ticks of the take with his hand planted`).toBeGreaterThan(0);
      for (const [name, r] of [["before", before], ["during", during], ["after", after]] as const) {
        expect(r.noPort, `night ${seed}, ${name}: ticks the port lays no hold of his`).toBe(0);
        expect(r.cards, `night ${seed}, ${name}: every card of his fan read on every tick`).toBe(r.ticks * FAN);
        expect(r.hold, `night ${seed}, ${name}: the port's node from sal_hold_L as drawn, tick ${r.holdAt}`).toBeLessThanOrEqual(BAR_M);
        expect(r.card, `night ${seed}, ${name}: a card as drawn from the port's place of it, tick ${r.cardAt}`).toBeLessThanOrEqual(BAR_M);
      }
    }
  }, 300_000);

  // The reserve piles on the rail, through the regular engine. One thing is made up and nothing else: the purse
  // the player sits down with (config.game.startStacks). The engine lays the stacks out itself (the reserve piles
  // from RESERVE.openAt a pile), the presses are the shop's own (`shop.buy:<id>`), and its own rule aims each take
  // (owed.ts, `topFor`: the home piles first). No card is in his hand on this night's takes, so this reads his hold
  // alone, and the table is not drawn (it has no shape for the shop's own things on this stage).
  it(`2. a made-up purse of ${PURSE} loose stacks and nothing else made up, night 1987 with the hands scripted and every thing of the shop bought in turn: on every tick of every take, the one off a reserve pile over the rail and those begun on an action cut short among them, the port's node is within 28 mm of sal_hold_L as drawn`, async () => {
    await readTheList();
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const sal = (await builtSal({
      standIn: (): never => {
        throw new Error("a stand-in was asked for: the built files did not load");
      },
      load: () => joinSalFromDisk("rough"),
    })(SAL, stage, ctx)) as unknown as { draw: (world: World, f: FrameInfo) => void };
    expect(builtSalState().drawn, "Sal is built").toBe("built");
    const rich = { ...config, game: { ...config.game, startStacks: PURSE, startMoney: (config.game.startRolls * (config.game.rollValue / config.game.stackValue) + PURSE) * config.game.stackValue } };
    const items = config.shop.items.map((i) => i.id);
    const night = startNight({ preset: "night.later", seed: 1987, config: rich });
    const hands = scriptedHands(rich, tablePort, night.engine.ctx.random);
    const first = night.engine.world.tick + 150;
    const source: InputSource & { gripBlend: number } = {
      name: "scripted",
      gripBlend: 1,
      at(tick, w) {
        const input = hands.at(tick, w);
        const i = (tick - first) / PURSE_EVERY;
        if (Number.isInteger(i) && i >= 0 && i < items.length) input.presses.push(`shop.buy:${items[i]!}`);
        return input;
      },
    };
    night.setSource(source);
    const world = night.engine.world as World;
    const fr = frameOf("Sal", config);
    const seat = { at: [fr.seat[0], fr.seat[1], fr.seat[2]] as [number, number, number], forward: [fr.f[0], 0, fr.f[2]] as [number, number, number] };
    const pilesOf = (): number[] => [0, 1, 2, 3].map((p) => world.things.list.filter((t) => t && t.kind === "stack" && t.owner === "You" && t.data.spot === "pile" && t.data.pile === p).length);
    interface Take {
      since: number;
      until: number;
      rail: number | undefined;
      piles: number[];
      cut: string;
      eased: boolean;
      fan: number;
      ticks: number;
      hold: number;
      holdAt: number;
      noPort: number;
    }
    const takes: Take[] = [];
    const at = new THREE.Vector3();
    while (world.tick < PURSE_UNTIL && !world.game.over) {
      night.engine.step(1);
      const tick = world.tick;
      const s = world.men.Sal;
      const on = s.action === TAKE_ACTION ? fineOn(s, tick, PER_STEP) : null;
      if (!on) continue;
      let take = takes.find((x) => x.since === s.actionSince);
      if (!take) {
        const b = (s as { before?: { action: string; since: number } | null }).before;
        take = {
          since: s.actionSince,
          until: s.actionUntil,
          rail: fineStepAt(1, FINE.ticks, PER_STEP, on.ask, fineRoom(FINE_PIVOTS.holdRest, seat.at, seat.forward), seat).rail,
          piles: pilesOf(),
          cut: b ? `"${b.action}", ${s.actionSince - b.since} ticks in` : "nothing",
          eased: fineSeamOf(s, 1, FINE.ticks, PER_STEP) !== undefined,
          fan: world.things.list.filter((c) => c.kind === "card" && c.data.seat === "Sal" && spotOf(c) === "fan").length,
          ticks: 0,
          hold: 0,
          holdAt: -1,
          noPort: 0,
        };
        takes.push(take);
      }
      take.ticks += 1;
      sal.draw(world, { tick, shutter: 0, next: null, frame: 0, seed: 1987, tier: "rough", diagnostic: "none", captions: false });
      root.updateMatrixWorld(true);
      root.getObjectByName("sal_hold_L")!.getWorldPosition(at);
      const port = salHoldNodeAt(s, tick, world);
      if (!port) {
        take.noPort += 1;
        continue;
      }
      const off = far(port.p, [at.x, at.y, at.z]);
      if (off > take.hold) [take.hold, take.holdAt] = [off, tick];
    }
    for (const t of takes) console.log(`FINEHOLD purse ${PURSE}, take ${t.since} to ${t.until}: begun on ${t.cut}, seam ${t.eased}, rail ${String(t.rail)}, the player's piles ${t.piles.join("/")}, ${t.fan} cards in his fan; ${t.ticks} ticks, hold ${mm(t.hold)} mm (tick ${t.holdAt}), no port on ${t.noPort}`);
    // The circumstances, before the bar: a take off a reserve pile over the rail with the home piles drained, and
    // a take begun on an action cut short, both of the engine's own making.
    const reserve = takes.filter((t) => t.rail === -1);
    expect(reserve.length, "takes over the rail to a reserve pile").toBeGreaterThan(0);
    for (const t of reserve) {
      expect(t.piles[0]! + t.piles[1]!, `take ${t.since}: stacks left on the player's home piles`).toBe(0);
      expect(t.piles[2]! + t.piles[3]!, `take ${t.since}: stacks on the player's reserve piles`).toBeGreaterThan(0);
    }
    expect(takes.filter((t) => t.eased).length, "takes begun on an action cut short").toBeGreaterThan(0);
    for (const t of takes) {
      expect(t.ticks, `take ${t.since}: every tick of the take read`).toBe(t.until - t.since);
      expect(t.noPort, `take ${t.since}: ticks the port lays no hold of his`).toBe(0);
      expect(t.hold, `take ${t.since} (begun on ${t.cut}, rail ${String(t.rail)}): the port's node from sal_hold_L as drawn, tick ${t.holdAt}`).toBeLessThanOrEqual(BAR_M);
    }
  }, 300_000);
});
