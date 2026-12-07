// A LAUGH BEGUN BY THE ROW'S BEATS MOVES NO OTHER DRAW OF THE NIGHT (the lead's B1920 (2), Dec 6, 2026).
//
// Each man has one stream, `<unit>.variant`, that every action of his with more than one variant draws from.
// The body's laugh by the row's beats (src/scenes/sal/puppet/system.ts, "THE BODY'S LAUGH BY THE ROW'S BEATS")
// begins runs of the laugh the game never asked for. While those runs drew from `<unit>.variant`, each of them
// moved on the variant of every later action of the man: MEASURED on 2fbdb30f, seed 3, Sal's seven sips after
// tick 45,000 took variants 3, 3, 2, 3, 2, 2, 3 where the same night without those runs takes 1, 1, 2, 1, 3, 1, 2,
// and the cut-sip samples of tests/scene.sal.b707-sip-look.test.ts went from 30 to 26 (its floor is 27).
//
// The bar: in the puppet, a row of the list said to an idle man, where no action but his laugh and his rest
// begins on him while the row sounds, and one run of the laugh or more began:
//   a row that is a sound alone     the four words of his `<unit>.variant` stream stand as they were;
//   a row with words (D2.10, D2.38, D2.78), where the script's own act may ask for the laugh once
//                                   the stream is drawn from once at most (its fourth word counts the draws).
// (As his rest's own draw does, B237 (3): the runs begun by the beats draw from a stream nothing else reads.)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { ManName } from "../src/game/events";
import { gameSystem } from "../src/game/system";
import { laughSpanOf } from "../src/scenes/men/laughs";
import { readRow, readTable, ROWS } from "../src/scenes/men/laughbeats.tool";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { sayLine, talkJoin } from "../src/talk/system";

const SCRIPT = JSON.parse(readFileSync("script/lines.json", "utf8")) as { id: string; speaker: string }[];
const SPEAKER = new Map(SCRIPT.map((r) => [r.id, r.speaker as ManName]));
const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const manifestSeconds = lineSecondsFrom(manifest);

describe("a laugh begun by the row's beats moves no other draw of the night", () => {
  it("the man's `.variant` stream stands as it was after every row of the list said to an idle man", () => {
    const table = readTable();
    const talk = talkJoin({ lineSeconds: manifestSeconds });
    const game = gameSystem({ hook: talk.hook });
    const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? talk.system : s));
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems, autoplay: false });
    const w = engine.world;
    const moved: string[] = [], read: string[] = [], passedOver: string[] = [], other: string[] = [];
    for (const id of ROWS) {
      const row = table.rows[id]!;
      const here = readRow(id);
      if (row.silent || !here || here.silent || here.sound !== row.sound || manifestSeconds(id) === undefined || laughSpanOf(id) === null) { passedOver.push(id); continue; }
      const man = SPEAKER.get(id)!;
      let still = 0;
      for (let i = 0; i < 40_000 && still < 180; i++) {
        engine.step(1);
        const T = w.tick;
        const busy = w.talk.speaking.some((l) => l.cutTick === null && l.endTick > T) || w.talk.coming.some((l) => l.cutTick === null) || (["Sal", "Vince", "Donnie"] as const).some((m) => safeActionOf(w.men[m].action).kind === "game" && T < w.men[m].actionUntil);
        still = busy ? 0 : still + 1;
      }
      expect(still, `${id}: the night came to rest`).toBe(180);
      w.men[man].action = "idle";
      w.men[man].actionUntil = w.tick;
      const stream = engine.ctx.random.stream(`${man.toLowerCase()}.variant`);
      const before = stream.save();
      expect(sayLine(w, id), `${id} is said`).toBe(true);
      let runs = 0, others = 0, since = w.men[man].actionSince, was = w.men[man].action;
      for (let i = 0; i < row.end + 60; i++) {
        engine.step(1);
        const m = w.men[man];
        if (m.actionSince !== since || m.action !== was) {
          if (m.action === "laugh") runs++;
          else if (m.action !== "idle") others++;
          since = m.actionSince;
          was = m.action;
        }
      }
      if (others > 0) { other.push(id); continue; }
      const after = stream.save();
      const draws = (after[3] - before[3]) >>> 0;
      const may = row.letters !== null ? 1 : 0;
      read.push(`${id} ${man} ${runs} run${runs === 1 ? "" : "s"} ${draws} draw${draws === 1 ? "" : "s"}`);
      if (runs < 1) moved.push(`${id}: no run of the laugh began`);
      if (draws > may || (draws === 0 && after.join(",") !== before.join(","))) moved.push(`${id}: ${man}'s .variant stream was drawn from ${draws} time${draws === 1 ? "" : "s"} under ${runs} run${runs === 1 ? "" : "s"} of the laugh (${may} at most)`);
    }
    console.log(`MEASURED in the puppet: ${read.length} rows read (${read.join("; ")}), ${moved.length} off the bar; ${other.length} left out, another action began on the man: ${other.join(", ")}; ${passedOver.length} passed over, this tree has no sound of theirs or they are out of the list: ${passedOver.join(", ")}`);
    expect(moved).toEqual([]);
    expect(read.length).toBeGreaterThanOrEqual(3);
  });
});
