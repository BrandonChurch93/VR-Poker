// PROBE of the men's builder, third read (the lead's B5486 (2) and (3): the branch Sal's drawer takes, and the wrists; second read B5475 (3): the cause of three begins; first read B5459, Dec 9, 2026), never committed: put beside the tests for one run and taken out again.
// One whole night (night.first, the made-up player, the sound's list read first), stepped tick by tick; the three built men are
// drawn on every tick (no table: the holds are the men's own objects); each hold's world place is read against the tick before.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { performanceAt as donnieAt } from "../src/scenes/donnie/built/played";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { actionMarks, handPoints } from "../src/scenes/sal/puppet/api";
import { readTheList } from "../src/sound/testing/listread";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const SEED = Number(process.env.MH_SEED ?? 2);
const TIER = (process.env.MH_TIER ?? "rough") as "rough" | "film";
const STOP = Number(process.env.MH_STOP ?? 400000);
const TARGETS: { man: string; tick: number }[] = JSON.parse(process.env.MH_TARGETS ?? "[]");
const OUT = process.env.MH_OUT ?? `/tmp/menholds.${SEED}.${TIER}.json`;
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.${TIER}.glb`);
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];

describe("probe: the step of a man's hold on the tick he begins an action", () => {
  it(`${TIER}, seed ${SEED}`, async () => {
    const read = await readTheList();
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: TIER, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const noStandIn = (): never => {
      throw new Error("a stand-in was asked for: the built files did not load");
    };
    const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk(TIER) })(SAL, stage, ctx);
    const vince = await builtVince({
      standIn: noStandIn,
      load: async () => {
        const body = await parseGlb(bodyFile("vince"));
        return joinVince({ config, body: body.scene, animations: body.animations, tier: TIER });
      },
    })(VINCE, stage, ctx);
    const donnie = await builtDonnie({
      standIn: noStandIn,
      load: async () => {
        const body = await parseGlb(bodyFile("donnie"));
        return joinDonnie({ config, body: body.scene, animations: body.animations });
      },
    })(DONNIE, stage, ctx);
    expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn]).toEqual(["built", "built", "built"]);
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    const men: Record<Man, { body: { holds: { L: unknown; R: unknown } }; root?: THREE.Object3D }> = { Sal: builtSalState().man! as never, Vince: builtVinceState().man! as never, Donnie: builtDonnieState().man! as never };
    const wristOf = (man: Man, side: "L" | "R"): THREE.Object3D | null => {
      let o: THREE.Object3D | null = men[man].body.holds[side] as THREE.Object3D;
      while (o && o.name !== `hand_${side}`) o = o.parent;
      return o ?? men[man].root?.getObjectByName(`hand_${side}`) ?? null;
    };
    const marks: unknown[] = [];
    (globalThis as any).__dtAll = marks;
    const rows: unknown[] = [];
    const logs: unknown[] = [];
    const P = (o: unknown): number[] | null => { if (!o) return null; const v = (o as THREE.Object3D).getWorldPosition(new THREE.Vector3()); return [v.x, v.y, v.z]; };
    const Q = (o: unknown): number[] | null => { if (!o) return null; const q = (o as THREE.Object3D).getWorldQuaternion(new THREE.Quaternion()); return [q.x, q.y, q.z, q.w]; };
    const WARM = Number(process.env.MH_WARM ?? 400);
    for (let i = 0; i < STOP && !world.game.over; i++) {
      n.engine.step(1);
      const near = TARGETS.filter((t) => world.tick >= t.tick - WARM && world.tick <= t.tick + 40);
      if (near.length === 0) continue;
      const logged = TARGETS.some((t) => t.man === "Sal" && world.tick >= t.tick - 4 && world.tick <= t.tick + 4);
      (globalThis as any).__MH_LOG = logged ? (o: unknown) => logs.push({ worldTick: world.tick, ...(o as object) }) : undefined;
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: TIER, diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      (globalThis as any).__dt = TARGETS.some((t) => world.tick >= t.tick - 24 && world.tick <= t.tick + 24) ? marks : undefined;
      donnie.draw(world, f);
      (globalThis as any).__dt = undefined;
      (globalThis as any).__MH_LOG = undefined;
      for (const t of TARGETS) {
        if (world.tick < t.tick - 24 || world.tick > t.tick + 40) continue;
        const man = t.man as Man;
        const m = world.men[man] as unknown as Record<string, unknown>;
        rows.push({ target: t, tick: world.tick, action: m.action, variant: m.variant, actionSince: m.actionSince, cut: m.cut, cutOf: m.cutOf, before: m.before ?? null, befores: m.befores ?? null, homing: m.homing ?? null,
          holdL: P(men[man].body.holds.L), holdR: P(men[man].body.holds.R), wristL: P(wristOf(man, "L")), wristR: P(wristOf(man, "R")), wristName: wristOf(man, "R")?.name ?? null, quatR: Q(wristOf(man, "R")), quatL: Q(wristOf(man, "L")),
          drawn: man === "Donnie" ? donnieAt(world.men.Donnie, world.tick, clockNumbers(config).tickHz / config.clock.puppetStepHz, (men.Donnie as unknown as { names: ReadonlySet<string> }).names) : null,
          until: m.actionUntil,
          things: world.things.list.filter((t) => /Donnie/.test(t.id) && /glass|cigar|cig/.test(t.id)).map((t) => ({ id: t.id, where: (t as unknown as { where?: string }).where, heldBy: (t as unknown as { heldBy?: unknown }).heldBy })),
          chain: ((): unknown[] => { const out: unknown[] = []; let o: THREE.Object3D | null = wristOf(man, "R"); for (let i = 0; o && i < 6; i++, o = o.parent) out.push({ name: o.name, local: o.quaternion.toArray(), world: Q(o), at: P(o) }); return out; })() });
      }
    }
    const raw: unknown[] = [];
    { const dm = men.Donnie as unknown as { pose(n: string, st: number): void; root: THREE.Object3D }; const hb = wristOf("Donnie", "R")!;
      for (const [n, a, b] of [["donnie.action.sip.2", 24, 33], ["donnie.action.lean-back.1", 0, 3]] as [string, number, number][]) for (let st = a; st <= b; st++) { dm.pose(n, st); dm.root?.updateMatrixWorld(true); hb.updateWorldMatrix(true, false); raw.push({ name: n, step: st, local: hb.quaternion.toArray(), world: Q(hb) }); } }
    writeFileSync(OUT.replace(".json", ".raw.json"), JSON.stringify({ raw, marks }));
    writeFileSync(OUT, JSON.stringify({ seed: SEED, tier: TIER, list: `${read.timed} (${read.said})`, lastTick: world.tick, warm: WARM, rows, logs }));
    console.log(`MENTURN seed ${SEED} ${TIER}: to tick ${world.tick}, ${rows.length} rows, ${logs.length} log rows`);
    sal.dispose?.();
    vince.dispose?.();
    donnie.dispose?.();
  }, 900000);
});
