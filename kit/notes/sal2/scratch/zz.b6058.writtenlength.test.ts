// Scratch row, no source changed, in no list of the repo. Words: kit/notes/sal2/WORDS.b6058-6-writtenlength.md (pushed before this ran). Env WL_SEED.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import type { World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { actionOf } from "../src/scenes/sal/puppet/actions";
import { marksOf } from "../src/scenes/sal/puppet/api";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.WL_SEED ?? 11);
const ACTION = "take the keys";
it.skipIf(!builtOnDisk("rough"))(`the take plays its written length, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const written = Math.round(actionOf(ACTION).seconds([]) * clockNumbers(config).tickHz);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string; tick?: number }[];
  let lost = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); const h = hs().find((x) => x.kind === "keys_lost"); if (h) { lost = h.tick ?? world.tick; break; } }
  let since = -1, until = -1, grab = -1, release = -1, before = "";
  let was = "";
  for (let i = 0; i < 400 && since < 0; i++) {
    const s = world.men.Sal!;
    const now = `${s.action} ${s.actionSince - lost} to ${s.actionUntil - lost}`;
    if (now !== was) { if (s.action !== ACTION) before = now; was = now; }
    if (s.action === ACTION) {
      since = s.actionSince; until = s.actionUntil;
      const marks = marksOf(s, "Sal");
      grab = marks.find((m) => m.mark === "grab")?.tick ?? -1;
      release = marks.find((m) => m.mark === "release")?.tick ?? -1;
    } else night.engine.step(1);
  }
  off();
  console.log(`WL seed ${seed} keys_lost at ${lost}; written ${written} ticks; the take ${since - lost} to ${until - lost} after it: ${until - since} ticks; grab at age ${grab - since}, release at age ${release - since}; written marks at ages ${Math.round(0.4 * written)} and ${Math.round(0.8 * written)}; his action before it: ${before}`);
  expect(lost, "keys_lost was said").toBeGreaterThan(0);
  expect(since, '(1) the dealer did "take the keys" after keys_lost').toBeGreaterThanOrEqual(lost);
  expect(until - since, "(2) the world names the action for its written length").toBe(written);
  expect(grab - since, "(3) the grab mark falls where the written length puts it").toBe(Math.round(0.4 * written));
  expect(release - since, "(3) and the release mark").toBe(Math.round(0.8 * written));
}, 300_000);
