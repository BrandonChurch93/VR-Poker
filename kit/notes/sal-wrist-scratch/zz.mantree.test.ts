// SCRATCH, never committed (B4222 (4)): zz.bodytree with the builds of the whole man's tree (from above) by what Sal
// does, and in the 1,000 draws from FROM (57,484) on the draws of ACT ("shuffle (cut in)").
// SCRATCH, never committed (Report 180): how many times in a draw the body's own tree is built by itself, that is
// by a call on the body object that is not part of a build of the whole man's tree. Counted from the test alone:
// the body object's updateMatrixWorld is wrapped, and so is each of its parents' (to know a build from above).
// env SEED (2), TIER (film), END (the night's end).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage } from "../src/core/world";
import { builtSal } from "../src/scenes/sal/built";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.SEED ?? 2);
const TIER = (process.env.TIER ?? "film") as "film" | "rough";
const END = Number(process.env.END ?? 1e9);
const FROM = Number(process.env.FROM ?? 57484);
const ACT = process.env.ACT ?? "shuffle (cut in)";
describe(`man tree ${TIER} seed ${SEED}`, () => {
  it("counts", async () => {
    await readTheList();
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: TIER, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    let man: Awaited<ReturnType<typeof joinFromDisk>> | null = null;
    const sal = await builtSal({ site: "/", standIn: (): never => { throw new Error("stand-in asked"); }, load: async () => (man = await joinFromDisk(TIER)) })(SAL, stage, ctx);
    if (!man) throw new Error("no man");
    const m = man as Awaited<ReturnType<typeof joinFromDisk>>;
    let body: THREE.Object3D = m.bones[0]!;
    while (body.parent && body.parent !== m.root) body = body.parent;
    if (body.parent !== m.root) throw new Error("the body is not under his root");
    let depth = 0, own = 0, above = 0, ups = 0;
    for (let a: THREE.Object3D | null = body.parent; a; a = a.parent) {
      const o = a, was = o.updateMatrixWorld;
      o.updateMatrixWorld = function (this: THREE.Object3D, force?: boolean): void { depth++; try { was.call(this, force); } finally { depth--; } };
      ups++;
    }
    const wasB = body.updateMatrixWorld;
    body.updateMatrixWorld = function (this: THREE.Object3D, force?: boolean): void { if (depth === 0) own++; else above++; wasB.call(this, force); };
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = n.engine.world;
    let draws = 0, drawsWith = 0, all = 0, allAbove = 0, most = 0, mostAt = "";
    const hist = new Map<number, number>();
    const dump: string[] = [];
    const histA = new Map<number, number>(); let mostAbove = 0, mostAboveAt = "";
    const firsts: string[] = []; let lastFirst = -1;
    const byAct = new Map<string, { n: number; own: number; most: number; above: number }>();
    const win = { n: 0, own: 0, above: 0, all: 0, allAbove: 0 };
    while (!world.game.over && draws < END) {
      n.engine.step(1);
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: TIER, diagnostic: "none", captions: false };
      own = 0; above = 0;
      sal.draw(world, f);
      draws++;
      all += own; allAbove += above;
      if (above > mostAbove) { mostAbove = above; mostAboveAt = `tick ${world.tick}`; }
      if (process.env.DUMP && world.tick >= Number(process.env.DUMPFROM ?? 0)) dump.push(`${world.tick} ${above} ${own} ${(world.men as any).Sal.action}${(world.men as any).Sal.cut ? " (cut in)" : ""}`);
      histA.set(above, (histA.get(above) ?? 0) + 1);
      if (own > 0) drawsWith++;
      const sm = (world.men as any).Sal;
      const key = `${sm.action}${sm.cut ? " (cut in)" : ""}`;
      if (own > most) { most = own; mostAt = `tick ${world.tick}, "${key}" since ${sm.actionSince}`; }
      hist.set(own, (hist.get(own) ?? 0) + 1);
      if (own > 16 && false && firsts.length < 40 && (firsts.length === 0 || world.tick - lastFirst >= 4)) { firsts.push(`${world.tick} (${own}, "${key}" since ${sm.actionSince})`); lastFirst = world.tick; }
      const e = byAct.get(key) ?? { n: 0, own: 0, most: 0, above: 0 }; e.n++; e.above += above; e.own += own;
      if (world.tick >= FROM && world.tick < FROM + 1000) { win.all += own; win.allAbove += above; if (key === ACT) { win.n++; win.own += own; win.above += above; } } e.most = Math.max(e.most, own); byAct.set(key, e);
    }
    sal.dispose?.();
    if (process.env.DUMP) (await import("node:fs")).writeFileSync(process.env.DUMP, dump.join("\n") + "\n");
    const top = [...hist.entries()].sort((a, b) => b[0] - a[0]);
    console.log(`BODYTREE ${TIER} seed ${SEED}: ${draws} draws; ${ups} parents over the body; the body's tree built by itself ${all} times in all (${(all / draws).toFixed(3)} a draw), on ${drawsWith} draws; as part of a build from above ${allAbove} times (${(allAbove / draws).toFixed(2)} a draw); the most by itself in one draw ${most} at ${mostAt}`);
    console.log(`BODYTREE ${TIER} seed ${SEED} draws by count, largest first: ${top.slice(0, 12).map(([c, k]) => `${c}: ${k}`).join(" | ")} ... smallest: ${top.slice(-6).map(([c, k]) => `${c}: ${k}`).join(" | ")}; draws over 16: ${top.filter(([c]) => c > 16).reduce((s, [, k]) => s + k, 0)}; over 32: ${top.filter(([c]) => c > 32).reduce((s, [, k]) => s + k, 0)}`);
    console.log(`BODYTREE ${TIER} seed ${SEED} by what Sal does, a draw (draws; the most in one): ${[...byAct.entries()].sort((a, b) => b[1].most - a[1].most).map(([k, e]) => `${k} ${(e.own / e.n).toFixed(2)} (${e.n}; ${e.most})`).join(" | ")}`);
    console.log(`MANTREE ${TIER} seed ${SEED} builds of the whole man from above a draw, by what Sal does (draws): ${[...byAct.entries()].sort((a, b) => b[1].above / b[1].n - a[1].above / a[1].n).map(([k, e]) => `${k} ${(e.above / e.n).toFixed(2)} (${e.n})`).join(" | ")}`);
    console.log(`MANTREE ${TIER} seed ${SEED} the 1,000 draws from tick ${FROM}: "${ACT}" on ${win.n} draws, from above ${win.above} (${(win.above / Math.max(1, win.n)).toFixed(2)} a draw), by itself ${win.own} (${(win.own / Math.max(1, win.n)).toFixed(2)} a draw); all 1,000: from above ${win.allAbove}, by itself ${win.all}; the night: from above ${allAbove} (${(allAbove / draws).toFixed(3)} a draw), by itself ${all}`);
    console.log(`MANTREE ${TIER} seed ${SEED} from above: the most in one draw ${mostAbove} at ${mostAboveAt}; draws by count, largest first: ${[...histA.entries()].sort((a, b) => b[0] - a[0]).slice(0, 14).map(([c, k]) => `${c}: ${k}`).join(" | ")}; least ${Math.min(...histA.keys())}`);
    expect(draws).toBeGreaterThan(0);
  }, 600_000);
});
