import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Thing, type Vec3 } from "../src/core/world";
import { GLASS_ID } from "../src/scenes/table/glasshold";
import { makeThing } from "../src/scenes/table/things";
import { createSound } from "../src/sound/index";
import { sounding } from "../src/sound/log";
import { placeOf } from "../src/sound/places";
import { stepGlassDown } from "../src/sound/system";
import { FakeAudio, FakePanner } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";
// @ts-expect-error plain JavaScript capture mixer
import { voicesOf } from "../tools/lib/mixer.mjs";

const id = "glass.down_felt";
const clock = clockNumbers();
const k = Math.round(clock.tickHz / clock.puppetStepHz);
const context = (): Ctx => ({ config, clock, random: createRandom(config.seed) });
// Each man's first sip, as pinned by sound.sipdown.test.ts. The imposed return
// positions differ on every axis from the pickup, the seat and the layout.
const sips = {
  Sal: { back: 45, steps: 63, at: [0.141, 0.813, -0.312] },
  Vince: { back: 39, steps: 51, at: [-0.264, 0.827, -0.073] },
  Donnie: { back: 29, steps: 36, at: [0.306, 0.808, -0.122] },
} satisfies Record<string, { back: number; steps: number; at: Vec3 }>;
type Man = keyof typeof sips;

function sip(man: Man, onReturn: (glass: Thing) => void, cutBeforeLift = false) {
  const world = emptyWorld(config, config.seed, "live");
  const ctx = context();
  const glass = makeThing(world.things, "glass", [0.07, 0.79, -0.18], {
    id: GLASS_ID[man], owner: man, data: { on: "felt", fill: 0.5 },
  });
  const start = 40;
  const back = start + sips[man].back * k;
  const state = world.men[man];
  Object.assign(state, { action: "sip", variant: 0, args: [], actionSince: start, actionUntil: start + sips[man].steps * k });
  for (world.tick = start; world.tick <= back; world.tick++) {
    if (cutBeforeLift && world.tick === start + k) Object.assign(state, { action: "idle", actionSince: world.tick, actionUntil: world.tick });
    if (world.tick === back) onReturn(glass);
    stepGlassDown(world, ctx);
  }
  stepGlassDown(world, ctx);
  return { world, glass, back, rows: world.sound.events };
}

describe("B16125: a drawn set-down belongs to the seat but sounds at the glass", () => {
  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    it(`${man}: snapshots the current glass in the log, live panner and capture voice`, async () => {
      const at = sips[man].at;
      const { world, glass, back, rows } = sip(man, (g) => { g.p = [...at]; });
      const source = `seat:${man}`;
      const old = emptyWorld(config, config.seed, "live");
      old.tick = back;
      const seatRow = sounding(old, context(), { id, source, force: TUNING.plainForce });
      expect(seatRow?.at).not.toEqual(at);
      expect(rows).toStrictEqual([{ ...seatRow, at }]);
      expect(rows[0]!.at).not.toBe(glass.p);
      glass.p.fill(0);
      expect(rows[0]!.at).toEqual(at);
      const { voices } = voicesOf(rows, world.tick);
      expect(voices[0].changes).toEqual([{ tick: back, gain: rows[0]!.gain, at }]);

      const audio = new FakeAudio();
      const site = madeUpSite({ sounds: [id] });
      const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
      await sound.prepare();
      const { loader, player } = sound.parts();
      if (!loader || !player) throw new Error("Missing live player");
      await loader.idle();
      await player.resume();
      const before = audio.made.length;
      player.sync(world);
      const pan = audio.made.slice(before).find((n): n is FakePanner => n instanceof FakePanner);
      expect(pan?.at).toEqual(at);
      glass.p[0] = 0.31;
      world.tick++;
      audio.advance(1 / clock.tickHz);
      player.sync(world);
      expect(pan?.at).toEqual(at);
    });

    it(`${man}: a missing or invalid return point uses the seat, never partial coordinates`, () => {
      for (const p of [undefined, [1, 2], [NaN, 2, 3], [1, Infinity, 3], [1, 2, -Infinity]]) {
        const { world, rows, back } = sip(man, (glass) => { Object.assign(glass, { p }); });
        const source = `seat:${man}`;
        expect(rows).toHaveLength(1);
        expect(rows[0]).toMatchObject({ id, source, tick: back, at: placeOf(source, world, config) });
      }
    });

    it(`${man}: no set-down before lift or when taken or tipped`, () => {
      expect(sip(man, () => {}, true).rows).toEqual([]);
      expect(sip(man, (g) => { g.where = "hand"; g.heldBy = "left"; }).rows).toEqual([]);
      expect(sip(man, (g) => { g.q = [1, 0, 0, 0]; }).rows).toEqual([]);
    });
  }
});
