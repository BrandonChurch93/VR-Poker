// Vince's laugh, smile and blink as the faces' player gives them (lead's B1023 (4): not posed by hand).
//   cd <scratch worktree of the game> && npx tsx <this file> <out json> [row, C6.21 unless told]
// Runs in the game's worktree and reads the game's own code: src/faces (faceAt), src/core (config, emptyWorld),
// the body's pose (src/scenes/sal/puppet/pose poseOf with Vince's character), as src/scenes/vince/built/man.ts does.
// The world: empty, seed 1987; from tick 600 Vince says the row (C6.21: his laugh, with the sound's bursts and levels
// shipped beside the voice file) and his body's action is "laugh" for the row's length.
// Written: every tick's face, and three ticks picked by rule: the laugh's peak (the first tick with the largest
// jawOpen), the tick of the laugh with the most smile less jawOpen ("smile"), and the first tick after the row at which
// the player's blink is 1 ("blink").
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const main = async (): Promise<void> => {
  const [out, lineText] = process.argv.slice(2);
  const at = (p: string) => pathToFileURL(resolve(process.cwd(), p)).href;
  const { config } = await import(at("src/core/config.ts"));
  const { emptyWorld } = await import(at("src/core/world.ts"));
  const { faceAt, readPerformance, readLaughSound } = await import(at("src/faces/index.ts"));
  const { poseOf } = await import(at("src/scenes/sal/puppet/pose.ts"));
  const { VINCE } = await import(at("src/scenes/vince/character.ts"));
  const id = lineText ?? "C6.21";
  const c = config, hz = c.clock.tickHz, seed = 1987, since = 600;
  // the row as the game's store loads it: the performance file, and the laugh's sound beside the voice file
  const perf = readPerformance(JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8")));
  if (!perf) throw new Error(`no performance of ${id}`);
  const sound = readLaughSound(JSON.parse(readFileSync(`public/audio/opus/voice/${id}.json`, "utf8")));
  if (sound) perf.sound = sound;
  const until = since + Math.ceil(((perf.frames - 1) * hz) / perf.hz) + 1;
  const world = emptyWorld(c, seed);
  const s = world.men.Vince;
  s.lookPoint = [0, 1.2, 0.9]; s.lookFromPoint = [0, 1.2, 0.9];
  const seat = { eyes: [-0.83, 1.285, 0.0] as [number, number, number], forward: [0.68, 0, 0.73] as [number, number, number], up: [0, 1, 0] as [number, number, number] };
  const rows: any[] = [];
  for (let tick = since - 30; tick < until + 6 * hz; tick++) {
    if (tick === since) {
      s.lineId = id; s.lineSince = since; s.lineUntil = until;
      world.talk.speaking.push({ lineId: id, speaker: "Vince", what: "cue", startTick: since, endTick: until, cutTick: null, momentId: null });
      s.action = "laugh"; s.actionSince = since; s.actionUntil = until;
    }
    if (tick === until) { s.action = null; s.lastLineId = id; s.lineId = null; }
    const told = poseOf(s, tick, world.seed, VINCE, c);
    const laugh = s.action === "laugh" ? { since: s.actionSince, until: s.actionUntil, open: told.mouthOpen } : undefined;
    const f = faceAt({ man: "Vince", world, tick, config: c, performance: s.lineId ? perf : null, lastPerformance: s.lineId ? null : tick >= until ? perf : null, seat, body: { puff: told.puff, smile: told.smile, brow: told.brow, ...(laugh ? { laugh } : {}) }, stepped: true });
    const shapes: Record<string, number> = {};
    for (const [k, v] of Object.entries(f.shapes as Record<string, number>)) if (Math.abs(v) > 1e-4) shapes[k] = +v.toFixed(4);
    rows.push({ tick, offsetSeconds: +((tick - since) / hz).toFixed(3), laughing: !!laugh, bodyMouthOpen: told.mouthOpen, blink: f.blink, headPitchDeg: +((f.head.pitch * 180) / Math.PI).toFixed(2), headYawDeg: +((f.head.yaw * 180) / Math.PI).toFixed(2), line: f.line.state, shapes });
  }
  const v = (r: any, k: string) => r.shapes[k] ?? 0;
  const smileOf = (r: any) => (v(r, "mouthSmileLeft") + v(r, "mouthSmileRight")) / 2;
  const laughing = rows.filter((r) => r.laughing);
  let peak = laughing[0]; for (const r of laughing) if (v(r, "jawOpen") > v(peak, "jawOpen") + 1e-6) peak = r;
  let smile = laughing[0]; for (const r of laughing) if (smileOf(r) - v(r, "jawOpen") > smileOf(smile) - v(smile, "jawOpen") + 1e-6) smile = r;
  const blink = rows.find((r) => r.tick >= until && r.blink >= 0.999) ?? rows.find((r) => r.blink >= 0.999) ?? null;
  const pick = (r: any) => (r ? { shapes: r.shapes, tick: r.tick, offsetSeconds: r.offsetSeconds, blink: r.blink, bodyMouthOpen: r.bodyMouthOpen, headPitchDeg: r.headPitchDeg, headYawDeg: r.headYawDeg, line: r.line } : null);
  writeFileSync(out, JSON.stringify({ note: "from the faces' player (faceAt) of the game's worktree: Vince says the row (a laugh with its sound's bursts and levels) with his body's action laugh, stepped faces; nothing posed by hand. laughPeak: the first tick with the largest jawOpen. smile: the tick of the laugh with the most smile less jawOpen. blink: the first tick after the row at which the player's blink is 1", row: id, rowSeconds: perf.frames / perf.hz, sound: sound ? { seconds: sound.seconds, bursts: sound.bursts } : null, seed, since, until, tickHz: hz, picks: { laughPeak: pick(peak), smile: pick(smile), blink: pick(blink) }, rows }, null, 1));
  for (const [n, r] of [["laughPeak", peak], ["smile", smile], ["blink", blink]] as const) console.log(n, r ? JSON.stringify(pick(r)) : "none");
};
void main();
