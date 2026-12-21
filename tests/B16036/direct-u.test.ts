// B16036 final #3. U only. Two separate direct simulations, never playback.
// Inputs through contact as in live-at.test.ts blob fb7341c01704f54fc0ec325fd4ce761ad1c9eebf.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { parseTake } from "../../src/capture/take";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { stillInputs, type Vec3, type World } from "../../src/core/world";
import { add, lerp3, rot, scale, sub } from "../../src/hands/math";
import { pinchPointLocal } from "../../src/hands/skeleton";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { TABLE } from "../../src/scenes/table/layout";
import { sound } from "../../src/sound";
import { readTheList } from "../../src/sound/testing/listread";


const sha = (data: Buffer | string) => createHash("sha256").update(data).digest("hex");
const targetSHA = "ba78d060fb91e3c572c35cbac211088c4c00a130";
const targetTree = "d691ff40f42997b7ea0a4a73f28d36c6c28e7aac";
let list: Awaited<ReturnType<typeof readTheList>>;
beforeAll(async () => {
  list = await readTheList();
  console.log("list", JSON.stringify(list));
});

const relevant = (w: World) => w.sound.events.filter(e =>
  ["coins.break", "coins.scatter", "hit.slap", "hit.pat"].includes(e.id));
const check = (w: World, tick: number, ids: string[], source: string, at: Vec3) => {
  const rows = relevant(w);
  console.log(JSON.stringify({ tick, ids, source, at, rows }));
  expect(rows.map(r => [r.tick, r.id, r.source, r.action])).toEqual(ids.map(id => [tick, id, source, "play"]));
  expect(rows.map(r => r.at)).toEqual(ids.map(() => at));
};
const coins = ["coins.break", "coins.scatter"];


function collect(n: ReturnType<typeof startNight>, leg: "rail" | "slap") {
  const w = n.engine.world, clock = clockNumbers(config);
  const hz = clock.tickHz, head: number[] = [], counts: [number, number][] = [];
  const inputs = createHash("sha256");
  let lastInput = "", samples = 0, voiceEnd = 0, seen = 0;
  const contacts: unknown[] = [], voices: unknown[] = [];
  expect([n.startTick, w.tick, n.autoplay, w.mode]).toEqual([0,0,false,"live"]);
  const input = (v: ReturnType<typeof stillInputs>) => {
    lastInput = JSON.stringify({ right: v.hands.right, presses: v.presses });
    inputs.update(JSON.stringify(v) + "\n");
    samples++;
    return v;
  };
  const observe = () => {
    const t = w.tick;
    if (head.length !== t * 7) throw Error("non-contiguous listener " + t);
    head.push(...w.hands.head.p, ...w.hands.head.q);
    const events = w.sound.events;
    if (events.length < seen) throw Error("non-monotone log");
    if (!counts.length || events.length !== seen) counts.push([t, events.length]);
    for (;seen < events.length;seen++) {
      const e = events[seen];
      if (seen && events[seen-1].tick > e.tick) throw Error("unordered sound " + seen);
      if (e.kind === "line" && e.action === "play") {
        const seconds = sound.lineSeconds(e.id);
        if (seconds !== undefined) voiceEnd = Math.max(voiceEnd, e.tick + Math.ceil(seconds * hz / e.rate));
      }
    }
    for (const line of w.talk.started) {
      voices.push({ ...line });
      voiceEnd = Math.max(voiceEnd, line.endTick);
    }
    for (const h of n.set.shop.heardByHands()) {
      if (h.tick !== t-1 || h.what !== (leg === "rail" ? "quarters.crack_roll" : "slap.Vince")) continue;
      const m = w.hands.more.right;
      const evidence = JSON.parse(JSON.stringify({
        read: t, heard: h, listener: w.hands.head, right: m.real, blockedBy: m.blockedBy, velocity: m.v,
        input: JSON.parse(lastInput), table: w.things.happened.filter(x => x.what === "struck"),
        targetHead: leg === "slap" ? w.men.Vince.headDrawn : undefined,
        things: w.things.list.filter(x => x.kind === "quarters").map(x => ({ id:x.id, p:x.p, heldBy:x.heldBy })),
        sound: events.filter(e => e.tick === h.tick), speaking: w.talk.speaking,
      }));
      console.log("contact", leg, JSON.stringify(evidence));
      contacts.push(evidence);
    }
  };
  observe();
  const step = () => { n.engine.step(1); observe(); };
  const finish = (tick: number) => {
    // Real postroll. Never close loops, change events or trim out the prelude.
    const tail = Math.ceil(config.mix.roomReverbSeconds * hz) + 2;
    while (w.tick < tick + 1 + 6 * hz || w.tick < voiceEnd + tail || w.talk.speaking.length) {
      if (w.tick > tick + 40 * hz) throw Error("voice overlap cap at " + w.tick);
      step();
    }
    expect(contacts).toHaveLength(1);
    expect(samples).toBe(w.tick);
    expect(head.length).toBe(7*(w.tick+1));
    expect(head.every(Number.isFinite)).toBe(true);
    const events = w.sound.events;
    const projection = {
      format: "vr-poker-take", version: 1,
      preset: "audio projection only of live " + n.preset + " " + leg + "; not a game take",
      actualPreset: n.preset, seed: n.seed, startTick: n.startTick, ticks: w.tick, clock,
      linesTimed: list.timed, linesTimedFromList: list.linesTimed, lines: list.lines, list,
      provenance: { commit: targetSHA, tree: targetTree, manifestSHA256: sha(readFileSync("public/audio/manifest.json")),
        fixtureSHA256: sha(readFileSync("tests/B16036/direct-u.test.ts")),
        mode: w.mode, byHands: true, autoplay: n.autoplay, source: "scripted wrist and finger input; no replay",
        samples, inputJSONLSHA256: inputs.digest("hex"), hitTick: tick, ticksAfterContactRead: w.tick - tick - 1,
        latestVoiceEnd: voiceEnd, voiceTailTicks: tail, eventsSHA256: sha(JSON.stringify(events)),
        note: "No legacy HandMove or phase0 smoke inputs. Modern raw SoundEvent rows including null at. Listener p,q sampled at states 0..ticks. Never a WorldTake." },
      hands: [], disturbances: [], tracks: { head: { width: 7, rows: head } },
      events, soundCount: counts, contacts, voices,
    };
    const data = JSON.stringify(projection) + "\n";
    const parsed = parseTake(data);
    expect(JSON.stringify(parsed.events)).toBe(JSON.stringify(events));
    const path = "out/work/B16036-U-" + leg + ".json";
    writeFileSync(path, data, { flag: "wx" });
    console.log("sealed", JSON.stringify({ path, ticks:w.tick, leg, events: events.length, head: head.length/7,
      voiceCount: voices.length, bytes: Buffer.byteLength(data), sha256: sha(data), ...projection.provenance }));
  };
  return { step, input, finish };
}

it("both live roll sounds use the table's first struck rail point", () => {
  // Paid rail approach only (B15337); no loose quarter throw or poker phase sweep.
  const n = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, { step, input, finish } = collect(n, "rail");
  let wrist: Vec3 = [.3, 1.1, .75], pinch = 0, buy = false;
  n.setSource({ name: "scripted", at(tick) {
    const v = stillInputs(tick, config);
    v.hands.right = { tracked: true, wrist: { p: [...wrist], q: [0,0,0,1] }, pinch, curl: [pinch,pinch,0,0,0], joints: null };
    if (buy) { v.presses.push("shop.buy:quarters"); buy = false; }
    return input(v);
  } });
  const until = (ready: () => boolean) => {
    for (let i = 0; i < 5000 && !ready(); i++) step();
    expect(ready()).toBe(true);
  };
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  buy = true;
  const roll = () => w.things.list.find(t => t.kind === "quarters" && t.id === w.shop.bought.find(b => b.item === "quarters")?.uid);
  until(() => !!roll()?.asleep && roll()?.where === "table");
  for (let i = 0; i < 120; i++) step();
  const id = roll()!.id, p: Vec3 = [...roll()!.p], offset = pinchPointLocal("right");
  const go = (target: Vec3, ticks: number, speed = 1) => {
    for (let i = 0; i < ticks; i++) {
      const d = sub(target, add(wrist, offset));
      wrist = add(wrist, scale(d, Math.min(1, speed / config.clock.tickHz / Math.max(1e-8, Math.hypot(...d)))));
      step();
    }
  };
  go([p[0],p[1]+.12,p[2]],90);
  go(p,40,.3);
  for (let i=0;i<6;i++) step();
  pinch = 1;
  for (let i=0;i<8 && w.hands.right.holds!==id;i++) step();
  expect(w.hands.right.holds).toBe(id);
  const z = Math.sqrt(((TABLE.feltRadius+TABLE.radius)/2)**2-.04), y = TABLE.feltY+TABLE.railRise;
  go([.2,y+.2,z],94);
  let hit: Vec3 | undefined, tick = -1;
  for (let i=0;i<40 && !hit;i++) {
    go([.2,y-.02,z],1,1.5);
    const row = w.things.happened.find(r => r.what === "struck" && r.on === "rail" && r.id === id);
    if (row) { hit = [...row.at]; tick = w.tick - 1; }
  }
  expect(hit).toBeDefined();
  pinch = 0;
  for (let i=0;i<10;i++) step();
  expect(n.set.shop.heardByHands().filter(h => h.what === "quarters.crack_roll")).toMatchObject([{ by: "strike", tick }]);
  check(w, tick, coins, "table", hit!);
  finish(tick);
}, 100000);

it("live open-hand sound uses the accepted right wrist on the cheek tick", () => {
  // One open Vince contact, using the input path of man-contact/first. Not a skin measurement.
  const n = startNight({ mode: "live", preset: "night.first", seed: 2, byHands: true, autoplay: false });
  const { step, input, finish } = collect(n, "slap");
  const w = n.engine.world, hands = scriptedHands(config, tablePort, n.engine.ctx.random, [], { fingersOnly: true });
  let start = -1, target: Vec3;
  n.setSource({ name: "scripted", at(tick, world) {
    const v = hands.at(tick, world), k = tick - start;
    if (start >= 0 && k < 18) {
      const r = v.hands.right;
      r.wrist = { ...r.wrist, p: lerp3(r.wrist.p, target, Math.min(1, (k+1)/8, (17-k)/8)) };
      r.curl = [0,0,0,0,0]; r.pinch = 0; r.joints = null;
    }
    return input(v);
  } });
  const prompt = (what: string) => {
    for (let i=0;i<6000 && (w.game.pending?.actor !== "You" || w.game.pending.what !== what || !hands.idle());i++) step();
    expect(w.game.pending).toMatchObject({ actor: "You", what });
  };
  prompt("ante");
  hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  prompt("turn");
  const h = w.men.Vince.headDrawn!;
  target = add(h.p, rot(h.q, [0,-.04,h.halfM[2]+.02]));
  start = w.tick;
  const wrists = new Map<number, Vec3>();
  for (let i=0;i<50;i++) {
    const tick = w.tick;
    step();
    wrists.set(tick, [...w.hands.more.right.real.p]);
  }
  const heard = n.set.shop.heardByHands().filter(e => e.tick >= start);
  expect(heard).toMatchObject([{ by: "touch", what: "slap.Vince" }]);
  const tick = heard[0]!.tick;
  check(w, tick, ["hit.slap"], "Vince", wrists.get(tick)!);
  finish(tick);
}, 100000);
