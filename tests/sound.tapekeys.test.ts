// THE TAPE PLAYER'S KEYS, HEARD (the lead's B8306, Dec 16, 2026: "play, stop and eject are the only keys ... trigger
// the existing tape.load file once on that motion and not on initial play, stop or eject ... Preserve reset,
// pause/resume, radio and overlapping input semantics"; kit/13-SHOP.md, section 5: "Press play, stop, eject | It
// plays Donnie's tape (music.tape). While it plays the radio is down").
//
// A whole night through every system (startNight, night.later, seed 1987): the boombox bought and served, and the
// right index FINGERTIP led onto its keys (the road of tests/shop.boomkeys.test.ts; no shop.use press): play, stop,
// play, eject, play. What the night's own sound log (world.sound.events) says of each press:
//   every key    one `tape.buttons` at the boombox, on the press and never twice under a finger that stays;
//   play         the tape (config.music.tape.id, key boombox.tape) and its hiss (a loop, key boombox.hiss) begin;
//                the radio's piece stops and none begins while the tape plays;
//   stop, eject  the tape and the hiss stop by their keys (B3535 (3): a loop is one voice with a key and a stop
//                row); a piece of the radio begins again;
//   tape.load    "a cassette goes in": NEVER on the first play, on a play after stop, on stop or on eject. On the
//                play that follows an eject (the door stands open, the tape still in it; src/shop/items.ts, the
//                shop's c4f236f8) it is asked ONCE, at the boombox, on the key's own tick. In a tree whose shop
//                does not name tape.load yet the count is 0: the test reads which tree it is in and holds the
//                exact count of each.
// tape.load ships NO FILE (audio/records/tape.load.md: two takes, both failed "one sound, no hole"; no third, no
// rejected take restored): a row of it is written and the player starts nothing (tests/livesound.held.test.ts).
// Asserted by ticks; no wall time. A real headset is UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Quat, SoundEvent, Thing, Vec3, World } from "../src/core/world";
import { HAND } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { BOOM_KEYS, keyUnder, type BoomKey } from "../src/shop/boomkeys";
import { indexTipOf } from "../src/shop/touch";
import { createSound, SOUND } from "../src/sound/index";
import { RADIO_KEY } from "../src/sound/system";
import { FakeAudio, FakeSource, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";

const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
const between = (a: Vec3, b: Vec3): Quat => {
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  if (d < -0.999999) return [1, 0, 0, 0];
  const c: Vec3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const q: Quat = [c[0], c[1], c[2], 1 + d];
  const l = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
/** A fingertip's middle resting on a key's top, in the boombox's own space. */
const tipOn = (key: BoomKey): Vec3 => [BOOM_KEYS.x[key], BOOM_KEYS.topY + BOOM_KEYS.upM + HAND.tipRadius, BOOM_KEYS.z];

/** The rows of the play after eject, as the night wrote them: the key's sound and the cassette's. */
let reseated: { clunk: SoundEvent; load: SoundEvent | null } | null = null;

describe("the tape player's keys under a fingertip, in the night's sound log", () => {
  it("play, stop, play, eject, play: one tape.buttons a press at the boombox; the tape and its hiss begin and stop by their keys; the radio is down while the tape plays and back after; tape.load never on the first play, stop or eject", () => {
    const side: HandSide = "right";
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    let lead: { from: number; over: number; p: Vec3; q: Quat; p0: Vec3; q0: Quat } | null = null;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:boombox");
        if (lead && n >= lead.from) {
          const u = Math.min(1, (n - lead.from + 1) / lead.over);
          const sign = lead.q0[0] * lead.q[0] + lead.q0[1] * lead.q[1] + lead.q0[2] * lead.q[2] + lead.q0[3] * lead.q[3] < 0 ? -1 : 1;
          const q = lead.q0.map((a, i) => a + (sign * lead!.q[i] - a) * u) as Quat;
          const l = Math.hypot(q[0], q[1], q[2], q[3]);
          inputs.hands[side].wrist = { p: lead.p0.map((a, i) => a + (lead!.p[i] - a) * u) as Vec3, q: q.map((a) => a / l) as Quat };
        }
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    // The night's log, kept as it is written (a step's rows are read after the step; a row is counted once).
    const log: SoundEvent[] = [];
    const seen = new Set<SoundEvent>();
    const step = (ticks: number) => {
      for (let i = 0; i < ticks; i++) {
        night.engine.step(1);
        for (const e of world.sound.events) if (!seen.has(e)) (seen.add(e), log.push(e));
      }
    };
    const known = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      step(1);
      const t = world.things.list.find((x) => !known.has(x.id) && x.kind === "boombox");
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the boombox was served in 2,400 ticks").not.toBeNull();
    step(60);
    const thing = (): Thing => world.things.list.find((t) => t.id === id) as Thing;
    const leadTo = (key: BoomKey, over: number, steps: number): void => {
      const hand = world.hands[side];
      const off = indexTipOf(side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, hand.pinch, hand.curl);
      const q = between([off[0] / len(off), off[1] / len(off), off[2] / len(off)], [0, -1, 0]);
      const t = thing();
      const tip = add(t.p as Vec3, turn(t.q as Quat, add(tipOn(key), [0, over, 0])));
      lead = { from: n, over: steps, p: sub(tip, turn(q, off)), q, p0: [...hand.wrist.p] as Vec3, q0: [...hand.wrist.q] as Quat };
      step(steps + 4);
    };
    const tape = config.music.tape.id;
    const radioIds = config.music.radio.map((p: { id: string }) => p.id);
    const before = log.length;
    expect(log.filter((e) => e.id === "tape.buttons" || e.id === "tape.load" || e.id === tape || e.id === "tape.hiss"), "nothing of the tape player sounds before a key is pressed").toEqual([]);
    type Press = { key: BoomKey; from: number; to: number; rows: SoundEvent[]; playing: boolean };
    const presses: Press[] = [];
    const press = (key: BoomKey): Press => {
      leadTo(key, 0.08, 90);
      expect(keyUnder(world, side), `before the press of ${key} the fingertip is on no key`).toBeNull();
      const from = world.tick;
      const at = log.length;
      leadTo(key, 0, 40);
      expect(keyUnder(world, side), `the fingertip is on ${key}`).toEqual({ thing: id, key });
      expect(world.hands[side].holds ?? null, "the hand holds nothing").toBeNull();
      step(30); // it stays on the key: no second press
      const playing = world.shop.boomboxPlaying === true;
      leadTo(key, 0.08, 40);
      step(120); // the room's own answer (the radio's next piece) has its ticks
      const p = { key, from, to: world.tick, rows: log.slice(at), playing };
      presses.push(p);
      return p;
    };
    for (const key of ["play", "stop", "play", "eject", "play"] as BoomKey[]) press(key);
    const said = (p: Press, sound: string, action: "play" | "stop") => p.rows.filter((e) => e.id === sound && e.action === action);
    const told: string[] = [];
    const place = thing().p as Vec3;
    presses.forEach((p, i) => {
      const name = `press ${i + 1} (${p.key})`;
      const clunk = said(p, "tape.buttons", "play");
      expect(clunk.length, `${name}: one tape.buttons`).toBe(1);
      expect(len(sub(clunk[0].at as Vec3, place)), `${name}: the key sounds at the boombox`).toBeLessThan(0.3);
      expect(said(p, "tape.buttons", "stop"), `${name}: the key's sound is not cut`).toEqual([]);
      const tapeOn = said(p, tape, "play"), tapeOff = said(p, tape, "stop");
      const hissOn = said(p, "tape.hiss", "play"), hissOff = said(p, "tape.hiss", "stop");
      const radioOn = p.rows.filter((e) => e.kind === "music" && radioIds.includes(e.id) && e.action === "play");
      const radioOff = p.rows.filter((e) => e.kind === "music" && radioIds.includes(e.id) && e.action === "stop");
      const load = p.rows.filter((e) => e.id === "tape.load");
      told.push(`${name}: tape.buttons on ${clunk[0].tick}; tape on [${tapeOn.map((e) => e.tick)}] off [${tapeOff.map((e) => e.tick)}]; hiss on [${hissOn.map((e) => e.tick)}] off [${hissOff.map((e) => e.tick)}]; radio on [${radioOn.map((e) => `${e.id} ${e.tick}`)}] off [${radioOff.map((e) => e.tick)}]; tape.load [${load.map((e) => e.tick)}]`);
      if (p.key === "play") {
        expect(p.playing, `${name}: the tape plays`).toBe(true);
        expect(tapeOn.map((e) => [e.key, e.kind]), `${name}: the tape begins once, under its key`).toEqual([["boombox.tape", "music"]]);
        expect(hissOn.map((e) => [e.key, e.loop]), `${name}: the hiss begins once, a loop under its key`).toEqual([["boombox.hiss", true]]);
        expect(tapeOn[0].tick, `${name}: the tape begins on the key's tick`).toBe(clunk[0].tick);
        expect([...tapeOff, ...hissOff], `${name}: nothing of the tape stops`).toEqual([]);
        expect(radioOn, `${name}: no piece of the radio begins while the tape plays`).toEqual([]);
        expect(radioOff.length, `${name}: the radio's piece stops`).toBe(1);
        expect(radioOff[0].key, `${name}: by the radio's key`).toBe(RADIO_KEY);
      } else {
        expect(p.playing, `${name}: the tape does not play`).toBe(false);
        expect(tapeOff.map((e) => e.key), `${name}: the tape stops once, by its key`).toEqual(["boombox.tape"]);
        expect(hissOff.map((e) => e.key), `${name}: the hiss stops once, by its key`).toEqual(["boombox.hiss"]);
        expect(tapeOff[0].tick, `${name}: on the key's tick`).toBe(clunk[0].tick);
        expect([...tapeOn, ...hissOn], `${name}: nothing of the tape begins`).toEqual([]);
        expect(radioOn.length, `${name}: one piece of the radio begins again`).toBe(1);
        expect(radioOn[0].tick, `${name}: after the key`).toBeGreaterThanOrEqual(clunk[0].tick);
        expect(load, `${name}: no cassette goes in on ${p.key}`).toEqual([]);
      }
    });
    // "A cassette goes in": never on the night's first play; on the play after an eject, once at the most, at the boombox.
    expect(presses[0].rows.filter((e) => e.id === "tape.load"), "the first play: no tape.load").toEqual([]);
    expect(presses[2].rows.filter((e) => e.id === "tape.load"), "play after stop (the door was never opened): no tape.load").toEqual([]);
    const reseat = presses[4].rows.filter((e) => e.id === "tape.load");
    // The shop's reseat is in this tree when its boombox row names the sound (src/shop/items.ts): then once, else never.
    const built = /id: "tape\.load"/.test(readFileSync("src/shop/items.ts", "utf8"));
    expect(reseat.length, `play after eject: tape.load ${built ? "once (the reseat)" : "never (no reseat in this tree's shop)"}`).toBe(built ? 1 : 0);
    for (const e of reseat) {
      expect(e.action).toBe("play");
      expect(e.tick, "on the play key's own tick").toBe(presses[4].rows.find((r) => r.id === "tape.buttons")!.tick);
      expect(len(sub(e.at as Vec3, place)), "the cassette sounds at the boombox").toBeLessThan(0.3);
    }
    if (built) {
      // The mix log's own words for the row: a sound of the boombox, as the key's row beside it, played once, no loop, no key.
      const clunk = presses[4].rows.find((r) => r.id === "tape.buttons")!;
      expect({ kind: reseat[0].kind, source: reseat[0].source, at: reseat[0].at, loop: reseat[0].loop, key: reseat[0].key }).toEqual({ kind: "sound", source: clunk.source, at: clunk.at, loop: false, key: null });
      reseated = { clunk, load: reseat[0] };
    }
    const all = log.slice(before);
    expect(all.filter((e) => e.id === "tape.buttons").length, "five presses, five key sounds in the whole stretch").toBe(5);
    expect(all.filter((e) => e.id === "tape.load").length, "tape.load in the whole stretch").toBe(reseat.length);
    console.log(`MEASURED the tape player's keys by a fingertip (night.later, seed 1987; the boombox at ${place.map((x) => x.toFixed(2)).join(" ")}): ${told.join(" | ")}. tape.load asked on the play after eject: ${reseat.length} (the shop's reseat in this tree: ${built}); it ships no file, so the row is written and nothing is started for it.`);
  }, 180000);

  it("SILENT, WITH ITS REASON: the page's list ships no tape.load (both takes failed \"one sound, no hole\"), so the live player starts nothing for the night's own row and counts it; the key's sound beside it plays", async () => {
    const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { items: Record<string, unknown>; notShipped: { row: string; why: string }[] };
    expect(Object.keys(manifest.items), "no item tape.load in the list the page loads").not.toContain("tape.load");
    const why = manifest.notShipped.filter((n) => n.row === "tape.load");
    expect(why.length, "the list says once why it ships none").toBe(1);
    expect(why[0].why).toMatch(/did not pass the machine checks/);
    const record = readFileSync("audio/records/tape.load.md", "utf8");
    expect(record.match(/FAIL: one sound, no hole: \d+ sounding parts; the longest silence between two is [\d.]+ s \(allowed 0\.75 s\)/g), "both takes failed the no-hole check (audio/records/tape.load.md)").toHaveLength(2);
    if (!reseated?.load) return console.log("MEASURED no reseat in this tree's shop: no row of tape.load to play.");
    // A site that ships what the page ships: every sound of the list that is an item of the shipped list.
    const site = madeUpSite({ sounds: [...SOUND.keys()].filter((id) => id in manifest.items) });
    const audio = new FakeAudio();
    const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
    await sound.prepare();
    await sound.parts().loader?.idle();
    sound.sitDown();
    await settle();
    const player = sound.parts().player;
    const before = player?.stats();
    const sources = () => audio.made.filter((n) => n instanceof FakeSource).length;
    const madeBefore = sources();
    const tick = reseated.load.tick;
    const world = { tick: tick + 1, hands: { head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } }, things: { list: [] }, sound: { events: [reseated.clunk, reseated.load] } } as unknown as World;
    expect(() => player?.sync(world)).not.toThrow();
    await settle();
    const after = player?.stats();
    expect((after?.unknown ?? 0) - (before?.unknown ?? 0), "tape.load is counted as a row with no file").toBe(1);
    expect((after?.started ?? 0) - (before?.started ?? 0), "tape.buttons alone is started").toBe(1);
    expect(sources() - madeBefore, "one source made: nothing for tape.load").toBe(1);
    expect(sound.parts().loader?.fileState("tape.load", 0)).toBe("absent");
    expect(after?.waitingForFile, "and it is not waited for").toBe(before?.waitingForFile);
    console.log(`MEASURED the night's own rows of tick ${tick} through the live player: started ${(after?.started ?? 0) - (before?.started ?? 0)} (tape.buttons), counted with no file ${(after?.unknown ?? 0) - (before?.unknown ?? 0)} (tape.load), file state absent. Why none ships (public/audio/manifest.json, notShipped): ${why[0].why}`);
  });
});
