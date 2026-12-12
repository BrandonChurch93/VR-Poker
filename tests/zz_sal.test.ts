// zz_sal: a reading tool of table_builder_twenty's (the lead's B6785 (1)). One night stepped in the world alone, the
// three built men's givers registered as in zz_gap. It prints Sal's action, variant, begin, end and queue on every
// tick they change over a span, the game's happenings of the span, and the stamp of one stack. No bar is read.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { hasGiver } from "../src/scenes/table/handsteps";
import { writeFileSync } from "node:fs";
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

const SEED = Number(process.env.ZZ_SEED ?? 1987);
const FROM = Number(process.env.ZZ_FROM ?? 63120);
const TO = Number(process.env.ZZ_TO ?? 63262);
const STACK = String(process.env.ZZ_STACK ?? "stack.Sal.22");
const OUT = String(process.env.ZZ_OUT ?? "/dev/shm/b6759/sal.out.txt");

describe("zz sal", () => {
  it("Sal's actions over a span, tick by tick", async () => {
    const began = Date.now();
    const read = await readTheList();
    const scene = await sceneOf();
    try {
      const out: string[] = [];
      out.push(`ZZA givers: ${MEN.map((m) => `${m} ${hasGiver(m)}`).join(", ")}; the list: ${read.timed}; seed ${SEED}, ticks ${FROM} to ${TO}, stack ${STACK}`);
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      let lastMan = "";
      let lastStamp = "";
      while (!world.game.over && world.tick < TO) {
        n.engine.step(1);
        const tick = world.tick;
        if (tick < FROM) continue;
        for (const e of world.game.happenings) {
          const x = e as unknown as Record<string, unknown>;
          out.push(`ZZE tick ${tick} game ${String(x.kind)}${x.seat !== undefined ? ` seat ${String(x.seat)}` : ""}${x.man !== undefined ? ` man ${String(x.man)}` : ""}${x.move !== undefined ? ` move ${String(x.move)}` : ""}${x.stacks !== undefined ? ` stacks ${String(x.stacks)}` : ""}`);
        }
        const s = world.men.Sal;
        const man = `"${s.action}" variant ${s.variant} since ${s.actionSince} until ${s.actionUntil} busyUntil ${s.busyUntil} args ${JSON.stringify(s.args)} queue ${JSON.stringify((s as unknown as { queue?: unknown }).queue ?? null)}`;
        if (man !== lastMan) { out.push(`ZZA tick ${tick} Sal ${man}`); lastMan = man; }
        const t = world.things.list.find((q) => q && q.id === STACK);
        const d = t ? t.data : null;
        const stamp = !t || !d ? "no such thing" : `where ${t.where} path ${String(d.path)} spot ${String(d.spot)} mvKind ${String(d.mvKind)} first ${String(d.mvFirst)} action ${String(d.mvAction)} since ${String(d.mvSince)} known ${String(d.mvKnown)} cut ${String(d.mvCut)} alone ${String(d.mvAlone)}`;
        if (stamp !== lastStamp) { out.push(`ZZT tick ${tick} ${STACK} ${stamp}`); lastStamp = stamp; }
        const w = world.things.waitingPay;
        if (w && w.length > 0 && tick % 4 === 0) out.push(`ZZW tick ${tick} waiting ${JSON.stringify(w)}`);
      }
      out.push(`ZZA END tick ${world.tick}; ${Math.round((Date.now() - began) / 1000)} s on the clock`);
      writeFileSync(OUT, out.join("\n") + "\n");
      expect(world.tick).toBeGreaterThanOrEqual(TO);
    } finally {
      scene.dispose();
    }
  }, 120_000);
});
