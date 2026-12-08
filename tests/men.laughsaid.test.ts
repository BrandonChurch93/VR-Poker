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
// The read: night.first, seeds 1987, 2 and 3, the sound's list read, stepped whole to the night's end; nothing is
// drawn: the men's slices and the talk's are read on every tick. What the face does from the talk alone is NOT read
// here.
//
// VINCE, SINCE THE LEAD'S B4063 AND B4069 (2) (Dec 8, 2026). His one row of REACTIVE_LAUGH_ROWS, F1.17, ships as its
// cue D2.r04, and the take is a breath, not a laugh (the sound's owner's measure, his B4057 line: 0.740 s, one level
// pulse, 0 voiced frames of 61; B1549 keeps a row a laugh at 2 or more voiced pulses). The row is out of the table of
// beats and has no act: "if you hold none [no breath act], the row plays on the face's one beat alone and no act is
// built now" (B4063). The bar STAYS A BAR for him (B4069 (2): "under a said breath of his the body is not at rest ...
// Vince's three rows go in the expected class by name: the breath act is not built. So the file reads 0 failed and
// the gap is printed on every run"). What the body has under his row while no breath act is built is the GAME's own
// laugh, where the game began one and said the row; the script's cue said with no laugh of the game under it has
// him at rest.
// THE EXPECTED CLASS, BY NAME: the row of seed 1987, where the script's cue (D2.r04 from tick 33,685, said under
// Donnie's D2.78) has him at rest on 43 of its 43 ticks. ONE row, not three: MEASURED on this tree, on seeds 2 and 3
// every saying of the row (3 and 4) is under the game's own laugh on 43 of 43 ticks, so those two rows meet the bar
// as it stands, and a row marked expected that passes is red. They are held to the bar plainly. All three move to
// the breath's own bar (chest and head travel, one pulse) when the breath act is built (B4069 (4)).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import beats from "../src/scenes/men/laughbeats.json";
import { laughOverOf } from "../src/scenes/men/laughs";
import { REACTIVE_LAUGH_ROWS } from "../src/scenes/sal/puppet/system";
import { readTheList } from "../src/sound/testing/listread";
import { LINE } from "../src/talk/data";

const K = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));
const SEEDS = [1987, 2, 3] as const;
const MEN = ["Vince", "Sal", "Donnie"] as const;
type Man = (typeof MEN)[number];
const STILL_MOST = 0;
/** The seeds whose row of Vince is in the expected class (the lead's B4069 (2)): the breath act is not built, and the script's cue is said to him at rest. */
const VINCE_BREATH_AT_REST: ReadonlySet<number> = new Set([1987]);
const VINCE_ROWS = new Set<string>(REACTIVE_LAUGH_ROWS.Vince);
for (const [id, row] of LINE) {
  const sound = (row as { sound_id?: string }).sound_id;
  if (row.speaker === "Vince" && row.kind === "cue" && sound && REACTIVE_LAUGH_ROWS.Vince.includes(sound)) VINCE_ROWS.add(id);
}
const BEAT_ROWS = new Set(Object.keys((beats as { rows: Record<string, unknown> }).rows));
type Row = { man: Man; id: string; start: number; end: number; cut: number | null; heard: boolean; ticks: number; act: number; laid: number; actions: Map<string, number> };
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
      if (!r) rows.set(key, (r = { man, id: l.lineId, start: l.startTick, end: l.endTick, cut: null, heard: l.notLoaded !== true, ticks: 0, act: 0, laid: 0, actions: new Map() }));
      const s = w.men[man];
      r.ticks++;
      r.end = l.endTick;
      r.cut = l.cutTick;
      if (s.action === "laugh" && w.tick < s.actionUntil) r.act++;
      else if (man !== "Vince" && laughOverOf(s as never, w.tick, K) !== null) r.laid++;
      r.actions.set(s.action, (r.actions.get(s.action) ?? 0) + 1);
    }
  }
  const w = night.engine.world as World;
  return { tick: w.tick, over: w.game.over, rows: [...rows.values()] };
};
const said = (r: Row): string =>
  `${r.id} from tick ${r.start} to ${r.cut ?? r.end}${r.cut !== null ? " (cut)" : ""}: ${r.ticks} ticks, his action the laugh on ${r.act}, a laugh laid over on ${r.laid}; his actions under it: ${[...r.actions].map(([a, n]) => `${a} ${n}`).join(", ")}`;

describe("B3772 (2): a laugh row that is said has the body's laugh under it (night.first, the whole night, every tick, nothing drawn)", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: the read is made: the night ends, and each man says a laugh row that is heard`, async () => {
      const n = await nightOf(seed);
      expect(n.over).toBe(true);
      for (const man of MEN) expect(n.rows.filter((r) => r.man === man && r.heard).length, man).toBeGreaterThan(0);
    }, 240_000);
    for (const man of MEN) {
      const expected = man === "Vince" && VINCE_BREATH_AT_REST.has(seed);
      (expected ? it.fails : it)(man === "Vince" ? `seed ${seed}, Vince: said rows of his breath (F1.17 as its cue D2.r04) with the body at rest under them (0 ticks of his action the laugh): no more than ${STILL_MOST}${expected ? " [EXPECTED TO FAIL, B4069 (2): the breath act is not built; the script's cue is said to him at rest]" : ""}` : `seed ${seed}, ${man}: said laugh rows with 0 ticks of his action the laugh or a laugh laid over under them: no more than ${STILL_MOST}`, async () => {
        const n = await nightOf(seed);
        const mine = n.rows.filter((r) => r.man === man);
        const heard = mine.filter((r) => r.heard);
        const still = heard.filter((r) => r.act + r.laid === 0);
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
