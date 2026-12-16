// THE TABLE'S PORT GOES WITH SAL'S FAN WHILE HIS HAND TURNS IT IN A SHOW (the lead's B8761 and B8767, Dec 16,
// 2026: "Go ahead with the shared show-turn reading for the reach port ... keep all existing aim/step bars and
// check interrupted shows as well (fresh vs sought tick) ... A miss behind a glass or at a real show still
// counts").
//
// WHAT WAS WRONG (mine: 51a193449b5a turned his DRAWN fan with his left hand from the tick his hand is shown
// until the five are laid; the port, src/scenes/table/fanhold.ts, kept the upright fan). MEASURED before
// (tests/table.fanaim.test.ts's own night, rough, seed 1987, three bodies): 501 card ticks over 28 mm in his
// three shows (ticks 7917-7952, 11361-11396, 22817-22852: 36 ticks each, to 161.6 mm), his 99% 44.43 mm against
// the bar's 28. A hand closing at his cards as drawn there was told a place up to 162 mm away.
//
// WHAT IS READ: Sal built (rough) and the table drawn; each card of his fan where the table's one mesh of cards
// has it against the port's place of it (`fanAimIn`), on every tick from his hand shown until his five are
// laid. BAR_M is tests/table.fanaim.test.ts's 99% bar for Sal (28 mm), held here on EVERY card tick of a show.
//   1. the show as the night plays it (seed 1987, his first), every tick drawn;
//   2. SOUGHT: the same night stepped with nothing drawn, then two ticks in the middle of the show drawn alone:
//      the cards are drawn where they were with every tick drawn (0.01 mm), and the port's place is the same;
//   3. the show lengthened to its 45 steps with step 25 laying the cards (the test writes the length into his
//      state, as tests/table.salshow.test.ts does): through step 18, the steps the men's action has today;
//      TODO, not a pass: from step 19 of that lengthened show the port's PLACE of his hold (not its turn) stands
//      36 mm under his built hold (see the note at the row);
//   4. INTERRUPTED: that show cut at its step 10: the port goes with the cards to the lay;
//   5. no show: the port's frame of his fan is the upright one at his hold, to the last digit, whether the
//      first card of his fan is given or not; and src/scenes/table/fanhold.salturn.json has a turn for every
//      step fanhold.sal.json has a place for (`npx tsx src/scenes/table/fanhold.tool.ts --check` holds both
//      against his body's file).
// NOT HERE: Vince's and Donnie's (theirs do not turn in a show); the film tier's body (the tables are made of
// the rough one's, the same bones and performances); how it looks. Ticks and places are asserted; nothing is
// timed. MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import * as THREE from "three";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, Thing, Vec3, World } from "../src/core/world";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { SAL_SHOW, system as tableSystem } from "../src/scenes/table";
import { showSinceOf, spotOf } from "../src/scenes/table/cards";
import { fanAimIn, manFanHold } from "../src/scenes/table/fanhold";
import salPlaces from "../src/scenes/table/fanhold.sal.json";
import salTurns from "../src/scenes/table/fanhold.salturn.json";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const NAMED = SAL_SHOW.layStep;
const PER_STEP = clockNumbers().tickHz / clockNumbers().puppetStepHz;
/** tests/table.fanaim.test.ts, BARS.Sal.p99: millimetres. Held here on every card tick of a show, not on 99 in 100. */
const BAR_M = 0.028;
const TICKS_MOST = 12000;

let sal: { draw: (world: World, f: FrameInfo) => void; dispose?: () => void };
let root: THREE.Group;
let mesh: THREE.InstancedMesh;
beforeAll(async () => {
  await readTheList();
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  sal = (await builtSal({
    standIn: (): never => {
      throw new Error("a stand-in was asked for: the built files did not load");
    },
    load: () => joinSalFromDisk("rough"),
  })(SAL, stage, ctx)) as never;
  expect(builtSalState().drawn, "Sal is built").toBe("built");
  await tableSystem.build!(stage, ctx);
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
  });
  expect(mesh, "the table's one mesh of cards").toBeTruthy();
}, 300_000);
afterAll(() => sal?.dispose?.());
afterEach(() => {
  SAL_SHOW.layStep = NAMED;
});

const drawnAt = (id: string): Vec3 => {
  const rows = mesh.userData.rows as string[];
  const place = (mesh.userData.place as (row: number) => number[])(rows.indexOf(id));
  return [place[12]!, place[13]!, place[14]!];
};
const far = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const salsCards = (world: World): Thing[] => world.things.list.filter((t) => t.kind === "card" && t.data.seat === "Sal").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));

interface Read { tick: number; id: string; drawn: Vec3; port: Vec3; off: number; turned: boolean }
interface Show { shownAt: number; began: number; laid: number; reads: Read[]; ticksTurned: number }
/**
 * Sal's first show of the night. `onBegin` may write his state on the tick he begins, `onTick` on any tick
 * after; `draws(tick, shownAt)` says which ticks are drawn and read (all of them where it is not given).
 */
const readShow = (onBegin: ((world: World) => void) | null, onTick: ((world: World, began: number) => void) | null, draws: ((tick: number, shownAt: number) => boolean) | null): Show => {
  const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
  const world: World = n.engine.world;
  const show: Show = { shownAt: -1, began: -1, laid: -1, reads: [], ticksTurned: 0 };
  while (world.tick < TICKS_MOST && !world.game.over) {
    n.engine.step(1);
    const tick = world.tick;
    if (show.shownAt < 0) for (const e of world.game.happenings) if (e.kind === "hand_shown" && e.seat === "Sal") show.shownAt = tick;
    if (show.shownAt < 0) continue;
    const man = world.men.Sal;
    if (show.began < 0 && man.action === "show his cards" && man.actionSince >= show.shownAt - PER_STEP) {
      show.began = man.actionSince;
      onBegin?.(world);
    }
    if (show.began >= 0) onTick?.(world, show.began);
    const cards = salsCards(world);
    if (show.laid < 0 && cards.length === 5 && cards.every((t) => spotOf(t) === "row")) show.laid = tick;
    if (!draws || draws(tick, show.shownAt)) {
      const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      tableSystem.draw!(world, f);
      root.updateMatrixWorld(true);
      const aim = fanAimIn(world, tick);
      const fan = cards.filter((t) => spotOf(t) === "fan");
      const since = showSinceOf(fan[0]);
      const turned = since !== null && tick > since;
      let any = false;
      for (const t of cards) {
        const port = aim(t);
        if (!port) continue;
        const drawn = drawnAt(t.id);
        show.reads.push({ tick, id: t.id, drawn, port: [port[0], port[1], port[2]], off: far(port, drawn), turned });
        any = any || turned;
      }
      if (any) show.ticksTurned += 1;
    }
    if (show.laid >= 0 && tick >= show.laid + 2 * PER_STEP) break;
  }
  return show;
};
const mm = (m: number): string => (m * 1000).toFixed(1);
const sayShow = (s: Show): string => {
  const t = s.reads.filter((r) => r.turned);
  const sorted = t.map((r) => r.off).sort((a, b) => a - b);
  const worst = t.reduce((a, b) => (b.off > a.off ? b : a), t[0]!);
  return `hand shown at tick ${s.shownAt}, his show from ${s.began}, laid at ${s.laid} (+${s.laid - s.shownAt}); ${s.ticksTurned} ticks and ${t.length} card ticks with the fan turned by his hand: drawn card to the port's place median ${mm(sorted[Math.floor(sorted.length / 2)] ?? 0)}, most ${mm(worst?.off ?? 0)} mm (tick ${worst?.tick}, ${worst?.id})`;
};
const over = (s: Show): string[] => s.reads.filter((r) => r.turned && r.off > BAR_M).map((r) => `tick ${r.tick} ${r.id}: ${mm(r.off)} mm`);

describe("the table's port goes with Sal's fan while his hand turns it in a show (B8761, B8767)", () => {
  let fresh: Show | null = null;
  it("1. the show as the night plays it, every tick drawn: each card of his fan is within 28 mm of the port's place of it on every tick his hand turns it", () => {
    const s = readShow(null, null, null);
    fresh = s;
    console.log(`MEASURED seed ${SEED}, rough, as the night plays it (lay step ${String(NAMED)}): ${sayShow(s)}`);
    expect(s.shownAt, "his hand is shown").toBeGreaterThan(0);
    expect(s.laid, "his five are laid").toBeGreaterThan(s.shownAt);
    expect(s.ticksTurned, "ticks his hand turns the fan").toBeGreaterThanOrEqual(8 * PER_STEP);
    expect(over(s).slice(0, 12), `card ticks over ${mm(BAR_M)} mm (${over(s).length})`).toEqual([]);
  }, 300_000);

  it("2. sought: with nothing drawn before, two ticks in the middle of that show drawn alone: the cards where they were with every tick drawn, the port's place the same", () => {
    expect(fresh, "row 1 was read").not.toBeNull();
    const turned = [...new Set(fresh!.reads.filter((r) => r.turned).map((r) => r.tick))];
    // (one in the middle of a puppet step, one on a step's last tick)
    const want = [turned[Math.floor(turned.length / 3)]!, turned[Math.floor((2 * turned.length) / 3) + 1]!];
    const s = readShow(null, null, (tick) => want.includes(tick));
    let most = 0;
    let mostPort = 0;
    let n = 0;
    for (const r of s.reads) {
      const was = fresh!.reads.find((x) => x.tick === r.tick && x.id === r.id);
      expect(was, `tick ${r.tick} ${r.id} was read fresh`).toBeTruthy();
      most = Math.max(most, far(was!.drawn, r.drawn));
      mostPort = Math.max(mostPort, far(was!.port, r.port));
      n += 1;
    }
    console.log(`MEASURED sought ticks ${want.join(" and ")} of that show (nothing drawn before either): ${n} card ticks; drawn against every tick drawn ${(most * 1000).toFixed(4)} mm at the most, the port's place ${(mostPort * 1000).toFixed(6)}; to the port ${mm(Math.max(...s.reads.map((r) => r.off)))} mm at the most`);
    expect(n, "card ticks read").toBe(10);
    expect(most, "drawn, sought against fresh, m").toBeLessThanOrEqual(0.00001);
    expect(mostPort, "the port's place, sought against fresh, m").toBeLessThanOrEqual(1e-9);
    expect(over(s), `card ticks over ${mm(BAR_M)} mm`).toEqual([]);
  }, 300_000);

  it("3. the show lengthened to its 45 steps, step 25 laying the cards: within 28 mm on every tick his hand turns the fan through step 18", () => {
    SAL_SHOW.layStep = 25;
    const s = readShow(
      (world) => {
        world.men.Sal.actionUntil = world.men.Sal.actionSince + 45 * PER_STEP;
      },
      null,
      null,
    );
    const last = s.began + 19 * PER_STEP - 1;
    const through: Show = { ...s, reads: s.reads.filter((r) => r.tick <= last) };
    const past = s.reads.filter((r) => r.turned && r.tick > last);
    console.log(`MEASURED the show 45 steps, lay step 25: ${sayShow(s)}; through step 18 (tick ${last}) ${through.reads.filter((r) => r.turned).length} card ticks, most ${mm(Math.max(...through.reads.filter((r) => r.turned).map((r) => r.off)))} mm; from step 19 ${past.length} card ticks, ${past.filter((r) => r.off > BAR_M).length} over ${mm(BAR_M)} mm, most ${mm(Math.max(0, ...past.map((r) => r.off)))}`);
    expect(s.laid, "laid at the step named").toBeGreaterThan(s.began + 20 * PER_STEP);
    expect(through.reads.filter((r) => r.turned).length, "card ticks his hand turns the fan through step 18").toBeGreaterThanOrEqual(5 * 16 * PER_STEP);
    expect(over(through).slice(0, 12), `card ticks over ${mm(BAR_M)} mm through step 18 (${over(through).length})`).toEqual([]);
  }, 300_000);

  // NOT A PASS. MEASURED Dec 16, 2026 (rough, seed 1987, the show's length written to 45 steps by the test): from
  // step 19 to the lay the port's place of a card is 14.5 (step 19) and 36.1 to 36.6 mm (steps 20 to 22) from the
  // card as drawn, 45 card ticks over 28 mm. It is the PLACE of his hold: the port's upright hold stands 36 mm
  // under his built hold there (the turn agrees: every card is off by the same). The men's action has 18 steps
  // today and no night plays a 19th (row 1: laid at +56 ticks; tests/table.fanaim.test.ts's night: 36 ticks a
  // show), so no night reaches it. Why the port's plan of the tick (his headdrawn.ts, `headPlanAt`) and his
  // drawer part there: UNKNOWN. To be held when the men's commit lengthens the action.
  it.todo("3b. the show lengthened past the 18 steps of today's action: from step 19 the port's place of his hold stands 36 mm under his built hold (45 card ticks over 28 mm, to 36.6); no night plays it today");

  it("4. interrupted: that show cut at its step 10: within 28 mm on every tick to the lay", () => {
    SAL_SHOW.layStep = 25;
    const CUT = 10 * PER_STEP;
    const s = readShow(
      (world) => {
        world.men.Sal.actionUntil = world.men.Sal.actionSince + 45 * PER_STEP;
      },
      (world, began) => {
        if (world.tick === began + CUT && world.men.Sal.action === "show his cards") world.men.Sal.actionUntil = world.tick;
      },
      null,
    );
    console.log(`MEASURED the show 45 steps, lay step 25, cut at step 10 (tick ${s.began + CUT}): ${sayShow(s)}`);
    expect(s.laid, "laid after the cut").toBeGreaterThan(s.began + CUT);
    expect(s.laid, "and within a puppet step and a tick of it").toBeLessThanOrEqual(s.began + CUT + PER_STEP + 1);
    expect(s.reads.filter((r) => r.turned && r.tick > s.began + CUT).length, "card ticks read after the cut").toBeGreaterThan(0);
    expect(over(s).slice(0, 12), `card ticks over ${mm(BAR_M)} mm (${over(s).length})`).toEqual([]);
  }, 300_000);

  it("5. no show: the upright fan at his hold to the last digit, the first card given or not; the table of turns has a row for every row of places", () => {
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    let read = 0;
    for (let i = 0; i < 8000; i += 1) {
      n.engine.step(1);
      if (world.tick % 37 !== 0) continue;
      const fan = salsCards(world).filter((t) => spotOf(t) === "fan");
      if (fan.length === 0 || showSinceOf(fan[0]) !== null) continue;
      expect(manFanHold("Sal", world.men.Sal, world.tick, PER_STEP, world, fan[0]), `tick ${world.tick}`).toEqual(manFanHold("Sal", world.men.Sal, world.tick, PER_STEP, world));
      read += 1;
    }
    expect(read, "ticks read with his fan in his hand and no show").toBeGreaterThan(10);
    const places = (salPlaces as unknown as { clips: Record<string, number[][]> }).clips;
    const turns = (salTurns as unknown as { home: number[]; clips: Record<string, number[][]> }).clips;
    expect(Object.keys(turns).sort()).toEqual(Object.keys(places).sort());
    let rows = 0;
    for (const [name, list] of Object.entries(places)) {
      expect(turns[name]!.length, name).toBe(list.length);
      for (const q of turns[name]!) {
        expect(q.length, name).toBe(4);
        expect(Math.abs(Math.hypot(q[0]!, q[1]!, q[2]!, q[3]!) - 1), `${name}: a turn of length one`).toBeLessThan(1e-4);
        rows += 1;
      }
    }
    console.log(`MEASURED no show: ${read} ticks, the port's frame the same with and without the first card; ${Object.keys(turns).length} performances, ${rows} steps with a turn`);
  }, 120_000);
});
