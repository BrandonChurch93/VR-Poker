// THE PACE'S `before` IS READ ON THE POSE OF THE STEP BEFORE THE ACTION'S FIRST (the lead's B2452 (4) and B2500 (2),
// Dec 7, 2026: "the row first, seen failing on 554d35df (Vince, seed 1987, sip.1 from tick 103,108: no drawn
// shoulder step over 2 degrees on a step where the reader's answer stands at 0.00), on rough and on film; then the
// one reading made on the pose of the step before in both man.ts").
//
// What it reads: the night as the engine alone plays it (autoplay) WITH THE LIST READ (B810: its ticks are the
// page's), night.first, seed 1987, Vince joined from his body's and his head's files and drawn alone by his scene's
// own `drawAt`, his face drawn smooth (`stepped` false, what the page hands him), on every tick from 103,104 to
// 103,172: the rest before his sip.1 that begins on tick 103,108 and the sip's first 16 steps (his grab is on its
// step 12). On each tick two drawings: the one the page gets, and the same performance step drawn through
// `drawAt`'s `play`, which lays no pace (src/scenes/vince/built/man.ts: the pace is made where no face and no
// play is handed in): the look's turn of his shoulders as the faces' reader gives it on that pose, with the sip's
// bound and the sip's shares on it, called here THE READER'S ANSWER.
// THE BAR, the lead's, said here and not tuned toward: on a tick where the reader's answer stands at 0.00 degrees
// (within ZERO_DEG, on this tick and on the tick before it) the drawn shoulders' yaw has not stepped over
// STEP_DEG = 2 degrees from the tick before.
// The row names its premise and fails by name if the night has moved (the sip no longer begins on that tick).
// NOT what it reads: any other sip, seed or man; Donnie, whose man.ts holds the same line (his three nights read
// no drawn step over 2 degrees from it: the count of 6:03 AM MT, Dec 7, 1.50 degrees at the most); the steps on
// which `before` walks and the pace does not reach the drawing; his wrists (tests/men.wrists60).
//
// MEASURED before the mend, on 554d35df's bytes (src/scenes/vince/built/man.ts 3cb8c7b3; the trace of 6:00 AM MT,
// Dec 7): the reader's answer 0.00 on every step 0 to 10 of the sip; the pace's `before` read 0.00, -0.22, -0.52,
// -0.60, +0.91, -9.05, -6.55 on steps 0 to 6; the drawn shoulders 0.00 for five steps, -7.02 on tick 103,128,
// -4.27 on 103,132; his left hold 26.8 mm on 103,128 where the clip's own step is 36.7.
// THE CAUSE (src/scenes/vince/built/man.ts, the pace of 43bf70ba): `before`, the look's turn of the shoulders "as
// it stood on the step before the action's first, read as that step was drawn", was read on every drawing with
// his bones in the pose of the step being drawn. As the sip turns the mount the faces' reader answers for tick
// 103,107 on a pose that tick never had, and the pace drew the shoulders toward that answer.
// On 554d35df this row reads, rough and film alike: 64 ticks with the reader's answer at 0.00, 2 of them stepping
// over 2 degrees (tick 103,128: 0.00 -> -7.02; tick 103,132: -7.02 -> -4.27).
// THE MEND (src/scenes/vince/built/man.ts and src/scenes/donnie/built/man.ts, the one reading): the step before
// the action's first is posed, `before` is read, and the step being drawn is posed again.
// With the mend, rough and film alike: 0 of the 64, the largest step 0.00 degrees.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { registerReach } from "../src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const SIP_SINCE = 103_108;
const FROM = 103_104;
const STEPS = 16;
const STEP_DEG = 2;
const ZERO_DEG = 0.005;
const DEG = 180 / Math.PI;
const K = config.clock.tickHz / config.clock.puppetStepHz;

const read = async (tier: "rough" | "film"): Promise<void> => {
  const said = (await readTheList()) ? "the list read" : "SILENT LENGTHS (no list on this disk)";
  const file = (part: string): string => repoPath("public", "assets", "men", `vince-${part}.${tier}.glb`);
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const body = await parseGlb(file("body")), head = await parseGlb(file("head"));
  const man = joinVince({ config, body: body.scene, animations: body.animations, tier, head: headOf("Vince", tier, head.scene), lines } as never);
  seatVince(man, config);
  man.stepped = false;
  const reach = reachVince(man, config);
  if (reach) registerReach(reach);
  const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const TO = SIP_SINCE + STEPS * K;
  let drawnWas = NaN, readerWas = NaN, stood = 0, over = 0, most = 0, mostAt = "";
  const list: string[] = [];
  while (!world.game.over && world.tick < TO) {
    night.engine.step(1);
    const tick = world.tick;
    if (tick < FROM) continue;
    const s = world.men.Vince;
    // THE PREMISE: his sip.1 begins on tick 103,108 of this night.
    if (tick === SIP_SINCE) expect(`${s.action}.${s.variant} since ${s.actionSince}`, "the night has moved: find Vince's sip again and say so").toBe(`sip.1 since ${SIP_SINCE}`);
    const shown = man.drawAt(world, tick);
    const drawn = (shown.face?.shoulders.yaw ?? NaN) * DEG;
    const reader = shown.now.as === "PLAYS" ? (man.drawAt(world, tick, { play: { name: shown.now.name, step: shown.now.step } }).face?.shoulders.yaw ?? NaN) * DEG : NaN;
    if (Math.abs(reader) <= ZERO_DEG && Math.abs(readerWas) <= ZERO_DEG) {
      stood++;
      const step = Math.abs(drawn - drawnWas);
      const at = `tick ${tick}, ${s.action}.${s.variant} since ${s.actionSince}, ${shown.now.name} step ${shown.now.step}: drawn ${drawnWas.toFixed(2)} -> ${drawn.toFixed(2)} degrees, the reader's answer ${reader.toFixed(2)}`;
      if (step > most) { most = step; mostAt = at; }
      if (step > STEP_DEG) { over++; list.push(at); }
    }
    drawnWas = drawn;
    readerWas = reader;
  }
  expect(world.tick, "the night ended before the sip").toBe(TO);
  console.log(`MEASURED seed ${SEED} (night.first, ${said}), Vince alone, public/assets/men/vince-body.${tier}.glb and vince-head.${tier}.glb, his face smooth, ticks ${FROM} to ${TO}: ticks with the reader's answer standing at 0.00 degrees ${stood}; of them the drawn shoulders stepping over ${STEP_DEG} degrees ${over}; the largest ${most.toFixed(2)} degrees${mostAt ? ` (${mostAt})` : ""}${list.length ? `\n  ${list.join("\n  ")}` : ""}`);
  expect(stood, "ticks with the reader's answer at 0.00: the row's premise").toBeGreaterThanOrEqual(STEPS * K / 2);
  expect(list, `drawn steps of his shoulders over ${STEP_DEG} degrees where the reader's answer stands at 0.00`).toEqual([]);
};

describe("the pace's `before` is the look as it was drawn before the action's first step: Vince's sip.1 of seed 1987 from tick 103,108", () => {
  it("rough files: where the reader's answer stands at 0.00 degrees his drawn shoulders step 2 degrees at the most", async () => { await read("rough"); }, 120_000);
  it("film files: where the reader's answer stands at 0.00 degrees his drawn shoulders step 2 degrees at the most", async () => { await read("film"); }, 120_000);
});
