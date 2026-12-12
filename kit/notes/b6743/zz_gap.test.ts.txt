// zz_gap: a reading tool of table_builder_twenty's (the lead's B6743 (6)), never committed under tests/ on a code branch.
// It is copied to tests/zz_gap.test.ts beside a detached checkout of the joined line and run once, one process.
// A SUM, nothing drawn to a picture: whole nights are stepped in the world alone with the three built men's givers
// registered, and for every stack a man's hand pushes (a stamp of an ante, bet, call or raise) it reads
//   the tick the world's way ends (the first tick after the stamp's first tick with no way left on the thing), and
//   the tick the drawn way ends (the first tick the table's own drawnOnMove says "landed" or gives the thing back to
//   the world), with the touch and the let go of the steps it is drawn by.
// The gap is the drawn end less the world's end. No bar is read; nothing here is red or green but that it ran.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { hasGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { bakeSalHoldTracks } from "../src/scenes/sal/built/handsteps";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];

/** The three built men and the table of the rough tier, built into one root as the page builds them. */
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
    // The table's own group: its instanced meshes and the objects of the things that have one are its children.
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

const PUSH = new Set(["ante", "bet", "call", "raise"]);
const NIGHTS = String(process.env.ZZ_NIGHTS ?? "1987:200000,2:200000").split(",").filter(Boolean).map((s) => ({ seed: Number(s.split(":")[0]), to: Number(s.split(":")[1]) }));
/** The tool stops itself after this many seconds on the clock and says so. */
const STOP_S = Number(process.env.ZZ_STOP_S ?? 240);
interface Rec { seed: number; id: string; seat: string; kind: string; first: number; nth: number; of: number; fromHand: boolean; action: string; since: number; known: number; touch: number; letGo: number; alone: boolean; how: string; worldEnd: number; drawnEnd: number; rode: number; hidden: number; rides0: number; goes0: number; }

describe("zz gap", () => {
  it("the world's end and the drawn end of every stack a man's hand pushes, whole nights", async () => {
    const began = Date.now();
    const read = await readTheList(); // the sound's list read first, as the page reads it and as tests/table.loosesteps does
    const scene = await sceneOf();
    try {
      const out: string[] = [];
      out.push(`ZZG givers: ${MEN.map((m) => `${m} ${hasGiver(m)}`).join(", ")}; the list: ${read.timed} (${read.said})`);
      const all: Rec[] = [];
      let stopped = "";
      for (const night of NIGHTS) {
        const n = startNight({ preset: "night.first", seed: night.seed, mode: "capture", autoplay: true });
        const world: World = n.engine.world;
        const open = new Map<string, Rec>();
        while (!world.game.over && world.tick < night.to) {
          if ((Date.now() - began) / 1000 > STOP_S) { stopped = `STOPPED at ${STOP_S} s on the clock: seed ${night.seed} at tick ${world.tick}`; break; }
          n.engine.step(1);
          const tick = world.tick;
          for (const t of world.things.list) {
            if (!t || t.kind !== "stack" || !t.data || typeof t.data.mvSeat !== "string" || !PUSH.has(String(t.data.mvKind))) continue;
            const key = `${t.id}|${t.data.mvFirst}`;
            let r = open.get(key);
            if (!r) {
              if (Number(t.data.mvFirst) < tick - 1) continue; // a stamp already seen and closed
              r = { seed: night.seed, id: t.id, seat: String(t.data.mvSeat), kind: String(t.data.mvKind), first: Number(t.data.mvFirst), nth: Number(t.data.mvNth), of: Number(t.data.mvOf), fromHand: t.data.mvFromHand === true, action: "", since: -1, known: -1, touch: -1, letGo: -1, alone: false, how: "", worldEnd: -1, drawnEnd: -1, rode: 0, hidden: 0, rides0: -1, goes0: -1 };
              open.set(key, r);
              all.push(r);
            }
            if (r.worldEnd < 0 && t.data.path !== true && tick > r.first) r.worldEnd = tick;
            if (r.drawnEnd >= 0) continue;
            if (typeof t.data.mvSince !== "number") { if (t.data.mvFromHand === true) r.hidden++; continue; } // his action is not written yet
            if (r.known < 0) { r.action = String(t.data.mvAction); r.since = Number(t.data.mvSince); r.known = Number(t.data.mvKnown); }
            if (r.how === "") {
              const on = stepsOnMove(world.things.list, t);
              r.how = !on ? "world" : on.alone ? "alone" : "steps";
              if (on && !on.alone) { r.touch = on.steps.touch; r.letGo = on.steps.letGo; }
              r.alone = !!on && on.alone === true;
            }
            const d = drawnOnMove(world, t, tick);
            if (d === null || d.part === "landed") { r.drawnEnd = tick; continue; }
            if (d.part === "rides") { r.rode++; if (r.rides0 < 0) r.rides0 = tick; }
            if (d.part === "goes" && r.goes0 < 0) r.goes0 = tick;
            if (d.hidden) r.hidden++;
          }
          if (open.size > 400) for (const [k, r] of open) if (r.worldEnd >= 0 && r.drawnEnd >= 0) open.delete(k);
        }
        out.push(`ZZG END seed ${night.seed} tick ${world.tick}; over ${world.game.over}; ${((Date.now() - began) / 1000).toFixed(0)} s on the clock`);
        if (stopped) { out.push(`ZZG ${stopped}`); break; }
      }
      for (const r of all) out.push(`ZZM seed ${r.seed} ${r.id} ${r.seat} ${r.kind} ${r.nth + 1}/${r.of} first ${r.first} by "${r.action}" since ${r.since} known ${r.known} ${r.how}${r.fromHand ? " fromHand" : ""} touch ${r.touch < 0 ? "-" : r.touch - r.first} letGo ${r.letGo < 0 ? "-" : r.letGo - r.first} drawn rides from ${r.rides0 < 0 ? "-" : r.rides0 - r.first} goes from ${r.goes0 < 0 ? "-" : r.goes0 - r.first} worldEnd ${r.worldEnd < 0 ? "-" : r.worldEnd - r.first} drawnEnd ${r.drawnEnd < 0 ? "-" : r.drawnEnd - r.first} gap ${r.worldEnd < 0 || r.drawnEnd < 0 ? "-" : r.drawnEnd - r.worldEnd} rode ${r.rode} hidden ${r.hidden}`);
      const med = (a: number[]) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]! : NaN);
      const line = (name: string, rs: Rec[]) => {
        const whole = rs.filter((r) => r.worldEnd >= 0 && r.drawnEnd >= 0);
        const steps = whole.filter((r) => r.how === "steps");
        const gaps = steps.map((r) => r.drawnEnd - r.worldEnd);
        const lone = whole.filter((r) => r.how === "alone").map((r) => r.drawnEnd - r.worldEnd);
        const rodeAt = steps.filter((r) => r.rides0 >= 0);
        const before = rodeAt.filter((r) => r.worldEnd <= r.rides0);
        const by = before.map((r) => r.rides0 - r.worldEnd);
        const span = (a: number[]) => (a.length ? `least ${Math.min(...a)} middle ${med(a)} most ${Math.max(...a)}` : "none");
        out.push(`ZZS ${name}: stacks ${rs.length}, both ends read ${whole.length}; drawn by steps ${rs.filter((r) => r.how === "steps").length}, alone ${rs.filter((r) => r.how === "alone").length}, as the world has it ${rs.filter((r) => r.how === "world").length}, action never written ${rs.filter((r) => r.how === "").length}; made at his hand ${rs.filter((r) => r.fromHand).length}; gap (drawn end less world's end, ticks) of those by steps: ${span(gaps)}; of those alone: ${span(lone)}; world's end after the stamp's first tick: ${span(whole.map((r) => r.worldEnd - r.first))}; of those by steps that rode, the world's end is at or before the first tick drawn riding on ${before.length} of ${rodeAt.length}${by.length ? `, by ${span(by)} ticks` : ""}`);
      };
      for (const seed of [...new Set(all.map((r) => r.seed))]) {
        for (const seat of MEN) line(`seed ${seed} ${seat}`, all.filter((r) => r.seed === seed && r.seat === seat));
        line(`seed ${seed} by an action not the kind's own`, all.filter((r) => r.seed === seed && r.action !== "" && r.action !== r.kind));
      }
      line("all", all);
      (await import("node:fs")).writeFileSync(process.env.ZZ_OUT ?? "/tmp/zz_gap.txt", out.join("\n") + "\n");
      for (const l of out.filter((l) => !l.startsWith("ZZM"))) console.log(l);
    } finally {
      scene.dispose();
      (read as { restore?: () => void }).restore?.();
    }
  }, 290000);
});
