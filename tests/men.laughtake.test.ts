// UNDER A TAKE HE STANDS FOR NO LAUGH IS LAID OVER HIS TRUNK (the lead's B9226 and B9237, Dec 16, 2026: the dealer's
// exchanges first; the 60 mm bar stays). MEASURED before, night seed 11: Sal said D2.38 (a laugh) from tick 30873
// while he carried the change of the break sent 30657; the laugh laid over the action turned his trunk in its
// beats, his arm was at its length already, and his hold stood up to 76 mm over the stacks it carried.
// HELD HERE, by ticks only, on the rough body: Sal in the break he stands for (the stood break's arguments,
// tests/men.rollbreakhome.test.ts) with D2.38 said under it. On every tick the take's arm is whole
// (./fine.ts `fineStepAt`, arm 1) and the men's rule would lay the laugh (`laughOverOf`): nothing is laid, and his
// right hold stands within 2 mm of the take's own. Not here: the table's pieces (tests/table.awardride), a headset.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3 } from "../src/core/world";
import { gameSystem } from "../src/game/system";
import type { BeatRow } from "../src/scenes/men/laughbeats.tool";
import { laidSizeOf } from "../src/scenes/men/laughover";
import { laughOverOf } from "../src/scenes/men/laughs";
import { FINE, FINE_PIVOTS, ROLL_ACTION, fineRollArgs, fineAskOf, fineRoom, fineStepAt } from "../src/scenes/sal/built/fine";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { ROLL_HOME, rollBreakHoldIn, rollBreakHoldOnRoll } from "../src/scenes/sal/built/rollbreak";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { sayLine, talkJoin } from "../src/talk/system";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const HOLD_MM = 2;
const TABLE = JSON.parse(readFileSync("src/scenes/men/laughbeats.json", "utf8")) as { rows: Record<string, BeatRow> };
const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const SEAT = { at: [-0.0018, 0, -0.8591] as Vec3, forward: [0, 0, 1] as Vec3 };
const REST = fineRoom(FINE_PIVOTS.holdRest, SEAT.at, SEAT.forward);
/** The roll at the player's place and where his hold stands over the change's landings (MEASURED night seed 11, the break sent 30657). */
const ON = rollBreakHoldOnRoll([-0.165, 0.767, 0.292]);
const OUT: Vec3 = [-0.2919, 0.756, 0.2774];
const ARGS = fineRollArgs(5, ON, rollBreakHoldIn(), [OUT[0], OUT[1] + ROLL_HOME.downM, OUT[2]], OUT) as (string | number)[];

let sal: BuiltSal;
beforeAll(async () => {
  sal = await joinFromDisk("rough");
  seatSal(sal, config);
}, 120_000);

describe("men.laughtake: a laugh said while Sal stands for a break (rough body)", () => {
  it("D2.38 under the stood break: nothing laid over while the take's arm is whole, his hold on the take's", () => {
    const id = "D2.38";
    const row = TABLE.rows[id]!;
    const talk = talkJoin({ lineSeconds: lineSecondsFrom(manifest) });
    const game = gameSystem({ hook: talk.hook });
    const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? talk.system : s));
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems, autoplay: false });
    const w = engine.world;
    let still = 0;
    for (let i = 0; i < 40_000 && still < 180; i++) {
      engine.step(1);
      const T = w.tick;
      const busy = w.talk.speaking.some((l) => l.cutTick === null && l.endTick > T) || w.talk.coming.some((l) => l.cutTick === null) || (["Sal", "Vince", "Donnie"] as const).some((m) => safeActionOf(w.men[m].action).kind === "game");
      still = busy ? 0 : still + 1;
    }
    expect(still, "the night came to rest").toBe(180);
    const m = w.men.Sal;
    const since = Math.ceil((w.tick + 1) / K) * K;
    const hold = (): void => {
      m.action = ROLL_ACTION;
      m.args = ARGS;
      m.actionSince = since;
      m.actionUntil = since + FINE.rollTicks;
    };
    const ask = fineAskOf(ARGS)!;
    const holdR = (sal as unknown as { body: { holds: { R: THREE.Object3D } } }).body.holds.R;
    // The laugh is said as his hold comes to his in place: its beats fall under the carry of the change.
    const sayAt = since + 200;
    let said = false;
    let ruled = 0;
    let laid = 0;
    let most = 0;
    let mostAt = 0;
    let before = 0;
    for (let i = 0; i < FINE.rollTicks + 8; i++) {
      hold();
      engine.step(1);
      hold();
      if (!said && w.tick >= sayAt) {
        said = sayLine(w, id);
        expect(said, `${id} is said`).toBe(true);
      }
      if (w.tick < since) continue;
      const step = fineStepAt(Math.floor((w.tick - since) / K), FINE.rollTicks, K, ask, REST, SEAT);
      const rule = m.lineId === id ? laughOverOf(m, w.tick, K) : null;
      (sal as unknown as { drawAt: (w: unknown, t: number, o: object) => unknown }).drawAt(w, w.tick, {});
      const size = laidSizeOf(sal.root);
      if (step.arm < 1) {
        if (rule && size > 0) before++;
        continue;
      }
      if (!rule) continue;
      ruled++;
      if (size > 0) laid++;
      const at = holdR.getWorldPosition(new THREE.Vector3());
      const d = Math.hypot(at.x - step.hold[0], at.y - step.hold[1], at.z - step.hold[2]) * 1000;
      if (d > most) [most, mostAt] = [d, w.tick - since];
    }
    console.log(`MEN LAUGHTAKE ${id} said +${sayAt - since} of the stood break (row end ${row.end}): ticks the rule lays it with the take's arm whole ${ruled}, drawn laid on ${laid} of them; his hold from the take's at the most ${most.toFixed(2)} mm (tick +${mostAt}); laid with the arm not whole on ${before} ticks`);
    expect(ruled, "ticks of the laugh under the take's whole arm").toBeGreaterThanOrEqual(40);
    expect(laid, "ticks a laugh is laid over the take").toBe(0);
    expect(most, "his hold from the take's, mm").toBeLessThanOrEqual(HOLD_MM);
  }, 300_000);
});
