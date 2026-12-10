// THE FOLD'S CARD AND THE HAND IT LEAVES (the lead's B4925 (5) and B5023, Dec 9, 2026): TWO RULE ROWS A MAN, NO SRC
// LINE AND NO MEND UNDER THEM. ROW (b) IS RED BY NAME ON THE DAY IT IS WRITTEN.
// What is asked: where a man folds, his cards should leave his hand as a stack of a bet of his does: the hand goes
// with them. What is read, on the rough tier, the three built men and the table drawn at every tick as the page
// draws them (the scene of tests/table.loosesteps.test.ts, the sound's list read first): the take `hand.whole` of a
// seed on which the man folds (seed 2: Vince; seed 17: Donnie, the one seed of 1 to 40 with a fold of his, the list
// read), stepped tick by tick to the fifth tick of his first fold's cards as drawn.
//   - A BET'S OWN RELEASE: for every stack of an ante, bet, call or raise of his that rode in his hand (the table's
//     `drawnOnMove` says "rides") the first tick it goes on alone ("goes"): how far the stack as drawn (its row of
//     the table's instanced mesh) is from the nearer of his two wrists (the bones hand_L, hand_R) on that tick.
//   - THE FOLD'S CARD: for every card of his first fold, the first tick after the fold's stamp on which the card
//     as drawn is not where it was drawn on the tick before: how far it is from the nearer wrist on that tick.
// ROW (a), as the lead worded it (B4925 (5)); it stays as worded (B5023): at its first step no card of his fold is
//   further from his nearer wrist than a stack of a bet of his at its own release (the most on this seed). THE BAR
//   IS NOT A NUMBER OF MINE: it is read in the same run. Green on the day it is written.
// ROW (b), the row that reads the hand, in the lead's form (B5023), "so that no tick of the table moves":
//   - the window: the 5 ticks from the first drawn step of a card of his fold after the stamp (that tick and the
//     four after it);
//   - the wrist: the one nearer the fold's first card to step, on that tick;
//   - its travel in the window (the sum of its 5 steps onto those ticks) is at least HALF of the travel of the wrist
//     nearer his ante's stack at its release over the last 5 ticks before that release (the sum of its steps onto
//     the 5 ticks before the stack's first tick alone), on the same seed;
//   - no step of it in the window is over the largest step of that wrist onto a tick on which the ante's stack rides.
//   Both bars are read in the same run; neither is a number of mine. RED BY NAME on the day it is written (the wrist
//   steps 0.0 to 1.6 mm a tick while the cards go); it is committed red as the fold's TEST and goes to the joiner
//   only as a pair with its mend (B5023). Nothing is tuned toward it (B3435, B843 (2)).
// What each row reads is printed by the row before it.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, Thing, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { PUSH_KINDS } from "../src/scenes/men/reach";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
type Man = "Vince" | "Donnie";
/** The seeds of `hand.whole` on which the man folds (MEASURED Dec 9, 2026 by the engine alone, the list read, on seeds 1 to 40: Vince on 14 of them, seed 2 the first; Donnie on seed 17 alone). */
const CASES: readonly (readonly [number, Man])[] = [[2, "Vince"], [17, "Donnie"]];
/** THE FOURTH TRIAL'S ROW (the lead's B5827 (4), Dec 10, 2026; bars kit/notes/men_fold_hand_bars4.txt, N1), said before the build and not tuned toward: the take is read on to the 32nd tick from the first drawn step of his fold's cards (the whole steps T1 to T1+28 lie inside it), and no step of that wrist there is over 55.0 mm. 50.0 mm is no bar. */
const LONG_TICKS = 32;
const LONG_STEP_MOST_M = 0.055;

/** The three built men and the table of the rough tier, built into one root as the page builds them (as tests/table.loosesteps.test.ts). */
const sceneOf = async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince"));
      return joinVince({ config, body: body.scene, animations: body.animations, tier: "rough" });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie"));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], "the three men are built").toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  let every: THREE.InstancedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
  });
  expect(every, "the table's one mesh of cards").not.toBeNull();
  return {
    root: (every! as THREE.InstancedMesh).parent as THREE.Object3D,
    draw(world: World, seed: number) {
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};

interface Left {
  id: string;
  tick: number;
  /** The nearer wrist's distance on the tick, metres, and which wrist. */
  nearM: number;
  side: "L" | "R";
  /** How far the thing went in that tick as drawn, metres. */
  stepM: number;
  what: string;
}
interface Read {
  list: string;
  firstTick: number;
  ticks: number;
  foldTick: number | null;
  folds: Left[];
  bets: Left[];
  /** Row (b): the fold's window and the wrist's steps in it; the ante's last 5 ticks before its release and its ride. Null where a part was not read. */
  hand: {
    foldSide: "L" | "R";
    window: readonly [number, number];
    foldSteps: number[];
    /** The fourth trial's read (kit/notes/men_fold_hand_bars4.txt, N1): that wrist's steps onto the 32 ticks from the first drawn step of his fold's cards. */
    longSteps: number[];
    anteId: string;
    anteSide: "L" | "R";
    anteRelease: number;
    anteSteps: number[];
    rideMostM: number;
    rideTicks: number;
  } | null;
}
const reads = new Map<string, Read>();
const mm = (m: number): string => (m * 1000).toFixed(1);
const line = (l: Left): string => `${l.id} (${l.what}) tick ${l.tick}: ${mm(l.nearM)} mm from his ${l.side} wrist, its step ${mm(l.stepM)} mm`;

const readOf = async (seed: number, man: Man): Promise<Read> => {
  const list = await readTheList();
  const scene = await sceneOf();
  try {
    const n = startNight({ preset: "hand.whole", seed, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    const most = Math.round(gamePresets["hand.whole"].seconds * clockNumbers().tickHz);
    const manRoot = (man === "Vince" ? builtVinceState().man! : builtDonnieState().man!).root as THREE.Object3D;
    const wrists: Partial<Record<"L" | "R", THREE.Object3D>> = {};
    manRoot.traverse((o) => {
      if (!(o as THREE.Bone).isBone) return;
      if (o.name === "hand_L") wrists.L = o;
      else if (o.name === "hand_R") wrists.R = o;
    });
    expect(Boolean(wrists.L && wrists.R), `${man}'s bones hand_L and hand_R`).toBe(true);
    const m = new THREE.Matrix4();
    const v = new THREE.Vector3();
    const alone = new Map<string, THREE.Object3D>();
    let before = new Map<string, [number, number, number]>();
    const partBefore = new Map<string, string>();
    const r: Read = { list: `${list.timed} (${list.said})`, firstTick: world.tick, ticks: 0, foldTick: null, folds: [], bets: [], hand: null };
    /** Each wrist's step onto a tick, metres, by tick. */
    const wristStep = new Map<number, { L: number; R: number }>();
    const wristWas: Partial<Record<"L" | "R", THREE.Vector3>> = {};
    /** The ticks on which a stack of his rode, by stack and move. */
    const rode = new Map<string, number[]>();
    let anteKey: string | null = null;
    const foldCards = new Set<string>();
    const foldDone = new Set<string>();
    const nearOf = (at: readonly [number, number, number]): { nearM: number; side: "L" | "R" } => {
      const d = (["L", "R"] as const).map((s) => {
        wrists[s]!.getWorldPosition(v);
        return Math.hypot(at[0] - v.x, at[1] - v.y, at[2] - v.z);
      });
      return d[0]! <= d[1]! ? { nearM: d[0]!, side: "L" } : { nearM: d[1]!, side: "R" };
    };
    for (let i = 0; i < most; i++) {
      n.engine.step(1);
      scene.draw(world, seed);
      r.ticks += 1;
      {
        const st = { L: 0, R: 0 };
        for (const sd of ["L", "R"] as const) {
          wrists[sd]!.getWorldPosition(v);
          const w = wristWas[sd];
          if (w) st[sd] = w.distanceTo(v);
          (wristWas[sd] ??= new THREE.Vector3()).copy(v);
        }
        wristStep.set(world.tick, st);
      }
      const now = new Map<string, [number, number, number]>();
      for (const o of scene.root.children) {
        const mesh = o as THREE.InstancedMesh;
        if (mesh.isInstancedMesh && Array.isArray(o.userData.rows)) {
          if (!mesh.visible) continue;
          const rows = mesh.userData.rows as string[];
          for (let k = 0; k < mesh.count; k++) {
            const id = rows[k];
            if (!id) continue;
            mesh.getMatrixAt(k, m);
            m.premultiply(mesh.matrixWorld);
            const e = m.elements;
            if (Math.hypot(e[4]!, e[5]!, e[6]!) <= 0) continue;
            now.set(id, [e[12]!, e[13]!, e[14]!]);
          }
        } else if (o.name && !alone.has(o.name)) alone.set(o.name, o);
      }
      for (const t of world.things.list as Thing[]) {
        if (t.data.mvSeat !== man) continue;
        const at = now.get(t.id);
        const was = before.get(t.id);
        const stepM = at && was ? Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]) : 0;
        if (t.kind === "stack" && PUSH_KINDS.has(t.data.mvKind as never)) {
          const on = stepsOnMove(world.things.list, t);
          const key = `${t.id} ${String(t.data.mvFirst)}`;
          const part = on ? (drawnOnMove(world, t, world.tick)?.part ?? "") : "";
          if (part === "rides") (rode.get(key) ?? rode.set(key, []).get(key)!).push(world.tick);
          if (at && part === "goes" && partBefore.get(key) === "rides" && t.data.mvKind === "ante" && anteKey === null) anteKey = key;
          if (at && part === "goes" && partBefore.get(key) === "rides") r.bets.push({ id: t.id, tick: world.tick, ...nearOf(at), stepM, what: `${String(t.data.mvKind)}, ${Number(t.data.mvNth) + 1} of ${Number(t.data.mvOf)}` });
          partBefore.set(key, part);
        } else if (t.kind === "card" && t.data.mvKind === "fold") {
          if (r.foldTick === null) r.foldTick = Number(t.data.mvFirst);
          if (Number(t.data.mvFirst) !== r.foldTick) continue;
          foldCards.add(t.id);
          if (!foldDone.has(t.id) && at && was && stepM > 1e-6) {
            foldDone.add(t.id);
            r.folds.push({ id: t.id, tick: world.tick, ...nearOf(at), stepM, what: `fold, ${Number(t.data.mvNth) + 1} of ${Number(t.data.mvOf)}` });
          }
        }
      }
      before = now;
      if (foldCards.size > 0 && foldDone.size === foldCards.size && world.tick >= Math.min(...r.folds.map((f) => f.tick)) + LONG_TICKS - 1) break;
    }
    // Row (b)'s read: the fold's window, the ante's last 5 ticks before its release, the ante's ride.
    const ante = anteKey === null ? undefined : r.bets.find((b) => b.what.startsWith("ante") && anteKey!.startsWith(`${b.id} `));
    if (r.folds.length > 0 && ante && anteKey !== null) {
      const firstStep = Math.min(...r.folds.map((f) => f.tick));
      const firstCard = r.folds.filter((f) => f.tick === firstStep).sort((a, b) => a.what.localeCompare(b.what))[0]!;
      const stepsOf = (side: "L" | "R", from: number, to: number): number[] => {
        const out: number[] = [];
        for (let k = from; k <= to; k++) out.push(wristStep.get(k)?.[side] ?? Number.NaN);
        return out;
      };
      const ride = rode.get(anteKey) ?? [];
      r.hand = {
        foldSide: firstCard.side,
        window: [firstStep, firstStep + 4],
        foldSteps: stepsOf(firstCard.side, firstStep, firstStep + 4),
        longSteps: stepsOf(firstCard.side, firstStep, firstStep + LONG_TICKS - 1),
        anteId: ante.id,
        anteSide: ante.side,
        anteRelease: ante.tick,
        anteSteps: stepsOf(ante.side, ante.tick - 5, ante.tick - 1),
        rideMostM: Math.max(0, ...ride.map((k) => wristStep.get(k)?.[ante.side] ?? 0)),
        rideTicks: ride.length,
      };
    }
    return r;
  } finally {
    scene.dispose();
  }
};

const sum = (a: readonly number[]): number => a.reduce((x, y) => x + y, 0);
const steps = (a: readonly number[]): string => a.map(mm).join(", ");

describe("the fold's card and the hand it leaves (the lead's B4925 (5), B5023): row (a) as worded, row (b) the hand's, red by name; no mend under them", () => {
  for (const [seed, man] of CASES) {
    it(`${man}, hand.whole seed ${seed}: the read is made: a fold of his is in the take and stacks of bets of his were let go before it`, async () => {
      const r = await readOf(seed, man);
      reads.set(`${seed} ${man}`, r);
      console.log(
        `MEASURED rough, hand.whole seed ${seed}, ${man}, ${r.list}; ticks ${r.firstTick + 1} to ${r.firstTick + r.ticks}; his first fold's stamp at tick ${r.foldTick}.\n` +
          ` his bets' own releases (${r.bets.length}): ${r.bets.map(line).join("; ")}\n` +
          ` his fold's cards at their first step (${r.folds.length}): ${r.folds.map(line).join("; ")}\n` +
          (r.hand
            ? ` the hand, row (b): the window ticks ${r.hand.window[0]} to ${r.hand.window[1]}, his ${r.hand.foldSide} wrist's steps onto them ${steps(r.hand.foldSteps)} mm, travel ${mm(sum(r.hand.foldSteps))} mm, the largest ${mm(Math.max(...r.hand.foldSteps))} mm; ` +
              `his ante ${r.hand.anteId} released at tick ${r.hand.anteRelease}, his ${r.hand.anteSide} wrist's steps onto the 5 ticks before it ${steps(r.hand.anteSteps)} mm, travel ${mm(sum(r.hand.anteSteps))} mm (half: ${mm(sum(r.hand.anteSteps) / 2)} mm); ` +
              `that wrist's largest step onto a tick of the ante's ride (${r.hand.rideTicks} ticks) ${mm(r.hand.rideMostM)} mm`
            : " the hand, row (b): not read (no ante of his was let go from his hand before the fold, or no card of his fold stepped)"),
      );
      expect(r.foldTick, "a fold of his is in the take").not.toBeNull();
      expect(r.folds.length, "cards of his fold that took a first step").toBeGreaterThan(0);
      expect(r.bets.length, "stacks of bets of his let go from his hand before the fold").toBeGreaterThan(0);
      expect(r.hand, "the hand's read of row (b): his ante's release and the fold's window").not.toBeNull();
      expect(r.hand!.foldSteps.concat(r.hand!.anteSteps).every((x) => Number.isFinite(x)), "every tick of the two windows was drawn").toBe(true);
    });
    it(`${man}, hand.whole seed ${seed}: at its first step no card of his fold is further from his nearer wrist than a stack of a bet of his at its own release (the most on this seed)`, () => {
      const r = reads.get(`${seed} ${man}`);
      expect(r, "the row before made the read").toBeDefined();
      const bar = Math.max(...r!.bets.map((b) => b.nearM));
      const over = r!.folds.filter((f) => f.nearM > bar);
      expect(over.map(line), `the bar, the most of his bets' own releases on this seed: ${mm(bar)} mm; the cards over it`).toEqual([]);
    });
    it(`${man}, hand.whole seed ${seed}: on the ${LONG_TICKS} ticks from the first drawn step of his fold's cards no step of his nearer wrist is over ${(LONG_STEP_MOST_M * 1000).toFixed(1)} mm (the fourth trial's N1)`, () => {
      const h = reads.get(`${seed} ${man}`)?.hand;
      expect(h, "the first row made the read").toBeTruthy();
      const over = h!.longSteps.filter((x) => x > LONG_STEP_MOST_M);
      console.log(`MEASURED rough, hand.whole seed ${seed}, ${man}: his ${h!.foldSide} wrist's steps over 1 mm onto ticks ${h!.window[0]} to ${h!.window[0] + LONG_TICKS - 1}: ${steps(h!.longSteps.filter((x) => x > 0.001))} mm; over ${(LONG_STEP_MOST_M * 1000).toFixed(1)} mm: ${over.length}`);
      expect(h!.longSteps.every((x) => Number.isFinite(x)), "every tick of the 32 was drawn").toBe(true);
      expect(over.map(mm), `his ${h!.foldSide} wrist's steps over ${(LONG_STEP_MOST_M * 1000).toFixed(1)} mm, mm`).toEqual([]);
    });
    it(`${man}, hand.whole seed ${seed}: RED BY NAME (B5023): over the first 5 drawn ticks of his fold's cards his nearer wrist travels at least half of what his ante's wrist travelled over the last 5 ticks before its release, and no step of it is over the largest of that ante's ride`, () => {
      const h = reads.get(`${seed} ${man}`)?.hand;
      expect(h, "the row before the last made the read").toBeTruthy();
      const travel = sum(h!.foldSteps);
      const half = sum(h!.anteSteps) / 2;
      expect(Math.max(...h!.foldSteps), `no step of his ${h!.foldSide} wrist in the window (${steps(h!.foldSteps)} mm) over the largest of his ante's ride, ${mm(h!.rideMostM)} mm`).toBeLessThanOrEqual(h!.rideMostM);
      expect(travel, `his ${h!.foldSide} wrist's travel over ticks ${h!.window[0]} to ${h!.window[1]} (${steps(h!.foldSteps)} mm) is at least half of his ante's wrist's over the 5 ticks before tick ${h!.anteRelease} (${steps(h!.anteSteps)} mm: half ${mm(half)} mm)`).toBeGreaterThanOrEqual(half);
    });
  }
});
