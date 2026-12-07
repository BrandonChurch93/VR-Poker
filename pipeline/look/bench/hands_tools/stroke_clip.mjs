#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/stroke_clip.mjs --out <folder> --name <file name without .mp4> [--tier rough] [--thing stack.You.0] [--to "0.44,0"] [--preset hand.before-draw] [--seed 1987] [--before 30] [--after 150] [--every 1]
// The page's own code in live play (mouse hands), the bound's flag asked in the page's address (?handsBound=1), as
// stroke_stills.mjs plays it: the pointer is put on a thing of his own, the button is pressed and held, the pointer
// is put on a place of the far felt, the hand waits, the button comes up and the last stroke sends the thing.
// ONE CLIP from the eyes, a frame for every `every` ticks (60 / every frames a second, so the clip runs at the game's
// own speed), from `before` ticks before the button comes up to `after` ticks after it; nothing of the page changed, hidden or moved,
// nothing written on the picture. Beside it <name>.mp4.record.json: the commit, and what was read tick by tick (the
// wrist's steps, the tick of the let-go, the place the hands' slice named, where the thing came to lie).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const out = resolve(a.flag("out", "out/work/stroke_clip"));
const name = a.flag("name", "sent");
const tier = a.flag("tier", "rough");
const thing = a.flag("thing", "stack.You.0");
const to = a.flag("to", "0.44,0").split(",").map(Number);
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", "1987"));
const BEFORE = Number(a.flag("before", "30"));
const AFTER = Number(a.flag("after", "150"));
const EVERY = Math.max(1, Math.round(Number(a.flag("every", "1"))));
const feltY = JSON.parse(readFileSync(resolve(root, "config/showcase.json"), "utf8")).seat.tableHeightM;
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(out, { recursive: true });
const frames = resolve(out, `.frames_${name}`);
rmSync(frames, { recursive: true, force: true });
mkdirSync(frames, { recursive: true });
const query = { mode: "live", preset, handsBound: "1" };

let code = 0;
const page = await openPage({ width: 1280, height: 720, tier, seed, query });
try {
  // the hand takes the thing and waits with it over the far place
  const set = await page.page.evaluate(async ({ thing, to, feltY }) => {
    const v = window.vrPoker;
    await v.ready;
    v.sit();
    const settle = (most) => {
      let ticks = 0, last = null;
      for (; ticks < most; ticks++) {
        const w = v.step(1);
        const now = [...w.hands.left.wrist.p, ...w.hands.right.wrist.p];
        const still = last && now.every((n, i) => Math.abs(n - last[i]) < 1e-6);
        last = now;
        if (ticks > 60 && still) break;
      }
      return ticks;
    };
    const t0 = settle(600);
    const at = v.state().things.list.find((t) => t.id === thing);
    if (!at) return { error: `no thing ${thing}` };
    const lay = [...at.p];
    const xy = v.mouseAt(lay);
    v.mouse({ type: "move", x: xy[0], y: xy[1] });
    const t1 = settle(600);
    v.mouse({ type: "down" });
    const t2 = settle(600);
    const place = [to[0], feltY, to[1]];
    const far = v.mouseAt(place);
    v.mouse({ type: "move", x: far[0], y: far[1] });
    const t3 = settle(900);
    const w0 = v.state();
    const side = w0.hands.left.holds === thing ? "left" : w0.hands.right.holds === thing ? "right" : null;
    if (!side) return { error: `the thing is in no hand after the wait (left ${w0.hands.left.holds}, right ${w0.hands.right.holds})` };
    return { side, lay, place, pointer: far, settledAfter: [t0, t1, t2, t3], kind: at.kind };
  }, { thing, to, feltY });
  if (set.error) throw new Error(set.error);
  const rows = [];
  let frame = 0;
  const began = Date.now();
  for (let i = -BEFORE; i <= AFTER; i += EVERY) {
    // the ticks i .. i + EVERY - 1 are stepped, the button let up before the first tick after the wait (tick 1); the frame is of the last of them
    const r = await page.page.evaluate(({ thing, side, from, n }) => {
      const v = window.vrPoker;
      const read = [];
      for (let k = 0; k < n; k++) {
        if (from + k === 1) v.mouse({ type: "up" });
        const before = [...v.state().hands[side].wrist.p];
        const w = v.step(1);
        const t = w.things.list.find((x) => x.id === thing);
        const named = w.hands.more && w.hands.more[side] ? w.hands.more[side].sentTo : undefined;
        read.push({ after: from + k, tick: w.tick, wrist: [...w.hands[side].wrist.p], stepMm: Math.hypot(...w.hands[side].wrist.p.map((m, j) => m - before[j])) * 1000, holds: w.hands[side].holds, thing: t ? [...t.p] : null, where: t ? t.where : null, named: named ? { id: named.id, at: [...named.at], tick: named.tick } : null });
      }
      return { read, png: v.still("eyes") };
    }, { thing, side: set.side, from: i, n: EVERY });
    writeFileSync(`${frames}/f_${String(frame++).padStart(4, "0")}.png`, pngOf(r.png));
    rows.push(...r.read);
  }
  const drawnInS = (Date.now() - began) / 1000;
  const mp4 = `${out}/${name}.mp4`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(60 / EVERY), "-i", `${frames}/f_%04d.png`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", mp4]);
  rmSync(frames, { recursive: true, force: true });
  const moved = (p, q) => Math.hypot(...p.map((n, k) => n - q[k]));
  let rest = rows.length - 1;
  while (rest > 0 && rows[rest - 1].thing && rows[rest].thing && moved(rows[rest - 1].thing, rows[rest].thing) < 1e-6) rest--;
  const last = rows[rows.length - 1];
  const letGo = rows.find((r) => r.after >= 1 && r.holds === null);
  const named = rows.filter((r) => r.named);
  const offMm = last.thing ? Math.hypot(last.thing[0] - set.place[0], last.thing[2] - set.place[2]) * 1000 : null;
  // where it FIRST lies still after the let-go (three ticks in no hand without moving), and the tick it moves again
  // if it does (the game sends his keys home when game.commitSeconds are over; the last frame alone would not say
  // where the stroke sent them)
  let firstRest = null;
  let movesAgain = null;
  for (let k = 3, still = 0; k < rows.length; k++) {
    const r = rows[k];
    const lies = letGo && r.after > letGo.after && r.holds === null && r.thing && rows[k - 1].thing;
    if (!firstRest) {
      still = lies && moved(rows[k - 1].thing, r.thing) < 1e-9 ? still + 1 : 0;
      if (still === 3) firstRest = { ticksAfterTheButtonUp: rows[k - 3].after, thing: r.thing, fromThePlaceAcrossTheFeltMm: Math.hypot(r.thing[0] - set.place[0], r.thing[2] - set.place[2]) * 1000 };
    } else if (movesAgain === null && r.thing && moved(firstRest.thing, r.thing) > 1e-6) movesAgain = r.after;
  }
  const steps = rows.filter((r) => r.after >= 1 && (!letGo || r.after <= letGo.after + 1)).map((r) => Number(r.stepMm.toFixed(2)));
  const reading = {
    seed, thing, kind: set.kind, layAt: set.lay, hand: set.side, place: set.place, pointer: set.pointer, settledAfter: set.settledAfter,
    ticksBeforeTheButtonUp: BEFORE, ticksAfter: AFTER, ticksAFrame: EVERY, frames: frame, framesASecond: 60 / EVERY,
    letGoTicksAfterTheButtonUp: letGo ? letGo.after : null, wristStepsMmFromTheButtonUpToTheLetGo: steps,
    placesNamedInTheHandsSlice: named.map((r) => ({ after: r.after, ...r.named })),
    firstRestAfterTheLetGo: firstRest, movesAgainTicksAfterTheButtonUp: movesAgain,
    firstTickLyingStillToTheEnd: rows[rest].after, stillMovingAtTheLastFrame: rest === rows.length - 1,
    thingAtTheLastFrame: last.thing, whereAtTheLastFrame: last.where, fromThePlaceAcrossTheFeltMm: offMm,
  };
  writeFileSync(`${mp4}.record.json`, JSON.stringify({ ...made, what: `live play, ?handsBound=1: a thing of his own taken, held over a place of the far felt, the button let up; one clip from the eyes, a frame every ${EVERY} tick(s), ${BEFORE} ticks before the button up to ${AFTER} after`, tier, preset, format: `1280x720, ${60 / EVERY} frames a second, h264`, reading }, null, 1) + "\n");
  console.log(`tier ${tier}, ${thing} by the ${set.side} hand to (${to[0]}, ${to[1]}): ${frame} frames drawn in ${drawnInS.toFixed(0)} s; let go ${reading.letGoTicksAfterTheButtonUp} ticks after the button up; steps mm ${steps.join(", ")}; named ${JSON.stringify(reading.placesNamedInTheHandsSlice)}; lying still from ${reading.firstTickLyingStillToTheEnd}; ${offMm === null ? "the thing is gone" : offMm.toFixed(1) + " mm from the place"}; ${made.commit}`);
} catch (e) { console.error(String(e).slice(0, 400)); code = 1; }
finally { await page.close(); }
process.exit(code);
