// AN ACTION OF A BUILT MAN LASTS AS LONG AS THE PERFORMANCE DRAWN FOR IT (the lead's ruling B520 (2), Dec 5, 2026):
// "the puppet asks the clip's own length, read from the file's table, not typed by hand ... Where the man's own
// next action begins first, the scene goes over in a blend of 0.2 s or more, never a cut to the home pose.
// Business begins only if it can end before his next action that is already known; a sip that cannot reach his
// mouth is not begun."
// The test computes a night in node, tick by tick. It reads no clock: the limit is the runner's only.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { BLEND_STEPS, type Drawn } from "../src/scenes/men/drawn";
import { bodyFile, MEN_WITH_TABLES, tableFile, tableText } from "../src/scenes/men/clipsteps.tool";
import { knownNextTick } from "../src/scenes/men/known";
import * as donnie from "../src/scenes/donnie/built/played";
import * as vince from "../src/scenes/vince/built/played";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const BUILT = { Vince: vince, Donnie: donnie } as const;
type Built = keyof typeof BUILT;
const MEN: readonly Built[] = ["Vince", "Donnie"];

/** The same pose: the same performance at the same step (the home pose is its performance's step 0, held or played). */
const samePose = (a: Drawn, b: Drawn): boolean => a.name === b.name && a.step === b.step;

describe("an action of a built man lasts as long as its clip (B520 (2))", () => {
  it("each man's table of steps and of his sips' rows is what his body's file gives (made by the tool, not typed by hand)", async () => {
    for (const man of MEN_WITH_TABLES) {
      expect(existsSync(bodyFile(man, "rough")), `${man}: the rough body file`).toBe(true);
      expect(readFileSync(tableFile(man), "utf8"), `${man}: src/scenes/${man}/built/seconds.json against npx tsx src/scenes/men/clipsteps.tool.ts`).toBe(await tableText(man));
    }
    // A step is 1/15 s; no performance of either file is shorter than the going-over.
    for (const man of MEN) for (const [name, steps] of Object.entries(BUILT[man].CLIP_STEPS)) expect(steps, name).toBeGreaterThan(BLEND_STEPS);
  });

  it("in a night: every action of his ends on its clip's last step; no change of action is drawn as a cut; the game's own wait for him is not moved", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const counts: Record<Built, { starts: number; drawn: number; changes: number; goingOver: number; bareCuts: number; gameWaits: number; clipOtherThanTheWait: number; shownSteps: number }> = {
      Vince: { starts: 0, drawn: 0, changes: 0, goingOver: 0, bareCuts: 0, gameWaits: 0, clipOtherThanTheWait: 0, shownSteps: 0 },
      Donnie: { starts: 0, drawn: 0, changes: 0, goingOver: 0, bareCuts: 0, gameWaits: 0, clipOtherThanTheWait: 0, shownSteps: 0 },
    };
    const last = new Map<Built, { since: number; action: string; now: Drawn }>();
    // A START DRAWN LATE (the lead's B2623 (1), B2708 and B2813 (2), Dec 7, 2026: src/scenes/men/drawn.ts,
    // `lateOfStartAt`): where the start cuts a sip, the sip's own steps out are drawn first and the start's clip
    // joins at its own first step that many ticks later; a start on the clock's end of a clip drawn late waits
    // for that clip's last step. On such a start the clip and the going-over are read on the tick the clip
    // joins, not on the start's own tick; the starts so read are counted and printed.
    // WHICH ROW READS HOW LATE A CLIP JOINS AFTER ITS START (the lead's B2990 (3)): with a bar,
    // tests/men.sipcuts.test.ts, "the cutter's clip is first drawn at most 18 drawn steps after the cut
    // (B2623 (1)(b))", over every laid cut of every sip of the two men; with no bar, this row, which prints
    // for each man the starts read on a later tick and the most ticks late in the night it reads.
    const joins = new Map<Built, { since: number; at: number }>();
    const late: Record<Built, { starts: number; mostTicks: number; cutBeforeTheJoin: number }> = { Vince: { starts: 0, mostTicks: 0, cutBeforeTheJoin: 0 }, Donnie: { starts: 0, mostTicks: 0, cutBeforeTheJoin: 0 } };
    for (let i = 0; i < 20000; i++) {
      night.engine.step(1);
      const world = night.engine.world as World;
      const t = world.tick - 1;
      if (t % k !== 0) continue;
      for (const man of MEN) {
        const s: ManState = world.men[man];
        const book = BUILT[man];
        const c = counts[man];
        const now = book.performanceAt(s, t, k, book.CLIP_NAMES);
        const was = last.get(man);
        const lateTicks = s.actionSince === t ? (book.lateOfStart(s, t, k, book.CLIP_NAMES) ?? 0) : 0;
        if (s.action !== "idle" && s.actionSince === t && (!was || was.since !== t || was.action !== s.action)) {
          c.starts++;
          const steps = book.clipSteps(s, k);
          if (steps !== null) {
            c.drawn++;
            // The action lasts the steps of the performance drawn for it, from the file's table.
            expect(s.actionUntil - s.actionSince, `${man} "${s.action}" v${s.variant} at tick ${t}: ${now.name}`).toBe(steps * k);
            const joined = lateTicks > 0 ? book.performanceAt(s, t + lateTicks, k, book.CLIP_NAMES) : now;
            expect(book.CLIP_STEPS[joined.name], `${man} "${s.action}" at tick ${t}${lateTicks > 0 ? `, its clip joined ${lateTicks} ticks late,` : ""} draws ${joined.name}`).toBe(steps);
            // The game's own wait for an action it ordered is the engine's seconds for it, as before this ruling
            // (src/scenes/sal/puppet/system.ts, `start`: whole puppet steps of the action's own seconds): the
            // clip's length does not move it, so no tick of the night moves.
            const def = ACTIONS[s.action];
            if (def?.kind === "game") {
              const engine = Math.max(k, Math.floor(Math.round(def.seconds(s.args, { unit: man.toLowerCase(), variant: s.variant }) * config.clock.tickHz) / k) * k);
              expect(s.busyUntil, `${man} "${s.action}" at tick ${t}: busyUntil`).not.toBeNull();
              expect((s.busyUntil as number) - s.actionSince, `${man} "${s.action}" v${s.variant} at tick ${t}: the game's wait`).toBe(engine);
              c.gameWaits++;
              if (engine !== steps * k) c.clipOtherThanTheWait++;
            } else expect(s.busyUntil).toBeNull();
          }
        }
        if (now.as === "PLAYS") c.shownSteps++;
        const changed = was !== undefined && (was.since !== s.actionSince || was.action !== s.action);
        const join = joins.get(man);
        if (join && (changed || join.since !== s.actionSince)) {
          late[man].cutBeforeTheJoin++;
          joins.delete(man);
        }
        if (changed) c.changes++;
        if (changed && lateTicks > 0) {
          late[man].starts++;
          late[man].mostTicks = Math.max(late[man].mostTicks, lateTicks);
          joins.set(man, { since: s.actionSince, at: t + lateTicks });
        }
        const joinsNow = joins.get(man)?.at === t;
        if (joinsNow) joins.delete(man);
        if (was && ((changed && lateTicks === 0) || joinsNow)) {
          // What stood a step ago was a pose other than the new action's own first: the new one is mixed over it.
          if (was.now.from !== undefined || !samePose(was.now, now)) {
            if (now.from !== undefined && now.mix !== undefined && now.mix > 0 && now.mix < 1) c.goingOver++;
            else c.bareCuts++;
            expect(now.from, `${man} at tick ${t}: "${was.action}" (${was.now.name}#${was.now.step}) to "${s.action}" (${now.name}#${now.step}) with no going-over`).toBeDefined();
            expect(now.mix).toBeCloseTo(1 / (BLEND_STEPS + 1), 9);
          }
        }
        last.set(man, { since: s.actionSince, action: s.action, now });
      }
    }
    for (const man of MEN) {
      expect(counts[man].drawn, `${man}: actions with a clip`).toBeGreaterThan(20);
      expect(counts[man].goingOver, `${man}: changes drawn as a going-over`).toBeGreaterThan(20);
      expect(counts[man].bareCuts, `${man}: changes drawn as a cut`).toBe(0);
      // The case is in the night: actions of the game whose clip is not as long as the game's wait for them.
      expect(counts[man].clipOtherThanTheWait, `${man}: actions of the game with a clip of another length than the game's wait`).toBeGreaterThan(5);
    }
    // 0.2 s or more: the steps of the going-over at 15 a second, from the last whole old pose to the first whole new one.
    expect((BLEND_STEPS + 1) / config.clock.puppetStepHz).toBeGreaterThanOrEqual(0.2);
    console.log(`MEASURED night seed 2, 20,000 ticks: ${JSON.stringify(counts)}; changes whose clip is drawn late, read on the tick it joins: ${JSON.stringify(late)}`);
  });

  it("in a night: a business he picked himself is not cut by an action of his that was known when it began", () => {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const counts: Record<Built, { business: number; sips: number; ranWhole: number; cutByKnown: number; cutByOther: Record<string, number> }> = {
      Vince: { business: 0, sips: 0, ranWhole: 0, cutByKnown: 0, cutByOther: {} },
      Donnie: { business: 0, sips: 0, ranWhole: 0, cutByKnown: 0, cutByOther: {} },
    };
    const open = new Map<Built, { action: string; since: number; until: number; known: number }>();
    for (let i = 0; i < 40000; i++) {
      night.engine.step(1);
      const world = night.engine.world as World;
      const t = world.tick - 1;
      if (t % k !== 0) continue;
      for (const man of MEN) {
        const s: ManState = world.men[man];
        const c = counts[man];
        const was = open.get(man);
        if (was && (s.actionSince !== was.since || s.action !== was.action)) {
          open.delete(man);
          if (t >= was.until) c.ranWhole++;
          else if (ACTIONS[s.action]?.kind === "game" && t >= was.known) c.cutByKnown++;
          else c.cutByOther[s.action] = (c.cutByOther[s.action] ?? 0) + 1;
        }
        if (s.action !== "idle" && s.actionSince === t && ACTIONS[s.action]?.kind === "business" && !open.has(man) && BUILT[man].clipSteps(s, k) !== null) {
          c.business++;
          if (s.action === "sip") c.sips++;
          // What was known on the step it began (the world as it stands after that step's systems).
          open.set(man, { action: s.action, since: t, until: s.actionUntil, known: knownNextTick(world, man, { ...s, queue: [], awaits: [] }, t, config.clock.tickHz, false) });
        }
      }
    }
    for (const man of MEN) {
      expect(counts[man].business, `${man}: business begun`).toBeGreaterThan(10);
      expect(counts[man].cutByKnown, `${man}: business cut by an action of the game that was known when it began`).toBe(0);
    }
    console.log(`MEASURED night seed 2, 40,000 ticks: ${JSON.stringify(counts)}`);
  });
});
