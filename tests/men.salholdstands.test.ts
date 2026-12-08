// SAL'S LEFT HOLD BETWEEN TWO STEPS OF HIS BODY, HIS SHOULDERS STANDING (the lead's B2270 (2), Dec 7, 2026: "the
// fifteen ticks where Sal's yaw stood and his left hold still stepped (largest 28.1 mm at tick 53,627, idle since
// 53,620, line A3.07 ...). A hold that steps 40 mm in one tick is seen from the seat.").
//
// What it reads: the night as the engine alone plays it (autoplay) WITH THE LIST READ (B810: its ticks are the
// page's), Sal joined from the rough files and drawn alone by his scene's own `drawAt` on EVERY TICK with his face
// drawn smooth (`stepped: false`, what src/scenes/sal/built/index.ts hands him on the page unless a capture sets
// its switch). On each tick: his left hold (body.holds.L) in the room and the yaw the look gives his shoulders.
// THE BAR, said here and not tuned toward: on a tick between two steps of his body (src/scenes/men/lookhold.ts,
// `sinceBodyStep`) on which the look's yaw of his shoulders stands (within YAW_STANDS_DEG of the tick before), his
// left hold goes no further than HOLD_MOST_MM from the tick before. 5 mm is the bar tests/table.fansteps holds a
// hold to on a card's way.
// NOT what it reads: the ticks on which the look turns his shoulders between two steps of his body (the lead's
// B2270 (3): they stand); Vince and Donnie; the table.
//
// MEASURED on 5609903a (seed 2, public/assets/men/sal-body.rough.glb e770c8fa, sal-head.rough.glb 9a9ba351), the
// probe that named the cause (the men's builder's report of 2:29 AM MT, Dec 7): 15 ticks over the bar, every one
// 0.0 mm with his face drawn in its steps. 7 of them in a sip cut by a line (src/scenes/sal/built/sip.ts,
// `apply`: the hold laid on the lips' point read from the live lip vertices; 28.0 and 28.1 mm at ticks 53,625 and
// 53,627), 8 with no sip (`clearStandingGlass`: 28.0 mm at tick 42,171).
// THE MEND (src/scenes/sal/built/man.ts, the lead's B2350 (4), road (1)): where his body stands on a step and his
// face is drawn smooth, the sip's rig and the standing glass's clearing read his face as it stood on his body's
// last step (his chest's turn and breath and his head's shapes of that tick), and his live face is laid back after
// them. MEASURED before it on a2493a11's bytes: 19 / 19 / 13 ticks over the bar (seeds 2 / 1987 / 3), furthest
// 28.1 / 36.4 / 21.5 mm. With it: 0 / 0 / 0 over, furthest 3.8 / 3.9 / 3.9 mm (tick 27,834, idle, line B13.05).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

/** The furthest his left hold may go in one tick between two steps of his body with his shoulders standing, mm. */
const HOLD_MOST_MM = 5;
/** The look's yaw of his shoulders stands: it changed by no more than this from the tick before, degrees. */
const YAW_STANDS_DEG = 0.005;
const K = config.clock.tickHz / config.clock.puppetStepHz;
const SEEDS = [2, 1987, 3] as const;
/**
 * The bar on the named ticks (fifteen when it was said; ten now, see NAMED), the lead's B2409 (4) (Dec 7, 2026): 0.5 mm. WHY not 0: the hold is solved on
 * his face as it stood on his body's last step, then his live face is laid back, and his live breath lifts his
 * chest between two steps; his arm rides that. MEASURED on cb91bd57: 0.19 mm at the most (tick 42,171). The bar is
 * the lead's, said here and not tuned toward; before the mend each of these ticks read over 5 mm, 28.1 mm at the most.
 */
const NAMED_MOST_MM = 0.5;
/**
 * The ticks of seed 2 the lead's B2270 (2) names (the probe's, on 5609903a), where they are in the night as it is.
 * THE NIGHT MOVED (the lead's B2803 and B2813 (1), Dec 7, 2026): the sound's 99c489f2 (a bought row of talk lasts
 * its file's length, not its silent length) made each night longer; the last tick of night.first on seeds 2 /
 * 1987 / 3 was 71,388 / 122,025 / 102,010 and is 71,632 / 122,309 / 102,170 (+244 / +284 / +160; the joiner's
 * count). In seed 2 every line begins in the old order, 80 ticks later from tick 7,000 (A6.08) and 244 ticks later
 * from about tick 8,700 on. WHAT THE NAMED TICKS GUARD: the 0.5 mm bar on the cases the fault was found on (a sip
 * cut by a line, the standing glass's clearing); a tick is only where such a case is.
 * OLD: 5025, 8642, 28425, 28426, 32017, 32019, 42171, 44789, 50409, 50410, 53338, 53625, 53627, 53641, 58174 (15).
 * On the joiner's agent/whole-game-inhand 115cd66b 12 of those old ticks were still such ticks and 3 were not
 * (42171, 50409, 50410: his shoulders' yaw does not stand there now); but for 5025 none is the case it named.
 * NEW, 10: each old tick carried to the tick with the same line begun as long before it, kept where Sal's own start
 * there is the same action as far in as it was (read with a probe of the three men's starts on that tree, the list
 * read): 5025 (as it was), 8722 (of 8642; gather the cards, begun 4 ticks earlier against the line than it was),
 * 28669, 28670, 32261, 32263, 42415, 45033, 53582 (look at his cards, another variant), 58418.
 * NOT CARRIED, 5, because the case is not in the night: 50409 and 50410 (he was at rest from 50,408 as A6.29 began;
 * now he puffs his cigar from 50,572 and A6.29 begins on 50,652) and 53625, 53627, 53641 (the sip the line A3.07
 * cut, at rest from 53,620; now he leans back from 53,824 and A3.07 begins on 53,864, no sip under it). The 5 mm
 * bar above still reads those ticks with every other. The bar is unchanged.
 * THE TEN NAMED TICKS WERE NEVER SEEN FAILING IN THIS NIGHT (the lead's B2838 (4), Dec 7, 2026: "print it once ...
 * the mend out in memory, the 10 ticks"). MEASURED once on a scratch of the joiner's agent/whole-game-inhand
 * 115cd66b with a probe that is not in the tree (seed 2, the list read, sal-body.rough.glb and sal-head.rough.glb,
 * two Sals drawn on every tick of one night, one as the code is and one with the mend taken out in memory: vi.mock
 * answers 0 for `sinceBodyStep` of src/scenes/men/lookhold.ts, the one switch src/scenes/sal/built/man.ts reads
 * the step's face by; the same answer also takes out the card's-way hold of his shoulders, and no card of his was
 * on its way on any tick named below). The ten named ticks, as the code is / with the mend out, mm: 5025 0.00 /
 * 0.00; 8722 0.08 / 0.00; 28669 0.20 / 0.20; 28670 0.20 / 0.20; 32261 0.18 / 0.18; 32263 0.18 / 0.18; 42415 0.18 /
 * 0.18; 45033 0.06 / 0.06; 53582 0.06 / 0.06; 58418 0.00 / 0.00. None steps over 5 mm with the mend out: the 0.5
 * mm bar on them guards nothing the mend does in this night.
 * THE 5 mm ROW IS SEEN FAILING IN THIS NIGHT with the mend out: 10 ticks over 5 mm of 45,639 read (0 of 45,795 as
 * the code is, 3.7 mm at the most): 17113 (16.8 mm, look at his cards), 21631 (14.1, idle), 29362 (16.2, shuffle,
 * line E4.04), 29841 (5.8, look at his cards), 34445 (13.3, puff his cigar), 38937 (13.4) and 38939 (5.4; idle,
 * line A7.09), 40162 (16.2, shuffle), 40223 (58.1, idle), 40794 (5.1, puff his cigar). By the lead's B2848 (1)
 * these ten are the named ticks now (NAMED below) and the ten above are a printed read.
 */
const NAMED = new Set([17113, 21631, 29362, 29841, 34445, 38937, 38939, 40162, 40223, 40794]);
/**
 * RULED (the lead's B2848 (1), Dec 7, 2026: "the ten at which the 5 mm row is seen failing with the mend out ...
 * take the place of the ten carried; the old ten stay as a printed read and pin nothing. A pin never seen failing
 * is struck"). NAMED above is those ten: with the mend out in memory his left hold stepped 16.8, 14.1, 16.2, 5.8,
 * 13.3, 13.4, 5.4, 16.2, 58.1 and 5.1 mm on them (the probe told of above, read again on the joiner's 5b720bc2:
 * the same ten, the same numbers). The ten carried before are read and printed, and hold no bar.
 */
const PRINTED = [5025, 8722, 28669, 28670, 32261, 32263, 42415, 45033, 53582, 58418] as const;

describe("Sal's left hold between two steps of his body, his shoulders standing, his face drawn smooth", () => {
  for (const seed of SEEDS) {
    it(`night.first, seed ${seed}, the list read, the rough files: on no such tick does his left hold go further than ${HOLD_MOST_MM} mm${seed === 2 ? `; the ${NAMED.size} named ticks, seen failing with the mend out in memory, ${NAMED_MOST_MM} mm at the most (B2848 (1))` : ""}`, async () => {
      const said = (await readTheList()) ? "the list read" : "silent lengths";
      expect(said, "this row's ticks are the page's").toBe("the list read");
      const man = await joinFromDisk("rough", { stepped: false });
      seatSal(man, config);
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const hold = man.body.holds.L as THREE.Object3D;
      const now = new THREE.Vector3();
      const was = new THREE.Vector3();
      let yawWas = Number.NaN;
      let read = 0, stood = 0, most = 0, mostAt = "";
      const over: string[] = [];
      let named = 0, namedMost = 0, namedAt = 0;
      const namedRead: string[] = [], printedRead: string[] = [];
      while (!world.game.over && world.tick < 400_000) {
        night.engine.step(1);
        const tick = world.tick;
        const shown = man.drawAt(world as never, tick) as { face: { shoulders: { yaw: number } } | null; now?: { name?: string; step?: number } };
        man.root.updateMatrixWorld(true);
        hold.getWorldPosition(now);
        const yaw = ((shown.face?.shoulders.yaw ?? Number.NaN) * 180) / Math.PI;
        const s = world.men.Sal;
        if (read > 0 && sinceBodyStep(tick, s.actionSince, K) !== 0 && Number.isFinite(yaw) && Number.isFinite(yawWas)) {
          if (Math.abs(yaw - yawWas) <= YAW_STANDS_DEG) {
            stood++;
            const mm = now.distanceTo(was) * 1000;
            const at = `tick ${tick}, ${s.action} since ${s.actionSince}, line ${s.lineId ?? "-"}, ${shown.now?.name ?? "-"} step ${typeof shown.now?.step === "number" ? shown.now.step.toFixed(2) : "-"}`;
            if (mm > most) { most = mm; mostAt = at; }
            if (mm > HOLD_MOST_MM) over.push(`${mm.toFixed(1)} mm at ${at}`);
            if (seed === 2 && NAMED.has(tick)) { named++; namedRead.push(`${tick} ${mm.toFixed(2)}`); if (mm >= namedMost) { namedMost = mm; namedAt = tick; } }
            if (seed === 2 && (PRINTED as readonly number[]).includes(tick)) printedRead.push(`${tick} ${mm.toFixed(2)}`);
          }
        }
        was.copy(now);
        yawWas = yaw;
        read++;
      }
      console.log(`MEASURED seed ${seed} (night.first, ${said}), ${world.tick} ticks, Sal alone, his face smooth: ticks between two steps of his body with his shoulders' yaw standing ${stood}; his left hold's furthest step on them ${most.toFixed(1)} mm (${mostAt}); over ${HOLD_MOST_MM} mm: ${over.length}${over.length ? `: ${over.join("; ")}` : ""}${seed === 2 ? `; of the ${NAMED.size} ticks the lead's B2270 (2) names, ${named} are such ticks, his left hold's furthest step on them ${namedMost.toFixed(2)} mm (tick ${namedAt})` : ""}`);
      expect(stood, "ticks read").toBeGreaterThan(10_000);
      expect(over, `ticks his left hold goes over ${HOLD_MOST_MM} mm with his shoulders standing`).toEqual([]);
      if (seed === 2) {
        console.log(`MEASURED seed 2, the ${NAMED.size} named ticks (seen failing with the mend out in memory, B2848 (1)), tick and mm: ${namedRead.join("; ")}. PRINTED, NO BAR, the ten carried before (never seen failing in this night), those of them that are such ticks, tick and mm: ${printedRead.join("; ") || "none"}`);
        expect(named, "the named ticks that are such ticks").toBe(NAMED.size);
        expect(namedMost, `his left hold's furthest step on the ${NAMED.size} named ticks, mm`).toBeLessThanOrEqual(NAMED_MOST_MM);
      }
    }, 300_000);
  }
});
