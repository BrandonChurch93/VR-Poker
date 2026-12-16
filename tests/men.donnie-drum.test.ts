// F1.44: on the same ticks as the existing table.fingertap marks. No row of speech.
import { beforeAll, expect, it } from "vitest";
import { SkinnedMesh, Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import type { BuiltDonnie } from "../src/scenes/donnie/built/man";
import { SWAP } from "../src/scenes/donnie/built/played";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { actionMarks } from "../src/scenes/sal/puppet/api";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";

const k = config.clock.tickHz / config.clock.puppetStepHz;
// The actual pad skin, not the bone origin or an unskinned mesh's bounding box.
function padsOf(man: BuiltDonnie) {
  const pads: [SkinnedMesh, number, number][] = [];
  man.root.traverse(o => {
    const mesh = o as SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const { skinIndex: id, skinWeight: weight } = mesh.geometry.attributes;
    for (let i = 0; i < id.count; i++) {
      let j = 0;
      for (let n = 1; n < 4; n++) if (weight.getComponent(i, n) > weight.getComponent(i, j)) j = n;
      const b = mesh.skeleton.bones[id.getComponent(i, j)].name;
      if (/^(index|middle|ring|pinky|thumb)_\d_R$|^hand_R$/.test(b))
        pads.push([mesh, i, b === "index_3_R" ? 0 : b === "middle_3_R" ? 1 : 2]);
    }
  });
  const v = new Vector3();
  const size = kindOf("roll").size;
  return (roll?: Thing) => {
    const low = [Infinity, Infinity, Infinity];
    let room = Infinity;
    for (const [mesh, i, f] of pads) {
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
      const r = Math.hypot(v.x, v.z);
      if (r <= TABLE.radius) low[f] = Math.min(low[f], 1000 * (v.y - TABLE.feltY - (r > TABLE.feltRadius ? TABLE.railRise : 0)));
      if (roll) room = Math.min(room, 1000 * Math.max(Math.abs(v.x - roll.p[0]) - size[0]/2,
        Math.hypot(v.y - roll.p[1], v.z - roll.p[2]) - size[1]/2));
    }
    return { low, room };
  };
}

beforeAll(async () => { await readTheList(); }, 60_000);
it.each(["rough", "film"] as const)("Donnie: both fingers alternate on the six live marks, then release (%s)", async tier => {
  const seats = await seatThree(tier);
  try {
    const man = seats.men.Donnie as unknown as BuiltDonnie;
    const pads = padsOf(man);
    const { engine } = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
    const w = engine.world, s = w.men.Donnie;
    while (w.tick < 12000 && s.action !== "drum the rail") engine.step(1);
    expect(s.action).toBe("drum the rail");
    const marks = actionMarks(w, "Donnie").filter(m => m.mark === "knock").map(m => m.tick);
    expect(marks).toHaveLength(6);
    const fingers = man.bones.filter(b => /^(index|middle)_1_R$/.test(b.name));
    const other = man.bones.filter(b => !fingers.includes(b));
    const pose = () => fingers.flatMap(b => b.quaternion.toArray());
    const rest = () => other.flatMap(b => [...b.position.toArray(), ...b.quaternion.toArray()]);
    const difference = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    const start = s.actionSince, end = s.actionUntil;
    const saved: World = JSON.parse(JSON.stringify(w));
    const positions = new Map<number, number[]>();
    const gaps: number[] = [];
    for (let t = start; t < end; t++) {
      while (w.tick < t) engine.step(1);
      expect(s.action).toBe("drum the rail");
      const before = JSON.stringify(s);
      const shown = man.drawAt(w, t), both = pose(), others = rest(), gap = pads().low;
      expect(Math.min(...gap)).toBeGreaterThanOrEqual(-0.01);
      if ((t - start) % k !== 0) expect(difference(both, positions.get(t - 1)!)).toBeLessThan(1e-10);
      positions.set(t, both);
      const n = marks.indexOf(t);
      if (n !== -1) {
        expect(gap[n % 2]).toBeLessThan(2);
        expect(gap[1 - n % 2]).toBeGreaterThan(8);
        gaps.push(gap[n % 2]);
      }
      // Bench pose of the same clip and step: every other bone, both wrists and the face unchanged.
      const bare = man.drawAt(w, t, { play: shown.drawn, face: shown.face });
      expect(difference(rest(), others)).toBeLessThan(1e-10);
      expect(bare.face).toEqual(shown.face);
      if (t === start || t >= end - k) expect(difference(pose(), both)).toBeLessThan(1e-10);
      expect(JSON.stringify(s)).toBe(before);
    }
    expect(gaps).toHaveLength(6);
    console.log(tier, "six knock ticks", marks, "pad gaps (mm)", gaps.map(n => +n.toFixed(3)));
    engine.step(1);
    expect(man.drawAt(w, end).order).not.toContain("drum");
    // A fresh read in reverse on the same quiet action, not a history-dependent oscillator.
    for (const t of marks.slice().reverse()) {
      man.drawAt(saved, t);
      const value = pose();
      man.drawAt(saved, start);
      man.drawAt(saved, t);
      expect(pose()).toEqual(value);
    }
    // A real row starting between puppet steps takes priority even if already off the face.
    saved.talk.speaking.push({ speaker: "Donnie", lineId: "F1.31", what: "sound", startTick: marks[0] + 1,
      endTick: marks[1], cutTick: null, momentId: null });
    for (const t of [marks[0] + 1, marks[1], marks[5]]) expect(man.drawAt(saved, t).order).not.toContain("drum");
  } finally {
    seats.leave();
    manDispose(seats);
  }
}, 90_000);

function manDispose(seats: Awaited<ReturnType<typeof seatThree>>) {
  for (const man of Object.values(seats.men)) (man as unknown as BuiltDonnie).dispose?.();
}

it("over the swap return: a tap on leather, no hand inside the money roll and no wrist displacement", async () => {
  const { engine } = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const w = engine.world;
  const samples: { tap: number; snapshot: World }[] = [];
  // Early in the swap: his hand is already home. Later: still over the roll.
  for (const start of [26516, 31344]) {
    engine.step(start - w.tick);
    expect(w.men.Donnie.action).toBe("drum the rail");
    const tap = actionMarks(w, "Donnie")[0].tick;
    for (; w.tick <= tap + 2*k; engine.step(k)) samples.push({ tap, snapshot: JSON.parse(JSON.stringify(w)) });
  }
  for (const tier of ["rough", "film"] as const) {
    const seats = await seatThree(tier, false);
    try {
      const man = seats.men.Donnie as unknown as BuiltDonnie, pads = padsOf(man);
      const wrist = seats.bones.Donnie.R;
      let last: Vector3 | undefined;
      for (const { tap, snapshot } of samples) {
        const t = snapshot.tick, shown = man.drawAt(snapshot, t);
        const roll = snapshot.things.list.find(o => o.id === "roll.Donnie.0")!;
        expect(roll.q).toEqual([0, 0, 0, 1]);
        const { low, room } = pads(roll);
        expect(room).toBeGreaterThan(0);
        expect(Math.min(...low)).toBeGreaterThanOrEqual(0);
        if (t === tap) {
          expect(shown.drawn.from?.name).toBe(SWAP);
          expect(low[0]).toBeLessThan(2);
          expect(low[1]).toBeGreaterThan(8);
        }
        const point = wrist.getWorldPosition(new Vector3());
        if (last && t > tap - 2*k) expect(point.distanceTo(last)).toBeLessThan(.06);
        last = point;
        // Giving that hand another job must suppress the overlay. Read the
        // same base blend again and compare its wrist to the drumming one.
        const state = snapshot.men.Donnie;
        state.carried = [{ what: "roll", hand: "R", from: [...roll.p] }];
        expect(man.drawAt(snapshot, t).order).not.toContain("drum");
        expect(wrist.getWorldPosition(new Vector3()).distanceTo(point)).toBeLessThan(1e-10);
        state.carried = [];
      }
    } finally {
      seats.leave();
      manDispose(seats);
    }
  }
}, 120_000);
