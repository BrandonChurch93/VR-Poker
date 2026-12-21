import { createHash } from "node:crypto";
import { Vector3 } from "three";
import { beforeAll, expect, it } from "vitest";
import { createEngine } from "../../src/core/engine";
import { scriptedSource } from "../../src/core/inputs";
import { makeSystems } from "../../src/core/systems";
import { stillInputs, type Thing, type Vec3, type World } from "../../src/core/world";
import { marksOf } from "../../src/scenes/sal/puppet/api";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { KEYS_ACTION, keysSideOf } from "../../src/scenes/sal/built/keys";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { STEPS } from "../../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";
import { placeOf } from "../../src/sound/places";
import { createSoundSystem } from "../../src/sound/system";
import { readTheList } from "../../src/sound/testing/listread";
import { LOSE_H1, shortBrokeConfig } from "../helpers/keys-decks";

const keys = (w: World) => w.things.list.find(t => t.kind === "keys")!;
const cues = (w: World, lost: number) => w.sound.events.filter(e => e.action === "play" && e.id === "keys.handle" && e.tick >= lost);
const mm = (a: Vec3, b: Vec3) => 1000 * Math.hypot(...a.map((x,i) => x - b[i]));
const hash = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex");

// No scene or hand giver while logging. Stop just past the mark; no night ending.
function play(cancel: boolean) {
  const cfg = shortBrokeConfig();
  const { systems } = makeSystems({ config: cfg, playerByHands: false, stackedDeck: () => LOSE_H1 });
  const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems, autoplay: true });
  const w = engine.world, ring = keys(w);
  let lost = -1, grab = -1, since = -1, moved = -1, nod = -1;
  let from: Vec3 = [...ring.p];
  const frames: World[] = [];
  while (!w.game.over && w.tick < 18000 && (grab < 0 || w.tick < grab + 8)) {
    engine.step();
    for (const e of w.game.happenings) {
      if (e.kind === "keys_offered") {
        w.hands.autoplay = false;
        engine.setSource(scriptedSource([{ tick: w.tick + 10, presses: ['move:{"do":"stake_keys"}'] }], cfg));
      }
      if (e.kind === "keys_staked") w.hands.autoplay = true;
      if (e.kind === "keys_lost") { lost = w.tick; from = [...ring.p]; }
    }
    if (lost < 0) continue;
    if (moved < 0 && mm(from, ring.p) > .001) moved = w.tick;
    const sal = w.men.Sal;
    if (since < 0 && sal.action === KEYS_ACTION) {
      since = sal.actionSince;
      grab = marksOf(sal, "Sal").find(m => m.mark === "grab")!.tick;
    }
    if (since < 0) continue;
    if (cancel && w.tick === since + 3) sal.inbox.push({ action: "nod", must: true });
    if (nod < 0 && sal.action === "nod") nod = w.tick;
    if (w.tick >= grab - 1 && w.tick <= grab) frames.push(structuredClone(w));
  }
  const rows = cues(w, lost);
  console.info("B16336", JSON.stringify({cancel, lost, since, grab, moved, nod, from, end:w.tick, rows,
    stamp:frames.map(f => keys(f).data), nonPosition:hash({...w,sound:{events:w.sound.events.map(e => rows.includes(e) ? {...e,at:null} : e)}})}));
  expect(lost).toBeGreaterThan(0);
  expect(since).toBeGreaterThan(lost);
  expect(w.tick).toBe(grab + 8);
  expect(ring.owner).toBe("Sal");
  return { frames, rows, moved, grab, nod, cfg, ctx:engine.ctx, from };
}

let run: ReturnType<typeof play>;
beforeAll(async () => { await readTheList(); run = play(false); }, 120000);

it("puts the sole existing cue on the first moving ring under the drawn hold on both tiers", async () => {
  const { frames, rows, moved, grab, from, cfg } = run;
  expect(rows.map(e => [e.tick,e.source])).toEqual([[grab,"seat:Sal"]]);
  expect(moved).toBe(grab);
  for (const tier of ["rough","film"] as const) {
    const man = await joinFromDisk(tier, { stepped:false });
    seatSal(man,cfg);
    const off = registerSalHandSteps(man,cfg);
    try {
      for (const f of frames) {
        const t = keys(f);
        man.drawAt(f,f.tick);
        man.root.updateMatrixWorld(true);
        const hold = man.body.holds[keysSideOf(from)].getWorldPosition(new Vector3()).toArray() as Vec3;
        const shown = drawnOnMove(f,t,f.tick);
        const p = shown?.p ?? t.p;
        const seat = placeOf("seat:Sal",f,cfg)!;
        console.info("contact",JSON.stringify({tier,tick:f.tick,part:shown?.part,p,hold,seat,
          touch:stepsOnMove(f.things.list,t)?.steps.touch,handMm:mm(p,hold),motionMm:mm(p,from),
          seatMm:mm(p,seat),cueMm:mm(p,rows[0].at!),worldMm:mm(p,t.p)}));
        expect.soft(mm(p,hold)).toBeLessThanOrEqual(1000 * STEPS.touchMostM);
        if (f.tick === grab) {
          expect.soft(shown?.part).toBe("rides");
          expect.soft(stepsOnMove(f.things.list,t)?.steps.touch).toBe(grab-1);
          expect.soft(mm(p,from)).toBeGreaterThan(.001);
          expect.soft(mm(p,seat)).toBeGreaterThan(100);
          expect.soft(rows[0].at).toEqual(p);
        } else expect.soft(mm(p,from)).toBeLessThan(.001);
      }
    } finally { off(); }
  }
}, 120000);

it("a must-order before touch sends the ring alone without a pickup sound", () => {
  const { rows, nod, grab, frames } = play(true);
  expect(nod).toBeGreaterThan(0);
  expect(nod).toBeLessThan(grab);
  expect(keys(frames[1]).data.mvKind).not.toBe("keys");
  expect(rows).toEqual([]);
}, 120000);

// Keep the mark payable in these damaged snapshots. It must retain stock
// placement, never projecting an abandoned or older reach onto the sound.
const damage: Record<string,(t:Thing)=>void> = {
  interrupted: t => { t.data.mvCut = run.grab - 1; },
  stale: t => { t.data.mvSince = Number(t.data.mvSince) - 1; },
  alone: t => { t.data.mvAlone = true; },
  unstamped: t => { delete t.data.mvSeat; },
  unowned: t => { t.owner = null; },
  malformed: t => { t.data.mvFx = NaN; },
};
for (const [name,change] of Object.entries(damage)) it(name + ": existing mark keeps the seat", () => {
  const w = structuredClone(run.frames[1]);
  change(keys(w));
  const seat = placeOf("seat:Sal",w,run.cfg);
  createSoundSystem({gameSounds:false}).step(w,stillInputs(w.tick,run.cfg),w.tick,run.ctx);
  expect(cues(w,w.tick).map(e => [e.source,e.at])).toEqual([["seat:Sal",seat]]);
});
