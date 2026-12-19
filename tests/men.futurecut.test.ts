// A LINE THAT IS CUT ON A LATER TICK IS HIS LINE UNTIL THAT TICK (the lead's B12365 and B12375, Dec 19, 2026):
// "future cut requested 3633 for 3648 but Donnie lineId and faceLineId null t3636"; "regression showing on-screen
// line and face through 3647, clear on 3648 and present cut behavior; keep authored timing."
//
// The talk stops a line that is being said at the end of the word (src/talk/engine.ts, `endOfWordTick`): it
// writes the row's `cutTick` on the tick the stop is asked (src/talk/system.ts) and the tick written is LATER
// than that tick: the voice is said on until then. The man's step picked his row with `cutTick === null`
// (src/scenes/sal/puppet/system.ts, `mine`), so his state stopped naming the row on his next puppet step after
// the ask, and his face left the row's file for its last frame while the word was still being said.
// MEASURED on 0b2e46d55 (night.first, seed 1987, live, by the keys, the list read; this file's own night):
// D4.05 of Donnie's, 3520-3663, its cut for tick 3648 written on tick 3630; his `lineId` and `faceLineId` null
// on ticks 3632-3647. (The talk's builder measured the same row on a page with sound 3 ticks later: asked 3633,
// null from 3636; the cut tick is 3648 in both.)
//
// What is read: the world, the face player (`lineAt`, src/faces/line.ts, the faces' owner's, asked and not
// written here again) and his drawn face (the rough files, no page). A night as the page plays it by the keys
// (the player's keys pressed as tests/talk.pagewire.test.ts presses them). Every row of a man's in
// `world.talk.speaking` whose cut is written for a later tick while his state names it:
//   (1) on every tick before the cut tick his state names the row (`lineId`, `faceLineId`), with the ticks it
//       had before the cut was written (`lineSince`, `lineUntil`: the authored timing; nothing of the row's
//       timing is moved to the cut);
//   (2) on those ticks the face player, handed his face's row, plays the row's file, and shows the frame it
//       shows for his state as it stood before the cut was written (the same frame as with no cut); handed no
//       file (a row said with no baked face) it still names the row;
//   (3) his drawn face shows the row, playing, on those ticks;
//   (4) from the cut tick on: his state names no row by his first puppet step at or after the cut tick (the
//       cut tick itself where it divides by the ticks of a step), and his drawn face does not play the row.
// PRESENT CUT, the behavior before this row: a cut written for the tick it is written on, or an earlier one,
// while his state names the row: his state names no row by his first puppet step after the write. The same
// night; where it holds none, the row prints 0 and (5) below gives the case.
//   (5) the same man's step, the same world: the row's cut written by this file on the tick it stands (as
//       src/talk/system.ts writes a stop that does not wait for a word), one step later no later than his next
//       puppet step his state names no row.
// No number here is tuned to the night: the ticks come from the row as the talk wrote it.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type ManState, type World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { lineAt } from "../src/faces/line";
import { pokerKeys } from "../src/hands/shortcuts";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { faceRowWorld } from "../src/scenes/men/facerow";
import { joinFromDisk, lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const K = config.clock.tickHz / config.clock.puppetStepHz;
/** The night is read this far: the first minutes of play, the player's first ante and what the men say to it. */
const END_TICK = 6000;
const SEED = 1987;
const KEY: Record<string, string> = { ante: "a", turn: "b", draw: "d", show: "s", stake_keys: "y" };
type Drawn = { stepped?: boolean; drawAt(world: World, tick: number): { face: { line: { id: string | null; state: string; frame: number } } | null } };

/** The night by the keys (tests/talk.pagewire.test.ts, `pageNight`): a key is priced against the world as it stands and read with the next tick. */
const keyedNight = () => {
  const night = startNight({ preset: "night.first", seed: SEED, mode: "live", autoplay: false, byHands: true } as Parameters<typeof startNight>[0]);
  const keys = pokerKeys();
  const queued: string[] = [];
  night.setSource({ name: "keys", at: (tick) => { const inputs = stillInputs(tick, config); inputs.presses.push(...(queued.splice(0) as never[])); return inputs; } } as Parameters<typeof night.setSource>[0]);
  let askedOf = "";
  const step = (): World => {
    const before = night.engine.world as World;
    const p = before.game.pending as { what: string; actor: string } | null;
    const name = p ? `${before.game.stepNumber}:${p.what}` : "";
    if (p && p.actor === "You" && name !== askedOf && KEY[p.what]) {
      const press = keys.press(before as never, KEY[p.what]);
      if (press) { queued.push(press as never); askedOf = name; }
    }
    night.engine.step(1);
    return night.engine.world as World;
  };
  return { night, step };
};

const lines = (() => {
  const held = new Map<string, unknown>();
  return { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
})();
const joined = new Map<Man, Drawn>();
const drawnMan = async (man: Man): Promise<Drawn> => {
  if (!joined.has(man)) {
    const file = (part: string): string => repoPath("public", "assets", "men", `${man.toLowerCase()}-${part}.rough.glb`);
    if (man === "Sal") joined.set(man, (await joinFromDisk("rough")) as unknown as Drawn);
    else {
      const b = await parseGlb(file("body")), h = await parseGlb(file("head"));
      joined.set(man, (man === "Vince"
        ? joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head: headOf("Vince", "rough", h.scene), lines } as never)
        : joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", "rough", h.scene), lines } as never)) as unknown as Drawn);
    }
  }
  return joined.get(man)!;
};

describe("a line cut on a later tick is his line until that tick (B12365)", () => {
  it(`night.first, seed ${SEED}, live, by the keys, the list read, to tick ${END_TICK}: a row whose cut is written for a later tick stays his state's line, his face's row and his drawn face's line, with its own ticks, on every tick before the cut tick, and is left by his first puppet step from the cut tick on; a cut written for the present tick is left by his next puppet step`, async () => {
    await readTheList();
    const { step } = keyedNight();
    type Cut = { man: Man; id: string; start: number; end: number; written: number; cut: number; before: ManState; off: number | null; ticks: number };
    const later: Cut[] = [];
    const present: Cut[] = [];
    const seen = new Set<string>();
    const faults: string[] = [];
    /** Each man's state as it stood after the step before this one. */
    let last: Record<Man, ManState> | null = null;
    let world = step();
    for (; world.tick < END_TICK && !world.game.over; world = step()) {
      const tick = world.tick;
      for (const l of world.talk.speaking) {
        if (l.cutTick === null || !(MEN as readonly string[]).includes(l.speaker)) continue;
        const man = l.speaker as Man;
        const key = `${man}|${l.lineId}|${l.startTick}`;
        if (seen.has(key)) continue;
        seen.add(key);
        // Only a row his state named when the cut was written: the ticks it had then are the authored ones.
        const was = last?.[man];
        if (!was || was.lineId !== l.lineId || was.lineSince !== l.startTick) continue;
        (l.cutTick > tick ? later : present).push({ man, id: l.lineId, start: l.startTick, end: l.endTick, written: tick, cut: l.cutTick, before: was, off: null, ticks: 0 });
      }
      for (const c of later) {
        if (c.off !== null) continue;
        const s = world.men[c.man];
        const at = `${c.man}, row ${c.id} ${c.start}-${c.end}, cut written on tick ${c.written} for tick ${c.cut}, tick ${tick}`;
        if (tick < c.cut) {
          c.ticks++;
          // (1) his state and his face's row, with the ticks the row had.
          if (s.lineId !== c.id || s.lineSince !== c.before.lineSince || s.lineUntil !== c.before.lineUntil) faults.push(`${at}: his state's line is ${s.lineId} ${s.lineSince}-${s.lineUntil}, before the cut was written ${c.before.lineId} ${c.before.lineSince}-${c.before.lineUntil}`);
          if (s.faceLineId !== c.id) faults.push(`${at}: his faceLineId is ${s.faceLineId}`);
          // (2) the face player, handed his face's row: the row's file, at the frame of his state before the cut.
          const man = await drawnMan(c.man);
          const stepped = man.stepped !== false;
          const said = lineAt({ man: c.man, world: faceRowWorld(world, c.man) as never, tick, performance: lines.get(c.id), lastPerformance: lines.get(s.lastLineId), stepped }, config);
          const uncut = lineAt({ man: c.man, world: { ...world, men: { ...world.men, [c.man]: c.before } } as never, tick, performance: lines.get(c.id), lastPerformance: null, stepped }, config);
          if (lines.get(c.id) !== null && (said.id !== c.id || said.state !== uncut.state || said.frame !== uncut.frame)) faults.push(`${at}: the face player says ${said.id} ${said.state} frame ${said.frame}; for his state before the cut was written it says ${uncut.id} ${uncut.state} frame ${uncut.frame}`);
          const noFile = lineAt({ man: c.man, world: faceRowWorld(world, c.man) as never, tick, performance: null, lastPerformance: null, stepped }, config);
          if (noFile.id !== c.id) faults.push(`${at}: the face player, handed no file, names ${noFile.id} (${noFile.state})`);
          // (3) his drawn face.
          const face = man.drawAt(world, tick).face;
          if (!face) faults.push(`${at}: no face drawn`);
          else if (lines.get(c.id) !== null && (face.line.id !== c.id || face.line.state !== uncut.state)) faults.push(`${at}: his drawn face shows ${face.line.id} ${face.line.state} frame ${face.line.frame}; the face player for his state before the cut says ${uncut.state} frame ${uncut.frame}`);
        } else {
          // (4) from the cut tick on: left by his first puppet step.
          const leaves = Math.ceil(c.cut / K) * K;
          if (s.lineId === null && s.faceLineId === null) {
            c.off = tick;
            const face = (await drawnMan(c.man)).drawAt(world, tick).face;
            if (face && face.line.id === c.id && face.line.state === "playing") faults.push(`${at}: his state names no row and his drawn face still plays ${c.id}`);
          } else if (tick >= leaves) { c.off = tick; faults.push(`${at}: his state still names ${s.lineId} (face ${s.faceLineId}) on or after his first puppet step from the cut tick, tick ${leaves}`); }
        }
      }
      for (const c of present) {
        if (c.off !== null) continue;
        const s = world.men[c.man];
        const leaves = (Math.floor(c.written / K) + 1) * K;
        if (s.lineId === null && s.faceLineId === null) c.off = tick;
        else if (tick >= leaves) { c.off = tick; faults.push(`${c.man}, row ${c.id} ${c.start}-${c.end}, cut written on tick ${c.written} for tick ${c.cut}: his state still names ${s.lineId} (face ${s.faceLineId}) on tick ${tick}, his next puppet step is tick ${leaves}`); }
      }
      last = { Sal: { ...world.men.Sal }, Vince: { ...world.men.Vince }, Donnie: { ...world.men.Donnie } };
    }
    console.log(`MEASURED night.first seed ${SEED}, live, by the keys, the list read, to tick ${world.tick}: rows of a man's cut for a later tick while his state named them ${later.length}: ${later.map((c) => `${c.man} ${c.id} ${c.start}-${c.end}, cut written on tick ${c.written} for tick ${c.cut}, ${c.ticks} ticks read before the cut, his state left it on tick ${c.off}`).join("; ") || "none"}. Cuts written for the present tick while his state named the row ${present.length}: ${present.map((c) => `${c.man} ${c.id} written ${c.written}, left ${c.off}`).join("; ") || "none"}. Faults ${faults.length}.`);
    expect(faults.slice(0, 8)).toEqual([]);
    expect(later.length, "rows cut for a later tick in this night").toBeGreaterThanOrEqual(1);
    for (const c of later) expect(c.ticks, `${c.man} ${c.id}: ticks read before the cut`).toBeGreaterThanOrEqual(1);
  }, 240_000);

  it("the same night, a cut written on the tick it stands for (no word waited for): his state names no row by his next puppet step, as before", async () => {
    await readTheList();
    const { step } = keyedNight();
    let world = step();
    let done: { man: Man; id: string; written: number; off: number | null } | null = null;
    for (; world.tick < END_TICK && !world.game.over; world = step()) {
      const tick = world.tick;
      if (done === null) {
        // The first row of a man's that his state has named for two steps of his and that has 3 steps yet to run.
        const l = world.talk.speaking.find((r) => r.cutTick === null && (MEN as readonly string[]).includes(r.speaker) && world.men[r.speaker as Man].lineId === r.lineId && tick - r.startTick >= 2 * K && r.endTick - tick >= 3 * K);
        if (!l) continue;
        // As src/talk/system.ts writes a stop: the row's own cutTick, the tick of the stop.
        (l as { cutTick: number | null }).cutTick = tick;
        done = { man: l.speaker as Man, id: l.lineId, written: tick, off: null };
        continue;
      }
      const s = world.men[done.man];
      if (s.lineId !== done.id && s.faceLineId !== done.id) { done.off = tick; break; }
      if (tick > done.written + K) break;
    }
    expect(done, "a row being said in this night").not.toBeNull();
    console.log(`MEASURED the same night: ${done!.man} ${done!.id}, its cut written by this file on tick ${done!.written} for that tick: his state left it on tick ${done!.off}`);
    expect(done!.off, `${done!.man} ${done!.id}: the tick his state left the row`).not.toBeNull();
    expect(done!.off!).toBeLessThanOrEqual((Math.floor(done!.written / K) + 1) * K);
  }, 120_000);
});
