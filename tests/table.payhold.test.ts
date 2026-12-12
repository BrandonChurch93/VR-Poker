// A MAN'S PAYMENT BESIDE HIS TOP-UP LEAVES HIS PILE WITH HIS PAYING ACTION (the lead's B6728 (5) and B6759,
// Dec 11, 2026). The game says a man's top-up and his payment on one tick. Before this trial the table pushed
// the payment on that tick: it took the top-up's first stacks at his hand's stand-in point, stamped them by
// "top up", and they went to the pot before his paying action began. The table now holds the payment until his
// paying action has begun and the stacks it needs lie at rest on his piles (src/scenes/table/index.ts,
// `payWaiting`).
//
// One night (`night.first`, seed 1987, the made-up player playing the player's moves, the sound's list read first
// as the page reads it) is stepped in the world to tick 93,800 with the three built men of the rough tier
// built, so that their givers answer as on the page. Nothing is drawn. Every payment of a man that the game
// says on the tick of his top-up is read: each of its stacks' stamps.
//
// THE ROWS: of every such payment (1) every stack is read; (2) no stack is made at his hand; (3) no stack is
// stamped by "top up": each is stamped by a paying action of his; (4) no stack is stamped before that action
// began. PRINTED, no bar: the ticks from the game's tick to the stamp, and how each stack is drawn (by the
// hand's steps, alone, or as the world has it).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);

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


const SEED = 1987;
/** The night is read to this tick: its three payments of Vince's and Donnie's beside a top-up lie before it (MEASURED Dec 11, 2026). */
const TO = 93_800;
const PUSH = new Set(["ante", "bet", "call", "raise"]);
const PAYING = new Set(["ante", "call", "raise", "push a bet"]);
interface Row { id: string; first: number; action: string; since: number; fromHand: boolean; how: string; touch: number }
interface Pay { seat: string; kind: string; stacks: number; game: number; rows: Row[] }

describe("a man's payment beside his top-up leaves his pile with his paying action (B6728 (5), B6759)", () => {
  it(`rough, seed ${SEED} to tick ${TO}: of every payment the game says on the tick of his top-up no stack is made at his hand, none is stamped by "top up", none is stamped before its action began`, async () => {
    const read = await readTheList();
    const scene = await sceneOf();
    try {
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const pays: Pay[] = [];
      const seen = new Set<string>();
      while (!world.game.over && world.tick < TO) {
        n.engine.step(1);
        const said: readonly GameEvent[] = world.game.happenings;
        for (let i = 0; i < said.length; i++) {
          const e = said[i]!;
          if (e.kind !== "man_tops_up") continue;
          for (let j = i + 1; j < said.length; j++) {
            const p = said[j]!;
            if (p.kind === "ante_paid" && p.seat === e.man && p.stacks > 0) pays.push({ seat: e.man, kind: "ante", stacks: p.stacks, game: world.tick, rows: [] });
            else if (p.kind === "move" && p.seat === e.man && p.stacks > 0) pays.push({ seat: e.man, kind: p.move, stacks: p.stacks, game: world.tick, rows: [] });
            else if (p.kind === "keys_matched" && p.man === e.man && p.stacks > 0) pays.push({ seat: e.man, kind: "keys matched", stacks: p.stacks, game: world.tick, rows: [] });
            else continue;
            break;
          }
        }
        for (const t of world.things.list) {
          if (!t || t.kind !== "stack" || !t.data || typeof t.data.mvSeat !== "string" || !PUSH.has(String(t.data.mvKind)) || typeof t.data.mvSince !== "number") continue;
          const key = `${t.id}|${t.data.mvFirst}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const first = Number(t.data.mvFirst);
          const pay = pays.find((p) => p.seat === t.data.mvSeat && p.rows.length < p.stacks && first >= p.game - 1);
          if (!pay) continue;
          const on = stepsOnMove(world.things.list, t);
          pay.rows.push({ id: t.id, first, action: String(t.data.mvAction), since: Number(t.data.mvSince), fromHand: t.data.mvFromHand === true, how: !on ? "as the world has it" : on.alone ? "alone" : "by the hand's steps", touch: on && !on.alone ? on.steps.touch : -1 });
        }
      }
      for (const p of pays)
        console.log(
          `MEASURED rough, seed ${SEED}, ${p.seat}'s ${p.kind} of ${p.stacks} beside his top-up, the game's tick ${p.game}: ${p.rows.map((r) => `${r.id.replace("stack.", "")} stamped +${r.first - p.game} by "${r.action}" begun +${r.since - p.game}${r.fromHand ? ", made at his hand" : ""}, drawn ${r.how}${r.touch >= 0 ? `, touch +${r.touch - p.game}` : ""}`).join("; ") || "no stack read"}`,
        );
      console.log(`MEASURED rough, seed ${SEED}, ${read.timed}, to tick ${world.tick}: ${pays.length} payments beside a top-up, ${pays.reduce((s, p) => s + p.rows.length, 0)} stacks read of ${pays.reduce((s, p) => s + p.stacks, 0)}`);
      expect(pays.length, "payments beside a top-up read in this night").toBeGreaterThanOrEqual(3);
      const all = pays.flatMap((p) => p.rows.map((r) => ({ p, r })));
      const name = (x: { p: Pay; r: Row }) => `${x.p.seat}'s ${x.p.kind} at ${x.p.game}, ${x.r.id}, by "${x.r.action}"`;
      expect(pays.filter((p) => p.rows.length !== p.stacks).map((p) => `${p.seat}'s ${p.kind} at ${p.game}: ${p.rows.length} of ${p.stacks}`), "payments with a stack not read").toEqual([]);
      expect(all.filter((x) => x.r.fromHand).map(name), "stacks of a payment beside a top-up made at his hand").toEqual([]);
      expect(all.filter((x) => !PAYING.has(x.r.action)).map(name), "stacks of a payment beside a top-up not stamped by a paying action of his").toEqual([]);
      expect(all.filter((x) => x.r.first < x.r.since).map(name), "stacks of a payment beside a top-up stamped before their action began").toEqual([]);
    } finally {
      scene.dispose();
    }
  }, 120_000);
});
