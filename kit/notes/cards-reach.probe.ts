// WHAT A MAN'S CARD GOES INTO ON ITS WAY AND IN A HAND (the lead's ruling B1084 (3), Dec 5, 2026): a probe
// with no bar yet. It is no test of the game and is in no list of vite.config.ts.
// How it is run, from the repository's root (the copy is taken away after):
//   cp kit/notes/cards-reach.probe.ts tests/zz.reach.test.ts
//   SEEDS=2,5,9 npx vitest run --project unit tests/zz.reach.test.ts ; rm tests/zz.reach.test.ts
// It writes kit/notes/cards-reach.json (or the file named by OUT). No code of the game is changed.
//
// What it does. The nights of SEEDS (preset night.first, capture, the made-up player playing the player's
// moves; the sound's list read first as the page reads it, `readTheList`, so they are the page's nights: the
// lead's B1122) are stepped tick by tick on the rough tier; at every tick the three built men and the table
// are drawn as the page draws them (no browser, nothing rendered: the scene's own objects are read, as
// tests/table.fansteps.test.ts reads them). For every card of a man that at that tick
//   - is on its way between his row and his hand (`data.fanUp` a number, in the spot "fan" or "row"), or
//   - stands in his hand (the spot "fan", no way on it), or
//   - has left his hand on a path with its way still on it (`wayFromOf`),
// its four corners and its middle, as drawn (its row of the instanced mesh `every card`), are read against
//   - every glass, bottle (whiskey, beer), pile (banded stack, roll), bowl (peanut bowl) and the ashtray, as
//     drawn (its row of its kind's instanced mesh), as the kind's own solid (kinds.ts: a box, or a disc
//     about its upright axis; a roll about its long axis): how deep the point is inside, mm;
//   - the pads of the three men's hands other than the hand that holds the card (the card's own man's left):
//     a pad is a ball about the middle of the drawn skin of a finger's last bone (the vertices of the man's
//     skinned meshes that weigh most on index_3, middle_3, ring_3, little_3 or pinky_3, thumb_3 of hand L or
//     R), its radius the mean distance of those vertices from that middle; middle and radius are taken at the
//     first tick read and the middle then goes with the bone: how deep the point is inside, mm.
// A hit is one card at one tick with a point over INSIDE_M inside a thing. Counted by the card's man, by the
// state of the card (on its way, in the hand, on a path) and by the kind of the thing; the deepest of each
// with its tick, card, thing and what the man was doing. Points inside by any depth over 0 are counted too.
// "pad on the sheet" is the same pads read against the card's WHOLE sheet, not its five points: how far the
// pad's ball reaches through the sheet's plane within the card's outline (or past its edge), mm. A pad that
// only lies on a card reads its radius less the gap, so the depth here says how far the pad's MIDDLE is from
// the sheet, and a hit is a pad whose middle is nearer the sheet than its radius less INSIDE_M.
// STATED limits: a glass and a bowl are read as their solid outer disc (the hollow is counted as inside); a
// pad is read as a ball, not as its skin (the holds' builder reads pads vertex by vertex in his own tool,
// src/scenes/men/glassnight.tool.ts; nothing of his is called here); five points of a card are read, not its whole sheet.
import { appendFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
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
import { system as tableSystem } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";
import { wayFromOf } from "../src/scenes/table/cards";
import { hasKind, kindOf } from "../src/scenes/table/kinds";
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
  const cards = every! as THREE.InstancedMesh;
  return {
    root,
    cards,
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


const SEEDS = (process.env.SEEDS ?? "2,5,9").split(",").map((s) => Number(s.trim())).filter((n) => Number.isFinite(n));
const OUT = process.env.OUT ?? join(repo, "kit", "notes", "cards-reach.json");
/** A point this far inside a thing, or farther, is a hit, metres (the lead's B1066 (2b): "over 2 mm inside"). */
const INSIDE_M = 0.002;
const SOLIDS: Readonly<Record<string, string>> = { glass: "glass", whiskey_bottle: "bottle", beer_bottle: "bottle", stack: "pile", roll: "roll", peanut_bowl: "bowl", ashtray: "ashtray" };
const PAD_BONE = /^(index|middle|ring|little|pinky|thumb)_3_(L|R)$/;
type State = "on its way" | "in the hand" | "on a path";
const STATES: readonly State[] = ["on its way", "in the hand", "on a path"];
interface Worst {
  mm: number;
  seed: number;
  tick: number;
  card: string;
  thing: string;
  action: string;
  state: State;
  point: string;
}
interface Cell {
  /** Card-ticks with a point over INSIDE_M inside; with a point inside at all. */
  hits: number;
  touches: number;
  worst: Worst | null;
}
/** The card's points read; a pad on the sheet names "sheet". */
const POINTS = ["middle", "corner -x -z", "corner -x +z", "corner +x -z", "corner +x +z"] as const;

describe("what a man's card goes into on its way and in a hand (B1084 3): a probe", () => {
  it(`rough, the whole nights of seeds ${SEEDS.join(", ")}, the list read`, async () => {
    const read = await readTheList();
    const scene = await sceneOf();
    const size = kindOf("card").size;
    const local = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-size[0] / 2, 0, -size[2] / 2), new THREE.Vector3(-size[0] / 2, 0, size[2] / 2), new THREE.Vector3(size[0] / 2, 0, -size[2] / 2), new THREE.Vector3(size[0] / 2, 0, size[2] / 2)];
    // The men's finger pads, by man and hand: the vertices of a skinned mesh that weigh most on a last bone.
    interface Pad { man: Man; hand: "L" | "R"; name: string; mesh: THREE.SkinnedMesh; bone: THREE.Bone; verts: number[]; radius: number; inBone: THREE.Vector3 | null; at: THREE.Vector3 }
    const pads: Pad[] = [];
    for (const man of MEN) {
      const built = scene.root.getObjectByName(`${man.toLowerCase()}.built`);
      expect(built, `${man}'s built root`).toBeTruthy();
      built!.traverse((o) => {
        const mesh = o as THREE.SkinnedMesh;
        if (!mesh.isSkinnedMesh) return;
        const index = mesh.geometry.getAttribute("skinIndex");
        const weight = mesh.geometry.getAttribute("skinWeight");
        if (!index || !weight) return;
        const names = mesh.skeleton.bones.map((b) => b.name);
        const by = new Map<string, number[]>();
        for (let i = 0; i < index.count; i++) {
          let most = 0;
          for (let k = 1; k < 4; k++) if (weight.getComponent(i, k) > weight.getComponent(i, most)) most = k;
          const bone = names[index.getComponent(i, most)] ?? "";
          if (!PAD_BONE.test(bone)) continue;
          if (!by.has(bone)) by.set(bone, []);
          by.get(bone)!.push(i);
        }
        for (const [name, verts] of by) pads.push({ man, hand: name.endsWith("_L") ? "L" : "R", name, mesh, bone: mesh.skeleton.bones[names.indexOf(name)]!, verts, radius: 0, inBone: null, at: new THREE.Vector3() });
      });
    }
    for (const man of MEN) expect(pads.filter((x) => x.man === man).length, `${man}'s finger pads`).toBeGreaterThanOrEqual(8);
    const v = new THREE.Vector3();
    /**
     * Where the pads are drawn now. At the first call the pad's skin is put where the skeleton has it, its
     * middle and its radius taken, and the middle kept in the bone's own frame; after that the middle goes
     * with the bone (the skin of a last bone goes with that bone).
     */
    const placePads = (): void => {
      for (const pad of pads) {
        if (pad.inBone) {
          pad.at.copy(pad.inBone).applyMatrix4(pad.bone.matrixWorld);
          continue;
        }
        pad.at.set(0, 0, 0);
        for (const i of pad.verts) pad.at.add(pad.mesh.getVertexPosition(i, v).applyMatrix4(pad.mesh.matrixWorld));
        pad.at.multiplyScalar(1 / pad.verts.length);
        let sum = 0;
        for (const i of pad.verts) sum += pad.mesh.getVertexPosition(i, v).applyMatrix4(pad.mesh.matrixWorld).distanceTo(pad.at);
        pad.radius = sum / pad.verts.length;
        pad.inBone = pad.bone.worldToLocal(pad.at.clone());
      }
    };
    // The table's meshes of many (one a kind's shape, made when first drawn) hang where the cards' mesh hangs.
    const host = scene.cards.parent!;
    const solidsSeen: Record<string, number> = {};
    const began = Date.now();
    const cells = new Map<string, Cell>();
    const cellOf = (man: Man, state: State, kind: string): Cell => {
      const key = `${man}|${state}|${kind}`;
      let c = cells.get(key);
      if (!c) cells.set(key, (c = { hits: 0, touches: 0, worst: null }));
      return c;
    };
    const read1: Record<string, { ticks: number; cardTicks: Record<Man, Record<State, number>> }> = {};
    const m = new THREE.Matrix4();
    const at = new THREE.Vector3();
    const cardInv = new THREE.Matrix4();
    const p = new THREE.Vector3();
    try {
      for (const seed of SEEDS) {
        const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const world: World = night.engine.world;
        const cardTicks = Object.fromEntries(MEN.map((x) => [x, { "on its way": 0, "in the hand": 0, "on a path": 0 }])) as Record<Man, Record<State, number>>;
        let ticks = 0;
        for (let i = 0; i < 400000 && !world.game.over; i++) {
          night.engine.step(1);
          ticks += 1;
          if (ticks % 20000 === 0 && process.env.PROGRESS) appendFileSync(process.env.PROGRESS, `seed ${seed}: tick ${world.tick}, ${((Date.now() - began) / 1000).toFixed(0)} s\n`);
          // The cards asked about at this tick.
          const asked: { id: string; man: Man; state: State }[] = [];
          for (const t of world.things.list) {
            if (!t || t.kind !== "card" || t.where === "away") continue;
            const seat = String(t.data.seat);
            const from = t.data.path ? wayFromOf(t) : null;
            if (from) {
              const rider = (MEN as readonly string[]).includes(String(from.seat)) ? (from.seat as Man) : null;
              if (rider) asked.push({ id: t.id, man: rider, state: "on a path" });
              continue;
            }
            if (!(MEN as readonly string[]).includes(seat) || t.data.path || t.heldBy !== null) continue;
            const way = typeof t.data.fanUp === "number";
            if ((t.data.spot === "fan" || t.data.spot === "row") && way) asked.push({ id: t.id, man: seat as Man, state: "on its way" });
            else if (t.data.spot === "fan") asked.push({ id: t.id, man: seat as Man, state: "in the hand" });
          }
          if (asked.length === 0) continue;
          scene.draw(world, seed);
          scene.root.updateMatrixWorld(true);
          // The solids as drawn: the inverse of each one's drawn place, with its kind.
          const solids: { id: string; kind: string; group: string; inv: THREE.Matrix4 }[] = [];
          const byId = new Map(world.things.list.filter((x) => x && x.kind in SOLIDS && x.where !== "away").map((x) => [x.id, x]));
          for (const o of host.children) {
            const every = o as THREE.InstancedMesh;
            if (!every.isInstancedMesh || every === scene.cards || !every.visible || !Array.isArray(every.userData.rows)) continue;
            const rows = every.userData.rows as string[];
            for (let r = 0; r < every.count; r++) {
              const t = byId.get(rows[r] ?? "");
              if (!t || !hasKind(t.kind)) continue;
              every.getMatrixAt(r, m);
              m.premultiply(every.matrixWorld);
              if (!(Math.hypot(m.elements[4]!, m.elements[5]!, m.elements[6]!) > 0)) continue;
              solids.push({ id: t.id, kind: t.kind, group: SOLIDS[t.kind]!, inv: new THREE.Matrix4().copy(m).invert() });
            }
          }
          for (const kind of Object.keys(SOLIDS)) solidsSeen[kind] = Math.max(solidsSeen[kind] ?? 0, solids.filter((x) => x.kind === kind).length);
          placePads();
          const rows = scene.cards.userData.rows as string[];
          for (const card of asked) {
            const r = rows.indexOf(card.id);
            if (r < 0) continue;
            scene.cards.getMatrixAt(r, m);
            m.premultiply(scene.cards.matrixWorld);
            if (!(Math.hypot(m.elements[4]!, m.elements[5]!, m.elements[6]!) > 0)) continue;
            cardTicks[card.man][card.state] += 1;
            const action = String(world.men[card.man]?.action ?? "");
            // The deepest of this card's points in each thing's group at this tick.
            const deep = new Map<string, { mm: number; thing: string; point: string }>();
            const note = (group: string, depth: number, thing: string, point: string) => {
              const was = deep.get(group);
              if (!was || depth * 1000 > was.mm) deep.set(group, { mm: depth * 1000, thing, point });
            };
            for (let k = 0; k < local.length; k++) {
              at.copy(local[k]!).applyMatrix4(m);
              for (const s of solids) {
                p.copy(at).applyMatrix4(s.inv);
                const sz = kindOf(s.kind).size;
                let depth: number;
                if (kindOf(s.kind).shape === "disc") {
                  const upright = Math.abs(sz[0] - sz[2]) < 1e-9;
                  const radius = (upright ? sz[0] : sz[1]) / 2;
                  const half = (upright ? sz[1] : sz[0]) / 2;
                  const along = upright ? p.y : p.x;
                  const out = upright ? Math.hypot(p.x, p.z) : Math.hypot(p.y, p.z);
                  depth = Math.min(radius - out, half - Math.abs(along));
                } else depth = Math.min(sz[0] / 2 - Math.abs(p.x), sz[1] / 2 - Math.abs(p.y), sz[2] / 2 - Math.abs(p.z));
                if (depth > 0) note(s.group, depth, s.id, POINTS[k]!);
              }
              for (const pad of pads) {
                if (pad.man === card.man && pad.hand === "L") continue;
                const depth = pad.radius - pad.at.distanceTo(at);
                if (depth > 0) note("pad", depth, `${pad.man} ${pad.name}`, POINTS[k]!);
              }
            }
            // The pads against the card's whole sheet: from the pad's middle to the nearest point of the sheet.
            cardInv.copy(m).invert();
            for (const pad of pads) {
              if (pad.man === card.man && pad.hand === "L") continue;
              p.copy(pad.at).applyMatrix4(cardInv);
              const depth = pad.radius - Math.hypot(Math.max(Math.abs(p.x) - size[0] / 2, 0), p.y, Math.max(Math.abs(p.z) - size[2] / 2, 0));
              if (depth > 0) note("pad on the sheet", depth, `${pad.man} ${pad.name}`, "sheet");
            }
            for (const [group, d] of deep) {
              const c = cellOf(card.man, card.state, group);
              c.touches += 1;
              if (d.mm > INSIDE_M * 1000) c.hits += 1;
              if (!c.worst || d.mm > c.worst.mm) c.worst = { mm: Math.round(d.mm * 100) / 100, seed, tick: world.tick, card: card.id, thing: d.thing, action, state: card.state, point: d.point };
            }
          }
        }
        expect(world.game.over, `seed ${seed}: the night ends`).toBe(true);
        read1[String(seed)] = { ticks, cardTicks };
        for (const kind of ["glass", "whiskey_bottle", "stack", "peanut_bowl", "ashtray"]) expect(solidsSeen[kind] ?? 0, `seed ${seed}: drawn rows of the kind ${kind} were read`).toBeGreaterThan(0);
        console.log(`MEASURED rough, seed ${seed}, the list read: ${ticks} ticks; card-ticks read ${MEN.map((x) => `${x}: ${STATES.map((s) => `${s} ${cardTicks[x][s]}`).join(", ")}`).join("; ")}`);
      }
    } finally {
      scene.dispose();
    }
    const groups = ["glass", "bottle", "pile", "roll", "bowl", "ashtray", "pad", "pad on the sheet"];
    const table = MEN.flatMap((man) => STATES.flatMap((state) => groups.map((g) => ({ man, state, thing: g, ...(cells.get(`${man}|${state}|${g}`) ?? { hits: 0, touches: 0, worst: null }) }))));
    for (const man of MEN)
      for (const g of groups) {
        const rowsOf = table.filter((x) => x.man === man && x.thing === g);
        const hits = rowsOf.reduce((n, x) => n + x.hits, 0);
        const touches = rowsOf.reduce((n, x) => n + x.touches, 0);
        const worst = rowsOf.map((x) => x.worst).filter((x): x is Worst => x !== null).sort((a, b) => b.mm - a.mm)[0];
        console.log(`MEASURED rough, seeds ${SEEDS.join(", ")}, the list read: ${man}'s cards in a ${g}: over ${INSIDE_M * 1000} mm inside at ${hits} card-ticks (${STATES.map((s) => `${s} ${rowsOf.find((x) => x.state === s)!.hits}`).join(", ")}), inside at all at ${touches}${worst ? `; the deepest ${worst.mm.toFixed(1)} mm: seed ${worst.seed}, tick ${worst.tick}, ${worst.card} (${worst.state}, its ${worst.point}) in ${worst.thing}, ${man} doing "${worst.action}"` : ""}`);
      }
    writeFileSync(OUT, JSON.stringify({ what: "a man's card's four corners and middle against the glasses, bottles, piles, bowls, the ashtray and the men's finger pads other than the holding hand's, as drawn, at every tick the card is on its way, in a hand, or on a path out of a hand (kit/notes/cards-reach.probe.ts)", tier: "rough", preset: "night.first", seeds: SEEDS, night: "the sound's list read (the page's night)", listRead: read, insideMm: INSIDE_M * 1000, mostDrawnAtOneTick: solidsSeen, pads: pads.map((x) => ({ man: x.man, bone: x.name, vertices: x.verts.length, radiusMm: Math.round(x.radius * 10000) / 10 })), read: read1, table }, null, 2) + "\n");
    expect(Object.keys(read1).length).toBe(SEEDS.length);
  }, 1800000);
});
