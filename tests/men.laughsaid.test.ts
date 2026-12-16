// A LAUGH THAT IS SAID, AND THE BODY UNDER IT (the lead's B3772 (2), Dec 8, 2026).
//
// The lead: "Over the three nights, each laugh row of his that is said: does his action become the laugh while it
// sounds (ticks of overlap over the row's ticks)? Count the said laughs with 0 overlap: a laugh heard on a still
// face. Bar 0; row red first if it is over. The same count for Sal's 13 and Donnie's 9 rows led by beats."
//
// THE BAR, the lead's, said before any mend and not tuned toward: over a whole night NO laugh row that a man says has
// 0 ticks of his body's laugh under it. The body's laugh on a tick is his action "laugh" (running), or, for Sal and
// Donnie, a laugh laid over what he does (`laughOverOf` of src/scenes/men/laughs.ts, the overlay their drawers lay;
// Vince's drawer lays none, so for him it is his action alone).
//
// The rows read: Vince, the rows of REACTIVE_LAUGH_ROWS (src/scenes/sal/puppet/system.ts) and the script's cues that
// sound them (a cue of his whose sound_id is one of them: D2.r04 for F1.17); Sal and Donnie, the rows of
// src/scenes/men/laughbeats.json. A row's ticks are those on which the talk holds it as speaking, from its start to
// its end or its cut. A row begun with no file (not loaded) is not heard and is counted beside, not held to the bar.
//
// The read: night.first, seeds 1987, 6 and 13, the sound's list read, stepped whole to the night's end; nothing is
// drawn: the men's slices and the talk's are read on every tick. What the face does from the talk alone is NOT read
// here.
//
// VINCE, SINCE THE LEAD'S B4063 AND B4069 (2), (4) (Dec 8, 2026). His one row of REACTIVE_LAUGH_ROWS, F1.17, ships as
// its cue D2.r04, and the take is a breath, not a laugh (the sound's owner's measure, his B4057 line: 0.740 s, one
// level pulse, 0 voiced frames of 61; B1549 keeps a row a laugh at 2 or more voiced pulses). The row is out of the
// table of beats. The bar STAYS A BAR for him (B4069 (2): "under a said breath of his the body is not at rest"), and
// since the breath act is built (src/scenes/men/breathact.ts, B4069 (4)) what his body has under the row is that
// act: one pulse of the chest and the head, under the script's cue and under the game's own laugh alike (the game's
// laugh begun with the row draws the breath and not the laugh's clip). So for him a tick of the body under the row
// is a tick the breath act is laid on (`breathActAt` over 0, read from his slice as his drawer reads it; nothing is
// drawn here), and a said row with 0 such ticks is a breath heard on a body at rest. His action the laugh is
// printed beside. THE EXPECTED CLASS IS EMPTY AGAIN: the row of seed 1987 was in it by name while no breath act was
// built (the script's cue from tick 33,685 said to him at rest; B4069 (2), B4100); with the act it is held plainly.
// The travel, the one pulse and its time against the sound's are held by tests/men.breathact.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import beats from "../src/scenes/men/laughbeats.json";
import { breathActAt } from "../src/scenes/men/breathact";
import { laughOverOf } from "../src/scenes/men/laughs";
import { REACTIVE_LAUGH_ROWS } from "../src/scenes/sal/puppet/system";
import { readTheList } from "../src/sound/testing/listread";
import { LINE } from "../src/talk/data";

const K = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));
// B8049: choose nights in which Vince's story breath is said in its actual
// exchange. Do not drop the non-empty check when a free reaction goes silent.
// Seed 13 exercises Vince in breathact, but Sal never laughs on that night.
const SEEDS = [1987, 6, 16] as const;
const MEN = ["Vince", "Sal", "Donnie"] as const;
type Man = (typeof MEN)[number];
const STILL_MOST = 0;
const VINCE_ROWS = new Set<string>(REACTIVE_LAUGH_ROWS.Vince);
for (const [id, row] of LINE) {
  const sound = (row as { sound_id?: string }).sound_id;
  if (row.speaker === "Vince" && row.kind === "cue" && sound && REACTIVE_LAUGH_ROWS.Vince.includes(sound)) VINCE_ROWS.add(id);
}
const BEAT_ROWS = new Set(Object.keys((beats as { rows: Record<string, unknown> }).rows));
type Row = { man: Man; id: string; start: number; end: number; cut: number | null; heard: boolean; ticks: number; act: number; laid: number; breath: number; actions: Map<string, number> };
type Night = { tick: number; over: boolean; rows: Row[] };

const nights = new Map<number, Promise<Night>>();
const nightOf = (seed: number): Promise<Night> => {
  let p = nights.get(seed);
  if (!p) nights.set(seed, (p = walk(seed)));
  return p;
};
const walk = async (seed: number): Promise<Night> => {
  await readTheList();
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
  const rows = new Map<string, Row>();
  for (let n = 0; n < 400000 && !(night.engine.world as World).game.over; n++) {
    night.engine.step(1);
    const w = night.engine.world as World;
    for (const l of w.talk.speaking) {
      const man = l.speaker as Man;
      if (!MEN.includes(man)) continue;
      if (!(man === "Vince" ? VINCE_ROWS.has(l.lineId) : BEAT_ROWS.has(l.lineId))) continue;
      if (w.tick < l.startTick || w.tick >= l.endTick || (l.cutTick !== null && w.tick >= l.cutTick)) continue;
      const key = `${man} ${l.lineId} ${l.startTick}`;
      let r = rows.get(key);
      if (!r) rows.set(key, (r = { man, id: l.lineId, start: l.startTick, end: l.endTick, cut: null, heard: l.notLoaded !== true, ticks: 0, act: 0, laid: 0, breath: 0, actions: new Map() }));
      const s = w.men[man];
      r.ticks++;
      r.end = l.endTick;
      r.cut = l.cutTick;
      if (s.action === "laugh" && w.tick < s.actionUntil) r.act++;
      else if (man !== "Vince" && laughOverOf(s as never, w.tick, K) !== null) r.laid++;
      if (man === "Vince" && breathActAt(s.lineId, s.lineSince, w.tick, K, config.clock.tickHz) > 0) r.breath++;
      r.actions.set(s.action, (r.actions.get(s.action) ?? 0) + 1);
    }
  }
  const w = night.engine.world as World;
  return { tick: w.tick, over: w.game.over, rows: [...rows.values()] };
};
const said = (r: Row): string =>
  `${r.id} from tick ${r.start} to ${r.cut ?? r.end}${r.cut !== null ? " (cut)" : ""}: ${r.ticks} ticks, his action the laugh on ${r.act}, a laugh laid over on ${r.laid}${r.man === "Vince" ? `, the breath act laid on ${r.breath}` : ""}; his actions under it: ${[...r.actions].map(([a, n]) => `${a} ${n}`).join(", ")}`;

describe("B3772 (2): a laugh row that is said has the body's laugh under it (night.first, the whole night, every tick, nothing drawn)", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: the read is made: the night ends, and each man says a laugh row that is heard`, async () => {
      const n = await nightOf(seed);
      expect(n.over).toBe(true);
      for (const man of MEN) expect(n.rows.filter((r) => r.man === man && r.heard).length, man).toBeGreaterThan(0);
    }, 240_000);
    for (const man of MEN) {
      it(man === "Vince" ? `seed ${seed}, Vince: said rows of his breath (F1.17 as its cue D2.r04) with the body at rest under them (0 ticks of the breath act): no more than ${STILL_MOST}` : `seed ${seed}, ${man}: said laugh rows with 0 ticks of his action the laugh or a laugh laid over under them: no more than ${STILL_MOST}`, async () => {
        const n = await nightOf(seed);
        const mine = n.rows.filter((r) => r.man === man);
        const heard = mine.filter((r) => r.heard);
        const still = heard.filter((r) => (man === "Vince" ? r.breath : r.act + r.laid) === 0);
        const noAct = heard.filter((r) => r.act === 0);
        const ticks = heard.reduce((a, r) => a + r.ticks, 0);
        const share = (f: (r: Row) => number): string => (ticks ? ((100 * heard.reduce((a, r) => a + f(r), 0)) / ticks).toFixed(1) : "none");
        console.log(
          `MEASURED seed ${seed} (the night's end at tick ${n.tick}) ${man}: laugh rows said ${mine.length}, heard ${heard.length} (begun with no file ${mine.length - heard.length}, cut ${heard.filter((r) => r.cut !== null).length}); with 0 ticks of the body's laugh under them ${still.length}; with his action the laugh on 0 ticks ${noAct.length}; of the heard rows' ${ticks} ticks: his action the laugh ${share((r) => r.act)} %, a laugh laid over ${share((r) => r.laid)} %` +
            heard.map((r) => `\n  ${said(r)}`).join(""),
        );
        expect(still.length, still.map(said).join(" | ")).toBeLessThanOrEqual(STILL_MOST);
      }, 240_000);
    }
  }
});
