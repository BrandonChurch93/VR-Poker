import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type SoundEvent } from "../../src/core/world";
import { lineTimingFrom, type Manifest } from "../../src/sound/manifest";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio } from "../../src/sound/testing/fake-audio";
import { soundVisibility } from "../../src/sound/visibility";

// B15970 sound-events-api.json, filtered by the two IDs in writer order.
const [play, stop, reply]: SoundEvent[] = [
  {"tick":3520,"action":"play","id":"D4.05","kind":"line","at":[0.6654,1.2062,-0.0014],"source":"Donnie.mouth","gain":1,"take":0,"rate":1,"loop":false,"key":"line:Donnie","offsetTicks":0,"fadeTicks":0},
  {"tick":3648,"action":"stop","id":"D4.05","kind":"line","at":null,"source":null,"gain":0,"take":0,"rate":1,"loop":false,"key":"line:Donnie","offsetTicks":0,"fadeTicks":4,"atWord":true},
  {"tick":3648,"action":"play","id":"A2.01","kind":"line","at":[-0.0065,1.1303,-0.5329],"source":"Sal.mouth","gain":1,"take":0,"rate":1,"loop":false,"key":"line:Sal","offsetTicks":0,"fadeTicks":0},
];
const manifest: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const clock = clockNumbers(config);
const hz = clock.tickHz;
function decode(id: string, sha: string, frames: number) {
  const input = readFileSync("public/audio/opus/" + manifest.items[id].pieces[0].file + ".ogg");
  expect(createHash("sha256").update(input).digest("hex")).toBe(sha);
  const raw = execFileSync("ffmpeg", ["-v","error","-xerror","-threads","1","-i","pipe:0",
    "-ac","1","-ar","48000","-f","f32le","pipe:1"], { input });
  const pcm = new Float32Array(Uint8Array.from(raw).buffer);
  expect(pcm.length).toBe(frames);
  return { duration: pcm.length / 48000, length: pcm.length, sampleRate: 48000,
    numberOfChannels: 1, getChannelData: () => pcm };
}
const old = decode(play.id, "d92461864d45e96b4d1071d81800f756aef4f50507e6a4f16c221c00de3b92e9", 114240);
const fresh = decode(reply.id, "14066d24fc3da514bf8729a9c35b8e139247f77644a9e482111a230f8a6ff54e", 113280);

// The new ordering: the last draw still sees a pending wake. Rejection
// occurs between draws, followed immediately by the production retry API.
for (const [mode, tick, retire] of [
  ["xr",3652,false], ["xr",3653,true], ["xr",3663,true], ["desktop",3653,true],
  ["success",3653,false], ["hidden",3653,false], ["leave",3653,false],
  ["otherClock",3653,false], ["running",3653,false], ["advanced",3653,false],
  ["held",3663,false], ["reuse",3663,false], ["noStop",3663,false],
] as const) it("pending boundary " + mode + " " + tick, async () => {
  const audio = new FakeAudio();
  let active = audio;
  const owner = soundVisibility(() => active);
  let ready = mode !== "held";
  const player = createPlayer({ audio, config, clock, ownsPause: owner.ownsPause, loader: {
    pieces: id => manifest.items[id]?.pieces ?? [],
    buffer: id => id === play.id && ready ? old : id === reply.id ? fresh : undefined,
    fileState: id => id === play.id && !ready ? "waiting" : "loaded",
    lineTiming: lineTimingFrom(manifest), want() {}, release() {},
  } });
  const world = emptyWorld(config, 15995, "live");
  const log = world.sound.events;
  const first = play;
  const rows = [first];
  if (mode === "reuse") rows.push({ ...play, tick: 3647 });
  if (mode !== "noStop") rows.push(stop);
  rows.push(reply);
  const snapshot = JSON.stringify(rows);
  const start = player.resume();
  owner.start(start);
  await start;
  world.tick = first.tick;
  player.sync(world);
  function draw() {
    for (const r of rows) if (r.tick === world.tick) log.push(r);
    world.tick++;
    player.sync(world);
  }
  draw();
  if (!ready) expect(audio.starts).toHaveLength(0);
  while (world.tick < 3581) {
    audio.advance(1 / hz);
    if (world.tick === 3532) ready = true;
    draw();
  }
  const [donor] = audio.starts.filter(s => s.buffer === old);
  expect(donor.started!.offset).toBeCloseTo(first.offsetTicks / hz * first.rate, 8);
  expect(donor.started!.when).toBeCloseTo(mode === "held" ? 12 / hz : 0, 8);
  expect(donor.playbackRate.value).toBe(first.rate);
  expect(donor.reaches(audio.destination)).toBe(true);
  const frozen = audio.currentTime;
  const wake = audio.resume.bind(audio);
  expect(await owner.visibility(true)).toBe(true);
  let reject!: (why: Error) => void, resolve!: () => void;
  let pendingCalls = 0;
  audio.resume = () => new Promise<void>((yes,no) => { pendingCalls++; resolve = yes; reject = no; });
  const pending = owner.visibility(false);
  await Promise.resolve();
  while (world.tick < tick) draw();
  const route = () => donor.reaches(audio.destination);
  expect(owner.ownsPause()).toBe(true);
  expect(owner.ownsPause.refusedWake()).toBe(false);
  expect(audio.currentTime).toBe(frozen);
  expect(audio.state).toBe("suspended");
  expect(route()).toBe(true);
  expect(donor.stopped).toBeNull();
  expect(JSON.stringify(log)).toBe(snapshot);
  const before = audio.resumes;
  owner.visibility.retryRefusedWake();
  expect(pendingCalls).toBe(1);
  expect(audio.resumes).toBe(before);
  let nativeRoute: boolean | undefined;
  audio.resume = () => { nativeRoute = route(); return wake(); };
  if (mode === "success") {
    await wake(); resolve();
    expect(await pending).toBe(true);
    expect(owner.ownsPause()).toBe(false);
    expect(route()).toBe(true);
  } else {
    if (mode === "hidden") void owner.visibility(true);
    if (mode === "leave") owner.leave();
    if (mode === "otherClock") active = new FakeAudio();
    if (mode === "running") await wake();
    if (mode === "advanced") audio.advance(1/hz);
    reject(new Error("pending automatic resume denied"));
    const result = await pending;
    expect(route()).toBe(!retire);
    expect(donor.stopped).toBe(retire ? frozen : null);
    if (mode === "hidden" || mode === "leave" || mode === "otherClock" || mode === "running") {
      owner.visibility.retryRefusedWake();
      expect(nativeRoute).toBeUndefined();
      expect(route()).toBe(true);
      if (mode !== "running") expect(owner.ownsPause.refusedWake()).toBe(false);
      console.log(JSON.stringify({mode,tick,route:route(),retry:false}));
      return;
    }
    expect(result).toBe(false);
    expect(owner.ownsPause.refusedWake()).toBe(true);
    expect(audio.state).toBe("suspended");
    const flat = mode === "desktop" ? owner.visibility.retryStart() : undefined;
    if (!flat) owner.visibility.retryRefusedWake();
    // No sync or clock step between rejection and this native call.
    expect(nativeRoute).toBe(!retire);
    expect(audio.resumes).toBe(before+1);
    if (flat) expect(await flat).toBe(true);
    await Promise.resolve();
    expect(owner.ownsPause()).toBe(false);
  }
  expect(audio.state).toBe("running");
  audio.advance(1/hz);
  const beforeDraw = route();
  expect(beforeDraw).toBe(!retire);
  player.sync(world);
  expect(audio.starts.filter(s => s.buffer === fresh)).toHaveLength(1);
  expect(JSON.stringify(log)).toBe(snapshot);
  if (retire) expect(donor.stopped).toBe(frozen);
  console.log(JSON.stringify({mode,tick,nativeRoute,beforeDraw,frozen,stop:donor.stopped}));
});
