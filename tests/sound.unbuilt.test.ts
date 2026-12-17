// THE 23 ROWS OF THE SOUND THAT HAVE NO TAKE, AND WHAT THE GAME DOES IN THEIR PLACE AT NO COST
// (the lead's B9360 and B9379, Dec 16, 2026). The words: src/sound/UNBUILT.md.
//
// Nothing here is bought, made or mixed, and nothing is promised of a hearing. Each row below is read from the
// files the game ships and from a night stepped by ticks. A row is "covered" only by what is its own: the face
// file made for that row, played with no sound, or a shipped take of the THING the script names (a fingertip,
// the tobacco). No other man's voice, no word and no other row's take stands for any of them.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { ALL_ACTS, faceActsAt, forgetActFiles, gestureSample, giveActFile } from "../src/faces/acts";
import { bodyActAt } from "../src/faces/body-act";
import { readPerformance } from "../src/faces/performance";
import { witnessAt } from "../src/faces/witness";
import { MARK_SOUNDS } from "../src/sound/system";
// @ts-expect-error a plain module with no types
import { readLedger } from "../pipeline/sound/lib/ledger.mjs";

const json = (path: string): any => JSON.parse(readFileSync(path, "utf8"));
const VOICE = ["F1.07", "F1.09", "F1.10", "F1.11", "F1.12", "F1.13", "F1.14", "F1.15", "F1.17", "F1.21", "F1.28", "F1.30",
  "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.41", "F1.42", "F1.43", "F1.44", "F1.46"];
const shipped = json("public/audio/manifest.json").items as Record<string, unknown>;
const lines = json("script/lines.json") as Array<{ id: string; kind: string; speaker: string; spoken: string }>;
const ledger: Record<string, string>[] = readLedger("audio/LEDGER.csv");

describe("the 23 rows of the sound with no take (B9360, B9379)", () => {
  it("the register: 23 of the sound's rows are stand-ins, tape.load and 22 wordless rows of the script's F1; none has a file in what ships", () => {
    const rows = (json("parts/PARTS.json").rows as Array<{ id: string; unit: string; state: string; files: string[] }>).filter((r) => r.unit === "sound" && r.state !== "built");
    expect(rows.map((r) => r.id).sort()).toEqual(["sound.tape.load", ...VOICE.map((id) => "sound.voice." + id)].sort());
    expect(rows.every((r) => r.state === "stand-in" && r.files.length === 0)).toBe(true);
    for (const id of ["tape.load", ...VOICE]) expect(shipped[id], id + " is not in the list of what ships").toBeUndefined();
    for (const id of VOICE) {
      const line = lines.find((l) => l.id === id)!;
      expect([line.kind, line.spoken], id + " is a sound with no word").toEqual(["sound", ""]);
    }
  });

  it("each of the 22 has its own face file, made with no recording, that moves his face above the mouth: acted, not heard", () => {
    expect(ALL_ACTS.map((r) => r.id)).toEqual(VOICE);
    forgetActFiles();
    for (const { id, man } of ALL_ACTS) {
      const file = readPerformance(json(`public/faces/${id}.json`), (m) => { throw Error(m); })!;
      expect([file.id, file.man, file.silent, file.seconds], id).toEqual([id, lines.find((l) => l.id === id)!.speaker, true, 1.2]);
      giveActFile(file);
      let seen = 0;
      for (let f = 0; f < file.frames; ++f) if (gestureSample(id, man, f / file.frames, 1, config)) ++seen;
      expect(seen, id + ": frames that show above the mouth").toBeGreaterThan(0);
    }
  });

  it("where the script's row is a thing, the thing's own shipped take is heard: the fingertip (F1.44), the tobacco (F1.12, F1.13)", () => {
    const drum = MARK_SOUNDS.filter((m) => m.action === "drum the rail");
    expect(drum.map((m) => [m.id, m.mark, m.forces?.length])).toEqual([["table.fingertap", "knock", 6]]);
    const draws = MARK_SOUNDS.filter((m) => m.id === "cigar.draw");
    expect(draws.every((m) => m.action === "puff his cigar")).toBe(true);
    // The first draw of any puff, each later draw of the slow puff's body (F1.12), each later draw of the tell's (F1.13).
    expect([draws.some((m) => m.at !== undefined), draws.some((m) => m.tell === false && m.step !== undefined), draws.some((m) => m.tell === true && m.step !== undefined)]).toEqual([true, true, true]);
    for (const id of ["table.fingertap", "cigar.draw"]) expect(shipped[id], id + " ships").toBeDefined();
  });

  it("tape.load: a row of the list, asked for by the shop, with no file; two takes were bought and neither passed its check", () => {
    const row = (json("sound/sounds.json").sounds as Array<{ id: string; kind: string; seconds: number; sounds_like: string }>).find((s) => s.id === "tape.load")!;
    expect([row.kind, row.seconds, row.sounds_like]).toEqual(["one", 3, "the cassette door opened, a cassette dropped in, the door pressed shut"]);
    expect(readFileSync("src/shop/items.ts", "utf8")).toContain('if (reseated) sounds.push({ id: "tape.load", tick, source: "boombox" });');
    const bought = ledger.filter((r) => r.row_id === "tape.load");
    expect(bought.map((r) => [r.credits_charged, r.note.includes("check not passed: one sound, no hole"), r.note.includes("no cut of the take passes")])).toEqual([["33", true, true], ["33", true, true]]);
    // The key that is pressed on the same tick has its take; the door and the cassette have none.
    expect(shipped["tape.buttons"]).toBeDefined();
  });

  it("the ledger: 842 calls, 25,407 credits, the last on Dec 8, 2026; a new call of any kind turns this row red", () => {
    const sum = (rows: typeof ledger) => rows.reduce((n, r) => n + Number(r.credits_charged), 0);
    expect([ledger.length, sum(ledger), Number(ledger.at(-1)!.running_total), ledger.at(-1)!.time_mt]).toEqual([842, 25407, 25407, "Dec 8, 2026, 10:12:41 PM MT"]);
    let run = 0;
    for (const r of ledger) { run += Number(r.credits_charged); expect(Number(r.running_total)).toBe(run); }
    // A planning assumption cannot increase the user's explicit budget.
    const first = ledger.find((r) => Number(r.running_total) > 25000)!;
    expect([first.time_mt, first.row_id, first.running_total]).toEqual(["Dec 7, 2026, 11:25:10 AM MT", "rest.D1.m15", "25001"]);
    expect([config.elevenlabs.paidCallsOpen, config.elevenlabs.authorizedCredits, sum(ledger) - config.elevenlabs.authorizedCredits]).toEqual([false, 25000, 407]);
    expect(ledger.filter(r => Number(r.credits_charged) > 0)).toHaveLength(841);
    expect(ledger.filter(r => r.kind === "voice" && r.model !== "eleven_v4")).toEqual([]);
    expect(VOICE.map((id) => [id, sum(ledger.filter((r) => r.row_id === id))]).filter(([, n]) => n !== 0)).toEqual([["F1.15", 16], ["F1.17", 42]]);
  });

  it("a played night, seed 1987, 21,600 ticks: none of the 23 is in the sound's log, men of all three seats act rows of the 22, and the fingertip and the tobacco are heard", () => {
    forgetActFiles();
    for (const { id } of ALL_ACTS) giveActFile(readPerformance(json(`public/faces/${id}.json`), (m) => { throw Error(m); })!);
    const { engine } = startNight({ seed: 1987, mode: "autopilot" });
    const world = engine.world as World;
    const begun: Record<string, number> = {}, first: Record<string, number> = {}, on: Record<string, boolean> = {};
    for (let t = 0; t < 21600; ++t) {
      engine.step(1);
      for (const { id, man } of ALL_ACTS) {
        const is = faceActsAt(world, man, world.tick, config).some((a) => a.id === id) ||
          witnessAt(world, man, world.tick, config)?.id === id || bodyActAt(world, man, world.tick, config)?.id === id;
        if (is && !on[id]) { begun[id] = (begun[id] ?? 0) + 1; first[id] ??= world.tick; }
        on[id] = is;
      }
    }
    const plays = world.sound.events.filter((e) => e.action === "play");
    expect(plays.filter((e) => e.id === "tape.load" || VOICE.includes(e.id)).map((e) => e.id)).toEqual([]);
    const men = new Set(ALL_ACTS.filter((r) => begun[r.id]).map((r) => r.man));
    expect([...men].sort()).toEqual(["Donnie", "Sal", "Vince"]);
    expect(plays.filter((e) => e.id === "table.fingertap").length).toBeGreaterThanOrEqual(6);
    expect(plays.filter((e) => e.id === "cigar.draw").length).toBeGreaterThan(0);
    // Measures, not pins: which rows this night acts, how often, and the first tick of each.
    console.log("acted, seed 1987, 21,600 ticks: " + VOICE.map((id) => `${id} ${begun[id] ?? 0}${first[id] ? " (first tick " + first[id] + ")" : ""}`).join("; "));
  }, 300000);
});
