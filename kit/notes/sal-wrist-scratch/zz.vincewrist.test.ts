// SCRATCH, never committed to tests/: the lead's B4857 (3). ONE trace, no code: what makes the longest step of
// Vince's left wrist in a night, by tick. The night is played as tests/men.wrists60 plays it (the list read, Vince
// and Donnie joined from the rough files, seated, their reaches made and registered, each drawn by his own drawAt
// on EVERY tick). A second Vince, joined and seated and never drawn, gives the clip alone (`pose(name, step)`).
// On each tick of SEED from LO to HI: his action, what was drawn (the going-over's share where there is one), his
// wrist's step in the room, the same step in his chest's own frame (the arm alone: the clip and the going-over),
// what his chest carried it (the look's turn of the shoulders and the breath), and the clip's own step.
import * as THREE from "three";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { registerReach } from "../src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.SEED ?? 2);
const LO = Number(process.env.LO ?? 0), HI = Number(process.env.HI ?? 0);
const SIDE = (process.env.SIDE ?? "L") as "L" | "R";
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);
const mm = (v: number): string => (v * 1000).toFixed(1);
const deg = (r: number): string => (r * 180 / Math.PI).toFixed(2);
const UP = new THREE.Vector3(0, 1, 0);
const v3 = (v: THREE.Vector3): string => `(${mm(v.x)}, ${mm(v.y)}, ${mm(v.z)})`;

interface Shown { now?: Record<string, unknown>; drawn?: Record<string, unknown>; face?: { shoulders?: { yaw?: number }; head?: { yaw?: number } } | null; order?: string[]; breathM?: number; sipOff?: number; reached?: Record<string, unknown> | null }
interface Drawer { root: THREE.Object3D; drawAt(world: World, tick: number): Shown; pose(name: string, step: number): void }

const said = (d: Record<string, unknown> | undefined): string => {
  if (!d) return "?";
  const parts = [`${String(d.name)} step ${String(d.step)}`];
  if (typeof d.mix === "number") parts.push(`mix ${(d.mix as number).toFixed(3)}`);
  const from = d.from as Record<string, unknown> | undefined;
  if (from) parts.push(`from [${said(from)}]`);
  const over = d.over as Record<string, unknown> | undefined;
  if (over) parts.push(`over [${String(over.name)} step ${String(over.step)}]`);
  if (d.ahead) parts.push(`ahead ${String(d.ahead)}`);
  const arm = d.arm as Record<string, unknown> | undefined;
  if (arm) parts.push(`arm ${String(arm.side)} in ${String(arm.name)} step ${String(arm.step)}`);
  return parts.join(", ");
};
const bone = (root: THREE.Object3D, name: string): THREE.Object3D => {
  let found: THREE.Object3D | undefined;
  root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === name) found = o; });
  if (!found) throw new Error(`no bone ${name}`);
  return found;
};

it("zz vincewrist", async () => {
  const read = await readTheList();
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  const rv = reachVince(vince, config), rd = reachDonnie(donnie, config);
  if (!rv || !rd) throw new Error("a man's reach was not made");
  const off = [registerReach(rv), registerReach(rd)];
  // The second Vince: the clip alone. Never drawn, no reach.
  const vb2 = await parseGlb(file("vince", "body"));
  const alone = joinVince({ config, body: vb2.scene, animations: vb2.animations, tier: "rough", head: null, lines } as never) as unknown as Drawer;
  seatVince(alone as never, config);
  const aloneHand = bone(alone.root, `hand_${SIDE}`);
  const clipAt = (name: string, step: number): THREE.Vector3 | null => {
    try { alone.pose(name, step); } catch { return null; }
    alone.root.updateMatrixWorld(true);
    return aloneHand.getWorldPosition(new THREE.Vector3());
  };

  const V = vince as unknown as Drawer, D = donnie as unknown as Drawer;
  const hand = bone(V.root, `hand_${SIDE}`), chest = bone(V.root, "chest");
  const out: string[] = [];
  out.push(`VW ${String(read.said).slice(0, 60)}; seed ${SEED}, hand_${SIDE}, ticks ${LO} to ${HI}; tickHz ${String((config as unknown as { tickHz?: number }).tickHz ?? "?")}`);
  const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const p = new THREE.Vector3(), c = new THREE.Vector3(), inChest = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  let wasP: THREE.Vector3 | null = null, wasC: THREE.Vector3 | null = null, wasIn: THREE.Vector3 | null = null, wasYaw = 0, wasFaceYaw = 0, wasBreath = 0;
  let most = { mm: 0, at: 0 };
  let wasDrawn = "";
  while (!world.game.over && world.tick < 400_000 && world.tick < Math.max(HI, 1) + 2) {
    night.engine.step(1);
    const shown = V.drawAt(world, world.tick);
    V.root.updateMatrixWorld(true);
    D.drawAt(world, world.tick);
    hand.getWorldPosition(p); chest.getWorldPosition(c);
    inChest.copy(p); chest.worldToLocal(inChest);
    // The chest's scale in the room, so that a step in its frame reads in the room's millimetres.
    const sc = chest.getWorldScale(new THREE.Vector3()).x;
    chest.getWorldQuaternion(q); e.setFromQuaternion(q, "YXZ");
    const yaw = e.y, faceYaw = shown.face?.shoulders?.yaw ?? 0, breath = shown.breathM ?? 0;
    const s = (world.men as unknown as Record<string, Record<string, unknown>>).Vince!;
    if (wasP && wasC && wasIn) {
      const step = p.distanceTo(wasP);
      if (step * 1000 > most.mm) most = { mm: step * 1000, at: world.tick };
      if (world.tick >= LO && world.tick <= HI && (step * 1000 >= 0.05 || process.env.EVERY === "1")) {
        const d = shown.drawn as Record<string, unknown> | undefined;
        const name = String(d?.name ?? ""), st = Number(d?.step ?? 0);
        const a = clipAt(name, st), b = st > 0 ? clipAt(name, st - 1) : null;
        const nowSaid = said(shown.drawn);
        // BY SUM, not drawn: this tick's turn of the look's shoulders taken back about his chest's place and the room's
        // upright, then this tick's change of the breath's rise taken off the height.
        const back = p.clone().sub(c).applyAxisAngle(UP, -(faceYaw - wasFaceYaw)).add(c);
        const noTurn = back.distanceTo(wasP);
        const noBreath = back.clone().setY(back.y - (breath - wasBreath)).distanceTo(wasP);
        const from = d?.from as Record<string, unknown> | undefined;
        const g0 = from ? clipAt(String(from.name), Number(from.step)) : null;
        const gap = g0 && a ? g0.distanceTo(a) : null;
        const reached = shown.reached as Record<string, unknown> | null | undefined;
        out.push(
          `VW tick ${world.tick} | action ${String(s.action)} variant ${String(s.variant)} since tick ${String(s.actionSince)}${s.cut ? ", a cut" : ""} | drawn ${nowSaid}${nowSaid === wasDrawn ? " (as the tick before)" : ""}`
          + ` | wrist ${v3(p)} step ${mm(step)} mm ${v3(p.clone().sub(wasP))}`
          + ` | in his chest's frame ${mm(inChest.distanceTo(wasIn) * sc)} mm`
          + ` | by sum, this tick's turn of the look taken back: ${mm(noTurn)} mm; and the breath's change: ${mm(noBreath)} mm`
          + ` | the gap, the wrist of [${from ? `${String(from.name)} step ${String(from.step)}` : "none"}] to the clip's step, both alone: ${gap === null ? "none" : `${mm(gap)} mm`}`
          + ` | his chest moved ${mm(c.distanceTo(wasC))} mm ${v3(c.clone().sub(wasC))}, its turn about the upright ${deg(yaw)} deg (${deg(yaw - wasYaw)} this tick)`
          + ` | the look's shoulders ${deg(faceYaw)} deg (${deg(faceYaw - wasFaceYaw)}), the breath ${mm(breath)} mm (${mm(breath - wasBreath)}), sipOff ${(shown.sipOff ?? 0).toFixed(3)}`
          + ` | the clip alone ${name} step ${st - 1} -> ${st}: ${a && b ? `${mm(a.distanceTo(b))} mm ${v3(a.clone().sub(b))}` : "no step before"}`
          + ` | reach ${reached ? JSON.stringify(reached).slice(0, 90) : "none"}`,
        );
        wasDrawn = nowSaid;
      } else wasDrawn = said(shown.drawn);
    }
    (wasP ??= new THREE.Vector3()).copy(p); (wasC ??= new THREE.Vector3()).copy(c); (wasIn ??= new THREE.Vector3()).copy(inChest);
    wasYaw = yaw; wasFaceYaw = faceYaw; wasBreath = breath;
  }
  out.push(`VW the longest step of hand_${SIDE} up to tick ${world.tick}: ${most.mm.toFixed(1)} mm at tick ${most.at}`);
  off.forEach((f) => f());
  console.log(out.join("\n"));
}, 600_000);
