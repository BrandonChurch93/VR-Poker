// Scratch read, no source changed, judges nothing. Words: kit/notes/sal2/WORDS.b6070-take-length.md and its addendum (pushed before this ran). Env HV_SEED.
// Row (a)'s two halves as tests/scene.sal.keys-part.test.ts reads them (touch and let go from the table's steps of his hand; grab and release from marksOf), on one night.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { marksOf } from "../src/scenes/sal/puppet/api";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
const seed = Number(process.env.HV_SEED ?? 11);
const ACTION = "take the keys";
it.skipIf(!builtOnDisk("rough"))(`row (a)'s two halves, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const keysOf = (): Thing => (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
  const shown = (kind: string) => (world.game.happenings as unknown as { kind: string }[]).some((h) => h.kind === kind);
  let lost = -1;
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (shown("keys_lost")) { lost = world.tick; break; } }
  let since = -1, until = -1, grab = -1, release = -1, first = -1, touch = -1, letGo = -1, alone = false, asked = false;
  const acts: string[] = []; let was = "";
  for (let i = 0; i < 240 && !world.game.over; i++) {
    const k = keysOf();
    const sal = world.men.Sal!;
    const now = `${sal.action} ${sal.actionSince - lost} to ${sal.actionUntil - lost}`;
    if (now !== was) { acts.push(now); was = now; }
    if (since < 0 && sal.action === ACTION) {
      since = sal.actionSince; until = sal.actionUntil;
      const marks = marksOf(sal, "Sal");
      grab = marks.find((m) => m.mark === "grab")?.tick ?? -1;
      release = marks.find((m) => m.mark === "release")?.tick ?? -1;
    }
    if (first < 0 && k.data.mvSeat === "Sal" && k.data.mvKind === "keys") first = Number(k.data.mvFirst);
    if (first >= 0 && !asked && typeof k.data.mvSince === "number") {
      asked = true;
      const on = stepsOnMove(world.things.list as Thing[], k);
      if (on) { alone = on.alone === true; touch = on.steps.touch; letGo = on.steps.letGo; }
    }
    night.engine.step(1);
  }
  off(); forgetNoSteps();
  const a = (t: number) => (t < 0 || since < 0 ? "none" : String(t - since));
  console.log(`HV seed ${seed} keys_lost shown at ${lost}; the take ${since - lost} to ${until - lost} after it (${until - since} ticks); the move's first tick at age ${a(first)}; touch at age ${a(touch)}, let go at age ${a(letGo)}, alone ${String(alone)}; grab mark at age ${a(grab)}, release mark at age ${a(release)}; first half ${touch < 0 || grab < 0 ? "not read" : `${Math.abs(touch - grab)} ticks apart: ${Math.abs(touch - grab) <= 4 ? "held" : "BROKEN"}`}; second half ${letGo < 0 || release < 0 ? "not read" : `${Math.abs(letGo - release)} ticks apart: ${Math.abs(letGo - release) <= 4 ? "held" : "BROKEN"}`}`);
  console.log(`HV seed ${seed} his actions over 240 ticks after keys_lost: ${acts.join("; ")}`);
}, 300_000);
