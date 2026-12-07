// A MAN'S FACE TAKES A SPOKEN ROW UP WITHIN A TICK OF ITS START (the lead's B2279 (2), Dec 7, 2026):
// "a man takes a row up on his own puppet step alone (ticks that divide by 4) and reads the talk as it stood a
// tick ago, so his face rests through the first 2, 3, 4 or 5 ticks of a row. Row first, on the three nights: no
// spoken play's face waits more than 1 tick after the row's start. The face's take-up of a row leaves the
// every-fourth-tick gate for all three men; the body's step keeps its gate."
//
// What is read: the world alone, no drawing. On every tick of a night as the page plays it (night.first, the
// list read), for each play of Sal's, Vince's and Donnie's that stands in `world.talk.speaking` uncut: the
// ticks, as the world stands after each step, on which the play stands there and the world his face is handed
// does not name it (`lineId` the row's and `lineSince` the play's start tick of `faceRowWorld(world, man)`,
// src/scenes/men/facerow.ts: the world each man's built/man.ts gives the face player, src/faces/line.ts). That
// count is the wait. MEASURED on 5609903a, where his face read his state's own `lineId`: waits of 1, 2, 3 and 4
// ticks on 378, 397, 398 and 433 of 1,606 plays.
//
// The bar, said here and not tuned toward: 1 tick. The talk steps after the men and starts a play on the tick
// it is said (MEASURED Dec 7, 2026, the same three nights: every one of 1,606 plays is first held by the
// world, in `coming` or `speaking`, on the tick after its start tick), so the man's step reads a play no
// sooner than one step after the talk wrote it: one tick of the play in the world with his state not naming
// it is the least a step of the men can give. Printed beside it: the tick his state names the play less the
// play's start tick (one more than the wait).
//
// The body keeps its gate (same row): every change of his `action`, `actionSince`, `lookSince` and of his body's
// row (`lineId`, `lineSince`) in the night is on a puppet step (a tick that divides by the ticks of a step).
//
// Row (2), drawn: the three men joined from the rough files, seed 2, the first plays of each man, drawn on
// every tick from the one the handed world first names a play: the man's drawn face shows the play as its line
// (`Shown.face.line.id`) on a tick if and only if the face player itself, handed the face's row of that tick,
// says the play (`lineAt` of src/faces/line.ts, the faces' owner's, asked here with `faceRowWorld(world, man)`
// and the play's file), so no tick is lost between the men's hand-over and the face player; and at least one of
// each man's plays read is taken up for his face between two puppet steps. What the face player's own step still
// holds back is printed, not barred here: it is not the men's.
// The player is asked and its rule is not written here again (Dec 7, 2026): on 90e0d5e6 it says a play from the
// first tick of the face step the tick lies in, and this row had that rule in its own words (MEASURED there with
// the player asked: first shown 2 ticks after the start on 28 plays, 3 ticks on 8); on the join's line the
// faces' e78fbe5e (B2125 (4)) has it say a play from the play's own first tick, and with the rule in its own
// words this row failed there, MEASURED on a local merge of 90e0d5e6 with ff5c27d6 and Sal's wrist's 19c17709:
// 8 entries, the three men (Sal, tick 547, row E1.04 begun on tick 545: shown, where this row said not yet).
// With the player asked, the same merge: faults 0, first shown 2 ticks after the start on 36 plays of 36.
// So that the row cannot hold merely by agreeing with whatever the player says (the lead's B2650 (1)), a bar of
// its own, said here from the counts above and not tuned toward: each play is first on his drawn face no later
// than 3 ticks after the play's first tick (2 ticks are the least the men's step can give, see above; the third
// is the face player's own step on 90e0d5e6). Seen failing once in scratch on 90e0d5e6 (each man's state as it
// stood 2 ticks before handed to his drawing and to the player alike): the player and the drawn face differ on 0
// ticks, each of the 36 plays is first shown 4 ticks after its first tick, and this bar fails with 36 entries.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { lineAt } from "../src/faces/line";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { faceRowAhead, faceRowWorld } from "../src/scenes/men/facerow";
import { joinFromDisk, lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const K = config.clock.tickHz / config.clock.puppetStepHz;
const FACE_K = config.clock.tickHz / config.faces.stepHz;
/** Row (1): the longest wait of a face, ticks. */
const WAIT_MOST_TICKS = 1;
const SEEDS = [2, 1987, 3];
/** Row (2): the latest tick after a play's first tick on which his drawn face first shows it (B2650 (1)). */
const SHOWN_MOST_TICKS = 3;
/** Row (2): the plays of each man that are drawn. */
const DRAWN_PLAYS = 12;

describe("the men's faces take a spoken row up at once (B2279 (2))", () => {
  it(`three nights, the list read: no play of a man's waits more than ${WAIT_MOST_TICKS} tick for his face, and his body's changes stay on his puppet steps`, async () => {
    const said = String((await readTheList()).said).slice(0, 60);
    const faults: string[] = [];
    const offGrid: string[] = [];
    for (const seed of SEEDS) {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const open = new Map<string, { man: Man; lineId: string; start: number; first: number }>();
      const waits = new Map<number, number>();
      const afters = new Map<number, number>();
      let plays = 0, never = 0, most = 0, mostAt = "";
      const was: Partial<Record<Man, { action: string; since: number; look: number; line: string | null; lineSince: number }>> = {};
      while (!world.game.over && world.tick < 400_000) {
        night.engine.step(1);
        const tick = world.tick;
        for (const l of world.talk.speaking) {
          if (!(MEN as readonly string[]).includes(l.speaker) || l.cutTick !== null) continue;
          const key = `${l.speaker}|${l.lineId}|${l.startTick}`;
          if (!open.has(key) && !open.has(`done|${key}`)) open.set(key, { man: l.speaker as Man, lineId: l.lineId, start: l.startTick, first: tick });
        }
        for (const [key, o] of [...open]) {
          if (key.startsWith("done|")) continue;
          const s = faceRowWorld(world, o.man).men[o.man];
          if (s.lineId === o.lineId && s.lineSince === o.start) {
            const wait = tick - o.first;
            afters.set(tick - o.start, (afters.get(tick - o.start) ?? 0) + 1);
            plays++;
            waits.set(wait, (waits.get(wait) ?? 0) + 1);
            if (wait > most) { most = wait; mostAt = `${o.man}, row ${o.lineId}, begun on tick ${o.start}, in the talk from tick ${o.first}, named by his state on tick ${tick}`; }
            if (wait > WAIT_MOST_TICKS && faults.length < 12) faults.push(`seed ${seed}: ${o.man}'s face waits ${wait} ticks for row ${o.lineId} (begun on tick ${o.start}, in the talk from tick ${o.first}, named by his state on tick ${tick})`);
            open.delete(key);
            open.set(`done|${key}`, o);
          } else if (!world.talk.speaking.some((l) => l.speaker === o.man && l.lineId === o.lineId && l.startTick === o.start && l.cutTick === null)) {
            never++;
            open.delete(key);
            open.set(`done|${key}`, o);
          }
        }
        for (const man of MEN) {
          const s = world.men[man];
          const w = was[man];
          if (w && (w.action !== s.action || w.since !== s.actionSince || w.look !== s.lookSince || w.line !== s.lineId || w.lineSince !== s.lineSince) && tick % K !== 0 && offGrid.length < 12) offGrid.push(`seed ${seed}, tick ${tick}, ${man}: ${w.action} since ${w.since} look ${w.look} became ${s.action} since ${s.actionSince} look ${s.lookSince}`);
          was[man] = { action: s.action, since: s.actionSince, look: s.lookSince, line: s.lineId, lineSince: s.lineSince };
        }
      }
      const table = [...waits].sort((a, b) => a[0] - b[0]).map(([w, n]) => `${w} ticks: ${n}`).join(", ");
      const after = [...afters].sort((a, b) => a[0] - b[0]).map(([w, n]) => `${w} ticks: ${n}`).join(", ");
      console.log(`MEASURED seed ${seed} (night.first, ${said}), ${world.tick} ticks: ${plays} plays of the three men named by the man's state; ticks a play stood in the world's talk with his state not naming it: ${table}; the longest ${most} (${mostAt}); the tick his state names it less the play's start tick: ${after}; plays gone from the talk before his state named them: ${never}`);
    }
    expect(offGrid, "a change of his action, his look or his body's row off his puppet step").toEqual([]);
    expect(faults, `plays whose face waits more than ${WAIT_MOST_TICKS} tick`).toEqual([]);
  }, 240_000);

  it(`drawn, seed 2, the rough files: from the tick his face's row names a play, each man's drawn face shows that play on every tick the face player says it for his face's row (its rule on the join's line: the faces' e78fbe5e, a play from its own first tick), on no other, and first no later than ${SHOWN_MOST_TICKS} ticks after the play's first tick (${DRAWN_PLAYS} plays a man)`, async () => {
    await readTheList();
    const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);
    const held = new Map<string, unknown>();
    const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
    type Drawn = { stepped?: boolean; drawAt(world: World, tick: number): { face: { line: { id: string | null; state: string; frame: number } } | null } };
    const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
    const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
    const men: Record<Man, Drawn> = {
      Sal: (await joinFromDisk("rough")) as unknown as Drawn,
      Vince: joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never) as unknown as Drawn,
      Donnie: joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never) as unknown as Drawn,
    };
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const read: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
    const ahead: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
    const seen = new Set<string>();
    const waiting = new Map<string, { man: Man; id: string; since: number; named: number }>();
    const shownAfter = new Map<number, number>();
    const namedAfter = new Map<number, number>();
    const faults: string[] = [];
    const late: string[] = [];
    while (!world.game.over && world.tick < 400_000 && (MEN.some((m) => read[m] < DRAWN_PLAYS) || waiting.size > 0)) {
      night.engine.step(1);
      const tick = world.tick;
      for (const man of MEN) {
        const s = faceRowWorld(world, man).men[man];
        if (s.lineId === null) continue;
        const key = `${man}|${s.lineId}|${s.lineSince}`;
        if (seen.has(key) || read[man] >= DRAWN_PLAYS) continue;
        seen.add(key);
        read[man]++;
        if (faceRowAhead(world.men[man])) ahead[man]++;
        namedAfter.set(tick - s.lineSince, (namedAfter.get(tick - s.lineSince) ?? 0) + 1);
        waiting.set(key, { man, id: s.lineId, since: s.lineSince, named: tick });
      }
      for (const [key, o] of [...waiting]) {
        const face = men[o.man].drawAt(world, tick).face;
        if (!face) { faults.push(`${o.man}, tick ${tick}: no face drawn`); waiting.delete(key); continue; }
        // The face player's own answer for the face's row on this tick (src/faces/line.ts, `lineAt`).
        const said = lineAt({ man: o.man, world: faceRowWorld(world, o.man) as never, tick, performance: lines.get(o.id), lastPerformance: null, stepped: men[o.man].stepped !== false }, config);
        const reached = said.id === o.id;
        const shows = face.line.id === o.id;
        if (shows !== reached) faults.push(`${o.man}, tick ${tick}, row ${o.id} begun on tick ${o.since}, named to his face on tick ${o.named}: the face player, handed his face's row, says ${said.id} (${said.state}) and his drawn face shows ${face.line.id} (${face.line.state})`);
        if (shows || tick - o.named >= 2 * FACE_K) {
          if (shows) shownAfter.set(tick - o.since, (shownAfter.get(tick - o.since) ?? 0) + 1);
          else faults.push(`${o.man}, row ${o.id} begun on tick ${o.since}: not on his drawn face by tick ${tick}`);
          if (shows && tick - o.since > SHOWN_MOST_TICKS) late.push(`${o.man}, row ${o.id} begun on tick ${o.since}, named to his face on tick ${o.named}: first on his drawn face on tick ${tick}, ${tick - o.since} ticks after its first`);
          waiting.delete(key);
        }
      }
    }
    const table = (m: Map<number, number>): string => [...m].sort((a, b) => a[0] - b[0]).map(([w, n]) => `${w} ticks: ${n}`).join(", ");
    console.log(`MEASURED seed 2 (night.first, the list read), to tick ${world.tick}, the rough files: plays read ${MEN.map((m) => `${m} ${read[m]}`).join(", ")}; of them taken up for his face before his body's puppet step ${MEN.map((m) => `${m} ${ahead[m]}`).join(", ")}; the tick the handed world names the play less its start tick: ${table(namedAfter)}; the tick his DRAWN face first shows the play less its start tick: ${table(shownAfter)} (what lies between the two is the face player's own, src/faces/line.ts, a face step of ${FACE_K} ticks: not this file's bar, printed for the lead); faults ${faults.length}; first shown more than ${SHOWN_MOST_TICKS} ticks after the play's first tick: ${late.length}`);
    expect(faults.slice(0, 8)).toEqual([]);
    expect(late.slice(0, 8), `plays first on a drawn face more than ${SHOWN_MOST_TICKS} ticks after their first tick`).toEqual([]);
    for (const man of MEN) {
      expect(read[man], `${man}: plays read`).toBe(DRAWN_PLAYS);
      expect(ahead[man], `${man}: plays taken up for his face between two puppet steps`).toBeGreaterThanOrEqual(1);
    }
  }, 120_000);
});
