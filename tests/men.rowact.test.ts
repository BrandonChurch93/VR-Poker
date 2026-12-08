// A LAUGHING ROW THAT HAS A PERFORMANCE OF ITS OWN PLAYS IT (the lead's B2298 (4), Dec 7, 2026):
// "a row that has a performance of its own plays it. D2.10 plays sal.act.D2.10.1, begun on the row's first beat;
// sal.action.laugh.1 plays on rows with none. Row first, failing on your tip: on the collar page's recipe (seed
// 1987, night.later, D2.10) the clip named at the row's first beat is sal.act.D2.10.1."
//
// How it came: since the laugh of a laughing row begins on the row's first beat (src/scenes/men/laughs.ts, the
// lead's B1920 (2)) and not on the line's first step, each man's `actFor` (src/scenes/<man>/built/played.ts),
// which names a row's own performance only for an action begun within two puppet steps of the line, named none
// for such a laugh, and the puppet's general laugh played. MEASURED Dec 7, 2026 on the collar page's recipe, in
// Node, the rough files, the list read: before the laugh's move (b22ffad2) laugh since tick 4 until 100,
// sal.act.D2.10.1; after it (a4a0502c, and 5609903a) laugh since tick 16 until 112, sal.action.laugh.1.
//
// Row (1), the lead's: the collar page's recipe (tests/scene.sal.collar.browser.test.ts: preset night.later, line
// D2.10, seed 1987), the list read, Sal joined from the rough files and drawn: on the tick his laugh begins, and
// at tick 58 (the collar file's own), the clip he is drawn from (`Shown.now.name`) is sal.act.D2.10.1; and that
// laugh begins on the step the row's laugh begins on (`laughOverTicks(...).from`), counted from the row's start.
//
// Row (2), the rule in the three men's `actFor`: for every row that has both a laugh of its own in a man's
// ACT_OF_LINE and beats in src/scenes/men/laughbeats.json (Sal's D2.10 and D2.38, Donnie's D2.78; a count barred
// at 3 or more), a laugh begun on the step the row's laugh begins on names the row's own performance, and so
// does one begun on any later step before the step it stops on (an action of the game held him through the first
// beat); one begun on the step it stops on, or before the step it begins on and two steps or more after the
// line, names none. A row with a laugh of its own and no beats (Vince's C6.21) keeps the two steps' rule, and an
// action that is not the laugh keeps it too.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { ACT_OF_LINE as DONNIE_ACTS, CLIP_NAMES as DONNIE_NAMES, actFor as donnieActFor } from "../src/scenes/donnie/built/played";
import { laughOverTicks, laughSpanOf } from "../src/scenes/men/laughs";
import { ACT_OF_LINE as SAL_ACTS, actFor as salActFor } from "../src/scenes/sal/built/played";
import salTable from "../src/scenes/sal/built/seconds.json";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { ACT_OF_LINE as VINCE_ACTS, CLIP_NAMES as VINCE_NAMES, actFor as vinceActFor } from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";

const K = config.clock.tickHz / config.clock.puppetStepHz;
type ActFor = (s: { action: string; actionSince: number; lineId: string | null; lineSince: number; lastLineId: string | null }, k: number, names: ReadonlySet<string>) => string | null;
const SAL_NAMES: ReadonlySet<string> = new Set(Object.keys((salTable as unknown as { steps: Record<string, number> }).steps));
const MEN: readonly { man: string; acts: Readonly<Record<string, string>>; names: ReadonlySet<string>; actFor: ActFor }[] = [
  { man: "sal", acts: SAL_ACTS, names: SAL_NAMES, actFor: salActFor as ActFor },
  { man: "vince", acts: VINCE_ACTS, names: VINCE_NAMES, actFor: vinceActFor as ActFor },
  { man: "donnie", acts: DONNIE_ACTS, names: DONNIE_NAMES, actFor: donnieActFor as ActFor },
];

describe("a laughing row's own performance plays, begun on the row's first beat (B2298 (4))", () => {
  it("the collar page's recipe (night.later, line D2.10, seed 1987), the rough files: the clip Sal is drawn from when his laugh begins, and at tick 58, is sal.act.D2.10.1", async () => {
    const said = String((await readTheList()).said).slice(0, 60);
    const man = (await joinFromDisk("rough")) as unknown as { drawAt(world: World, tick: number): { now: { name: string; step: number } } };
    const night = startNight({ preset: "night.later", seed: 1987, line: "D2.10", captions: false } as never);
    const world = night.engine.world as World;
    let began: { tick: number; since: number; lineSince: number; name: string; step: number } | null = null;
    let at58 = "";
    for (let i = 0; i < 124; i++) {
      night.engine.step(1);
      const s = world.men.Sal;
      const now = man.drawAt(world, world.tick).now;
      if (began === null && s.action === "laugh") began = { tick: world.tick, since: s.actionSince, lineSince: s.lineSince, name: now.name, step: now.step };
      if (world.tick === 58) at58 = `${s.action} since ${s.actionSince} until ${s.actionUntil}, ${now.name} step ${now.step}`;
    }
    expect(began, "Sal's laugh began in the row's first 124 ticks").not.toBeNull();
    const ticks = laughOverTicks("D2.10", began!.lineSince, K);
    console.log(`MEASURED (night.later, line D2.10, seed 1987, ${said}), the rough files: Sal's laugh begins on tick ${began!.since} (the row begun on tick ${began!.lineSince}; the step the row's laugh begins on ${ticks?.from}, stops on ${ticks?.stop}), drawn from ${began!.name} step ${began!.step} on tick ${began!.tick}; at tick 58: ${at58}`);
    expect(began!.since, "the laugh begins on the step the row's laugh begins on").toBe(ticks!.from);
    expect(began!.name, "the clip named at the row's first beat").toBe("sal.act.D2.10.1");
    expect(at58).toContain("sal.act.D2.10.1");
  }, 60_000);

  it("the three men's actFor: a laugh begun from the step the row's laugh begins on to before the step it stops on names the row's own performance; rows with no beats and other actions keep the two steps' rule", () => {
    const faults: string[] = [];
    const read: string[] = [];
    let withBeats = 0, without = 0;
    for (const { man, acts, names, actFor } of MEN) {
      for (const [line, action] of Object.entries(acts)) {
        const own = `${man}.act.${line}.1`;
        if (!names.has(own)) continue;
        const since = 1001; // a row begun between two puppet steps
        const of = (actionSince: number, act = action): string | null => actFor({ action: act, actionSince, lineId: line, lineSince: since, lastLineId: line }, K, names);
        const first = Math.ceil(since / K) * K;
        // The two steps' rule, as before, for every row and action.
        if (of(first) !== own && !(action === "laugh" && laughSpanOf(line) !== null)) faults.push(`${own}: not named for ${action} begun on the line's first step`);
        if (action !== "laugh" || laughSpanOf(line) === null) {
          without++;
          if (of(first + 2 * K) !== null) faults.push(`${own}: named for ${action} begun two steps after the line's first step (no beats lead it)`);
          continue;
        }
        withBeats++;
        const t = laughOverTicks(line, since, K)!;
        read.push(`${own} from ${t.from - since} to ${t.stop - since} ticks after the row's start`);
        if (of(t.from) !== own) faults.push(`${own}: not named for a laugh begun on the step the row's laugh begins on (${t.from - since} ticks after the row's start)`);
        for (let at = t.from; at < t.stop; at += K) if (of(at) !== own) { faults.push(`${own}: not named for a laugh begun ${at - since} ticks after the row's start (before the step it stops on, ${t.stop - since})`); break; }
        if (of(t.stop) !== null) faults.push(`${own}: named for a laugh begun on the step the row's laugh stops on`);
        if (t.from - 2 * K >= first + 2 * K && of(t.from - K) !== null) faults.push(`${own}: named for a laugh begun a step before the row's laugh begins and two steps or more after the line`);
        if (of(t.from, "call") !== null) faults.push(`${own}: named for an action that is not the row's`);
        // After the row is over he names it by `lastLineId` alone: the same answers.
        if (actFor({ action, actionSince: t.from, lineId: null, lineSince: since, lastLineId: line }, K, names) !== own) faults.push(`${own}: not named by lastLineId`);
      }
    }
    console.log(`MEASURED rows with a laugh of their own and beats ${withBeats} (${read.join("; ")}); rows with a performance of their own and no beats, or another action, ${without}; faults ${faults.length}`);
    expect(faults).toEqual([]);
    expect(withBeats).toBeGreaterThanOrEqual(3);
  });
});
