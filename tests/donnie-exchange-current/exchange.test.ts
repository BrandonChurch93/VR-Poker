// B14306. The current list-read night, not a replacement for the historical
// B10652 timing or its synthetic joins. No writes to a man, the gate or the clock.
import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers } from "../../src/core/config";
import type { Pose, World } from "../../src/core/world";
import type { BuiltDonnie } from "../../src/scenes/donnie/built/man";
import { ownDrawnAt, SWAP, SWAP_HALVES } from "../../src/scenes/donnie/built/played";
import { SIP_HOLD } from "../../src/scenes/donnie/hold";
import { FACE_BACK_DEGREES, faceToSeat, fanHoldOf, holdsGlassAt } from "../../src/scenes/men/holds";
import { BAR_MM, seatThree, type Tier } from "../../src/scenes/men/nightwrists.tool";
import { fanCardPose } from "../../src/scenes/table/cards";
import { salSipGlassPose } from "../../src/scenes/table/glass";
import { qTurn } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { readTheList } from "../../src/sound/testing/listread";

const clock = clockNumbers();
const k = clock.tickHz / clock.puppetStepHz;
const cases = [
  { seed: 3, swap: 14216, pick: 14260, start: 14328, variant: 1, steps: 34, grab: 5, back: 28 },
  { seed: 2, swap: 46332, pick: 46332, start: 46444, variant: 2, steps: 38, grab: 6, back: 31 },
];
type Window = typeof cases[number];
const point = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
const turn = (o: THREE.Object3D) => o.getWorldQuaternion(new THREE.Quaternion());
const pose = (o: THREE.Object3D): Pose => ({ p: point(o).toArray(), q: turn(o).toArray() });

async function checkBody(tier: Tier, sample: Window, frames: World[]) {
  const { seed, swap, start, steps, variant, grab, back } = sample;
  const seated = await seatThree(tier, true);
  try {
    const man = seated.men.Donnie as BuiltDonnie;
    const { L, R } = seated.bones.Donnie;
    const sip = "donnie.action.sip." + (variant + 1);
    expect(man.head?.root.parent).toBe(man.body.mount);
    expect(man.standInHead?.parent).toBeNull();
    expect(seated.steps[sip]).toBe(steps);
    // Each half step repeats the incoming file index, with a 50% blend on the first read.
    const exchange = Array.from({ length: seated.steps[SWAP] }, (_, step) =>
      SWAP_HALVES.includes(step) ? [{ step, half: true }, { step, half: false }] : [{ step, half: false }],
    ).flat();
    expect(exchange.length * k).toBe(start - swap);
    const read = (w: World) => {
      const { now, drawn } = man.drawAt(w, w.tick);
      man.root.updateMatrixWorld(true);
      expect(drawn).toEqual(now);
      expect(now).toEqual(ownDrawnAt(w.men.Donnie, w.tick, k));
      return {
        now, left: point(L), right: point(R), head: turn(man.body.mount),
        hold: pose(man.body.holds.R), fan: fanHoldOf("Donnie", pose(man.body.holds.L)),
        carried: holdsGlassAt("Donnie", now, seated.steps[now.name]),
      };
    };
    const forward: ReturnType<typeof read>[] = [];
    let wrist = 0, head = 0, least = 180, lifted = 0;
    let pickup: Pose | undefined;
    const carried: number[] = [];
    for (const w of frames) {
      const t = w.tick;
      const f = read(w);
      const prev = forward.at(-1);
      if (prev) {
        wrist = Math.max(wrist, 1000 * f.left.distanceTo(prev.left), 1000 * f.right.distanceTo(prev.right));
        head = Math.max(head, f.head.angleTo(prev.head));
      }
      for (let n = 1; n <= 5; n++) for (let i = 0; i < n; i++) {
        const card = fanCardPose(f.fan, i, n);
        least = Math.min(least, faceToSeat(card.p, qTurn(card.q, [0, 1, 0])).degrees);
      }
      if (t >= swap && t < start) {
        const { step, half } = exchange[Math.floor((t - swap) / k)];
        expect(f.now).toMatchObject({ name: SWAP, as: "PLAYS", step });
        if (half) expect(f.now).toMatchObject({ mix: 0.5, from: { name: SWAP, step: step - 1 } });
        else if (SWAP_HALVES.includes(step)) expect(f.now.mix).not.toBe(0.5);
      }
      if (f.carried) carried.push(t);
      if (t >= start && t < start + steps * k) {
        const step = Math.floor((t - start) / k);
        expect(f.now).toMatchObject({ name: sip, as: "PLAYS", step });
        if (step >= grab && step <= grab + 2) {
          const glass = w.things.list.find(g => g.id === "glass.Donnie")!;
          expect(f.now.from).toBeUndefined();
          pickup ??= f.hold;
          const shown = salSipGlassPose(f.hold, pickup, glass, TABLE.feltY);
          if (step === grab) expect(shown.p).toEqual(glass.p);
          else {
            expect(shown.p[1]).toBeGreaterThan(glass.p[1]);
            lifted++;
          }
        }
      }
      forward.push(f);
    }
    expect(lifted).toBe(2 * k);
    expect(carried).toEqual(Array.from({ length: (back - grab - 1) * k }, (_, i) => start + (grab + 1) * k + i));
    const down = carried.at(-1)! + 1;
    const sounds = frames.at(-1)!.sound.events.filter(e =>
      e.action === "play" && e.source === "seat:Donnie" && e.id === "glass.down_felt" && e.tick >= swap);
    expect(sounds.map(e => e.tick)).toEqual([down]);
    expect(wrist).toBeLessThanOrEqual(BAR_MM);
    expect(head).toBeLessThanOrEqual(0.30);
    expect(least).toBeGreaterThanOrEqual(FACE_BACK_DEGREES);
    for (let i = frames.length - 1; i >= 0; i--) expect(read(frames[i])).toEqual(forward[i]);
    console.log({ seed, tier, swap, start, down, wrist, head, least, seeks: frames.length });
  } finally {
    seated.leave();
  }
}

for (const sample of cases) {
  const { seed, swap, pick, start, steps, variant } = sample;
  it(`seed ${seed}: the natural sip picked ${pick === swap ? "at the start of" : "inside"} the exchange waits for the last step on both bodies`, async () => {
    await readTheList();
    const { engine } = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const w = engine.world as World;
    const end = start + steps * k;
    const frames: World[] = [];
    let draw = -1;
    // One night per seed. Retain only the two boundary steps and the exchange and sip between them.
    while (w.tick < end + k && !w.game.over) {
      engine.step(1);
      for (const e of w.game.happenings) if (e.kind === "cards_swapped" && e.seat === "Donnie" && e.count > 0) draw = e.tick;
      if (w.tick >= swap - k) frames.push(structuredClone(w));
    }
    expect(w.tick).toBe(end + k);
    const ask = frames[0].men.Donnie;
    expect(ask).toMatchObject({ action: "ask for cards", actionUntil: swap });
    expect(draw).toBeGreaterThanOrEqual(ask.actionSince - k);
    expect(draw).toBeLessThanOrEqual(ask.actionSince);
    for (const frame of frames) {
      const { tick, men: { Donnie: s } } = frame;
      if (tick >= swap && tick < start) expect(s).toMatchObject({ action: "idle", actionSince: swap });
      if (tick >= pick && tick < start) {
        expect(s.heldBusiness).toMatchObject({ action: "sip", at: pick, until: pick + SIP_HOLD.steps * k });
      } else expect(s.heldBusiness).toBeUndefined();
      if (tick >= start && tick < end) expect(s).toMatchObject({ action: "sip", variant, actionSince: start, actionUntil: end });
      if (tick >= end) expect(s).toMatchObject({ action: "idle", actionSince: end });
    }
    for (const tier of ["rough", "film"] as const) await checkBody(tier, sample, frames);
  }, 120_000);
}
