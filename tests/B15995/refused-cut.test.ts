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

for (const [mode, tick, retire] of [
  ["refused",3652,false], ["refused",3653,true], ["refused",3663,true], ["refused",3664,true],
  ["external",3663,false], ["hidden",3663,false], ["pending",3663,false],
  ["noStop",3663,false], ["noStop",3664,true], ["held",3663,false], ["reuse",3663,false],
  ["seek",3653,false], ["seek",3654,true],
] as const) it(mode + " " + tick, async () => {
  const audio = new FakeAudio();
  const owner = soundVisibility(() => audio);
  let ready = mode !== "held";
  const player = createPlayer({ audio, config, clock, ownsPause: owner.ownsPause, loader: {
    pieces: id => manifest.items[id]?.pieces ?? [],
    buffer: id => id === play.id && ready ? old : id === reply.id ? fresh : undefined,
    fileState: id => id === play.id && !ready ? "waiting" : "loaded",
    lineTiming: lineTimingFrom(manifest), want() {}, release() {},
  } });
  const world = emptyWorld(config, 15995, "live");
  const log = world.sound.events;
  const first = mode === "seek" ? { ...play, offsetTicks: 6, rate: 1.03 } : play;
  const rows = [first];
  if (mode === "reuse") rows.push({ ...play, tick: 3647 });
  if (mode !== "noStop" && mode !== "seek") rows.push(stop);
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
  let resolveWake!: () => void;
  let pending: Promise<boolean> | undefined;
  const wake = audio.resume.bind(audio);
  if (mode === "external") await audio.suspend();
  else {
    expect(await owner.visibility(true)).toBe(true);
    if (mode === "pending") {
      audio.resume = () => new Promise<void>(resolve => { resolveWake = resolve; });
      pending = owner.visibility(false);
      await Promise.resolve();
    } else if (mode !== "hidden") {
      audio.resume = async () => { throw new Error("visibility resume denied"); };
      expect(await owner.visibility(false)).toBe(false);
    }
  }
  const refused = mode !== "hidden" && mode !== "pending" && mode !== "external";
  expect(owner.ownsPause()).toBe(mode !== "external");
  expect(owner.ownsPause.refusedWake()).toBe(refused);
  let removedAt: number | null = null;
  while (world.tick < tick) {
    draw();
    if (!donor.connected && removedAt === null) removedAt = world.tick;
  }
  expect(audio.currentTime).toBe(frozen);
  expect(audio.state).toBe("suspended");
  const pre = { connected: donor.connected, stopped: donor.stopped, path: donor.reaches(audio.destination) };
  audio.resume = wake;
  if (pending) { await wake(); resolveWake(); expect(await pending).toBe(true); }
  else if (mode === "hidden") expect(await owner.visibility(false)).toBe(true);
  else if (mode === "external") await wake();
  else {
    expect(owner.visibility.needsGesture()).toBe(true);
    expect(await owner.visibility.retryStart()).toBe(true);
  }
  expect(audio.state).toBe("running");
  expect(owner.ownsPause()).toBe(false);
  audio.advance(1 / hz);
  const beforeDraw = donor.reaches(audio.destination);
  player.sync(world);
  expect(audio.starts.filter(s => s.buffer === fresh)).toHaveLength(1);
  expect(JSON.stringify(log)).toBe(snapshot);
  console.log(JSON.stringify({mode,tick,removedAt,pre,beforeDraw,afterStop:donor.stopped}));
  expect(pre.connected).toBe(!retire);
  expect(pre.path).toBe(!retire);
  expect(beforeDraw).toBe(!retire);
  if (retire) {
    expect(removedAt).toBe(mode === "seek" ? 3654 : mode === "noStop" ? 3664 : 3653);
    expect(pre.stopped).toBe(frozen);
    expect(donor.stopped).toBe(frozen);
  } else if (mode !== "external") expect(pre.stopped).toBeNull();
});
