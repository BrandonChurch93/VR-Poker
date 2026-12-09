// SCRATCH, never committed (needs yaw_hook.py laid in man.ts): the shoulders' yaw of his body's last step as the
// cardOnWay statement asks it (man.ts: `shouldersYawAt(faceWorld, "Sal", faceTick - gone, c, seat, numbers)`, the
// step's tick asked of the world and the seat of the tick drawn), against the same asked of the world as it stood
// on the step (kept here by the scratch alone), on every off-step tick of his in a night.
//   NOW:   the tick's world, the tick's seat (what the statement asks);
//   WORLD: the step's world, the tick's seat (the world's seam alone);
//   STEP:  the step's world, the step's seat (the yaw as the look had it on his step).
import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { shouldersYawAt } from "../src/scenes/men/lookhold";
import { seatSal } from "../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

type Rec = { tick: number; faceTick: number; gone: number; play: boolean; heldForSip: boolean; on: boolean; world: never; seat: never; numbers: never; c: never };
const DEG = 180 / Math.PI;
const SEEDS = (process.env.SEEDS ?? "2,1987,3").split(",").map(Number);
const TIER = (process.env.TIER ?? "rough") as "film" | "rough";
const PRESET = process.env.PRESET ?? "night.first";
describe(`yawstep ${PRESET} ${TIER}`, () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, async () => {
      await readTheList();
      const man = await joinFromDisk(TIER, { stepped: false });
      seatSal(man, config);
      const unreg = registerSalHandSteps(man, config);
      const night = startNight({ preset: PRESET, seed, mode: "capture", autoplay: true });
      const world = night.engine.world;
      let rec: Rec | null = null;
      (globalThis as unknown as { __zzYaw?: (r: Rec) => void }).__zzYaw = (r) => { rec = r; };
      let step: { tick: number; faceTick: number; world: never; seat: never } | null = null;
      let ticks = 0, off = 0, noRec = 0, noStep = 0, acts = 0, onAll = 0, turned = 0, turnedActs = 0, mostNow = 0, moved = 0;
      let lastNow = NaN;
      // THE CONTROL, so that a 0 is not a blind 0: his own row in the two worlds, the two seats, and the yaw asked of the step BEFORE's world.
      let rowDiffers = 0, seatDiffers = 0, ctlAny = 0, ctlMost = 0, ctlRead = 0;
      let before: { world: never; seat: never } | null = null;
      // [count over 0, count over 1e-9 rad, greatest rad, its tick] for: acts NOW-WORLD, acts NOW-STEP, all off-step NOW-WORLD, all off-step NOW-STEP
      const sums = [0, 1, 2, 3].map(() => ({ any: 0, over: 0, most: 0, at: -1 }));
      const lines: string[] = [];
      const take = (i: number, d: number, tick: number): void => {
        const a = Math.abs(d);
        if (a > 0) sums[i].any++;
        if (a > 1e-9) sums[i].over++;
        if (a > sums[i].most) { sums[i].most = a; sums[i].at = tick; }
      };
      const t0 = Date.now();
      while (!world.game.over && world.tick < Number(process.env.TO ?? 600_000)) {
        night.engine.step(1);
        rec = null;
        man.drawAt(world, world.tick);
        ticks++;
        const r = rec as Rec | null;
        if (!r) { noRec++; continue; }
        if (r.gone === 0) { before = step ? { world: step.world, seat: step.seat } : null; step = { tick: r.tick, faceTick: r.faceTick, world: structuredClone(r.world), seat: structuredClone(r.seat) }; continue; }
        off++;
        if (!step || step.tick !== r.tick - r.gone) { noStep++; continue; }
        const acting = r.on && !r.play && !r.heldForSip;
        if (r.on) onAll++;
        if (acting) acts++;
        const now = shouldersYawAt(r.world, "Sal", Math.max(0, r.faceTick - r.gone), r.c, r.seat, r.numbers);
        const byWorld = shouldersYawAt(step.world, "Sal", step.faceTick, r.c, r.seat, r.numbers);
        const byStep = shouldersYawAt(step.world, "Sal", step.faceTick, r.c, step.seat, r.numbers);
        if (JSON.stringify((r.world as { men: { Sal: unknown } }).men.Sal) !== JSON.stringify((step.world as { men: { Sal: unknown } }).men.Sal)) rowDiffers++;
        if (JSON.stringify(r.seat) !== JSON.stringify(step.seat)) seatDiffers++;
        if (before) { ctlRead++; const ctl = Math.abs(now - shouldersYawAt(before.world, "Sal", step.faceTick, r.c, before.seat, r.numbers)); if (ctl > 0) ctlAny++; if (ctl > ctlMost) ctlMost = ctl; }
        if (now !== 0) turned++;
        if (acting && now !== 0) turnedActs++;
        if (Math.abs(now) > mostNow) mostNow = Math.abs(now);
        if (r.gone > 1 && now !== lastNow) moved++;
        lastNow = now;
        take(2, now - byWorld, r.tick);
        take(3, now - byStep, r.tick);
        if (acting) {
          take(0, now - byWorld, r.tick);
          take(1, now - byStep, r.tick);
          if (Math.abs(now - byWorld) > 1e-9 || Math.abs(now - byStep) > 1e-9) {
            if (lines.length < 60) lines.push(`YAWSTEP seed ${seed} tick ${r.tick}, ${r.gone} after his step, ${world.men.Sal.action}#${world.men.Sal.variant}: NOW ${(now * DEG).toFixed(4)} deg, WORLD ${(byWorld * DEG).toFixed(4)} deg, STEP ${(byStep * DEG).toFixed(4)} deg; lookSince ${String(world.men.Sal.lookSince)} lookAt ${String(world.men.Sal.lookAt)}`);
          }
        }
      }
      const say = (i: number, name: string): string => `${name}: differs at all on ${sums[i].any}, by over 1e-9 rad on ${sums[i].over}, greatest ${(sums[i].most * DEG).toFixed(6)} deg${sums[i].at < 0 ? "" : ` at tick ${sums[i].at}`}`;
      console.log(
        [
          `YAWSTEP ${PRESET}, ${TIER}, seed ${seed}: ${ticks} ticks drawn in ${((Date.now() - t0) / 1000).toFixed(1)} s (the game over: ${world.game.over}); draws with no record ${noRec}; off-step ticks ${off}, of them with no step kept ${noStep}; a card of his on its way on ${onAll}; the statement acts on ${acts}. The yaw it asks is not 0 on ${turned} off-step ticks (${turnedActs} where it acts), its greatest ${(mostNow * DEG).toFixed(3)} deg; it differs from the off-step tick before of the same step on ${moved}.`,
          `YAWSTEP seed ${seed} where the statement acts, ${say(0, "the tick's world against the step's world, the tick's seat")}`,
          `YAWSTEP seed ${seed} where the statement acts, ${say(1, "the tick's world and seat against the step's world and seat")}`,
          `YAWSTEP seed ${seed} every off-step tick, ${say(2, "the tick's world against the step's world, the tick's seat")}`,
          `YAWSTEP seed ${seed} every off-step tick, ${say(3, "the tick's world and seat against the step's world and seat")}`,
          `YAWSTEP seed ${seed} THE CONTROL: his own row of the tick's world differs from the step's on ${rowDiffers} off-step ticks; the seat differs on ${seatDiffers}; the yaw asked of the world and seat of the step BEFORE his last differs from NOW on ${ctlAny} of ${ctlRead}, greatest ${(ctlMost * DEG).toFixed(4)} deg.`,
          ...lines,
        ].join("\n"),
      );
      delete (globalThis as unknown as { __zzYaw?: unknown }).__zzYaw;
      unreg();
      man.dispose();
    }, 1_800_000);
  }
});
