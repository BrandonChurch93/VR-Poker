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

describe("probe: a night's written text with and without the span keys (B5523 (3))", () => {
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
    const { createHash } = await import("node:crypto");
    const hMen = createHash("sha256"), hMenBare = createHash("sha256"), hWorld = createHash("sha256"), hWorldBare = createHash("sha256");
    const KEY = /,"span":-?[0-9.eE+-]+/g;
    let menChars = 0, menBareChars = 0, worldChars = 0, worldBareChars = 0, keysMen = 0, keysWorld = 0, worldTexts = 0, ticks = 0;
    const WORLD_EVERY = Number(process.env.ST_WORLD_EVERY ?? 4);
    for (let i = 0; i < STOP && !world.game.over; i++) {
      n.engine.step(1);
      ticks++;
      const t = JSON.stringify(world.men);
      const bare = t.replace(KEY, "");
      keysMen += (t.match(KEY) ?? []).length;
      menChars += t.length; menBareChars += bare.length;
      hMen.update(t); hMenBare.update(bare);
      if (world.tick % WORLD_EVERY === 0) {
        const w = JSON.stringify(world);
        const wb = w.replace(KEY, "");
        keysWorld += (w.match(KEY) ?? []).length;
        worldChars += w.length; worldBareChars += wb.length; worldTexts++;
        hWorld.update(w); hWorldBare.update(wb);
      }
    }
    const out = { head: process.env.ST_HEAD ?? "", seed: SEED, list: `${read.timed} (${read.said})`, lastTick: world.tick, ticks,
      men: { texts: ticks, chars: menChars, sha256: hMen.digest("hex"), spanKeys: keysMen, bareChars: menBareChars, bareSha256: hMenBare.digest("hex") },
      world: { every: WORLD_EVERY, texts: worldTexts, chars: worldChars, sha256: hWorld.digest("hex"), spanKeys: keysWorld, bareChars: worldBareChars, bareSha256: hWorldBare.digest("hex") } };
    writeFileSync(OUT, JSON.stringify(out, null, 1));
    console.log(`SPANTEXT ${JSON.stringify(out)}`);
    sal.dispose?.();
    vince.dispose?.();
    donnie.dispose?.();
  }, 900000);
});
