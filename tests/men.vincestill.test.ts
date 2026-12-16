// VINCE HAS NOT MOVED, IN THE SHOP'S OWN GAG NIGHTS (the lead's B8183 and B8196, Dec 15, 2026).
// The script's directions of G4.09, G4.17, G4.23, H1.02 and H1.11 say "he has not moved". Each row below plays
// the shop's gag of the thing (its own preset and seed, by the shop's hands and its buy), finds the thing done,
// the mark the shop lays, and the line said, and reads Vince on every tick from the thing to the line's end:
// what he starts, and how far the wrists and the head of his built body go, in both tiers.
// A required move of the poker is not held (B8154): his ante in the slap's night is his, and is told apart.
// Ticks are counted; nothing waits on wall time.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { STILL_LINES } from "../src/scenes/vince/still";
import { presetOfGag } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

const ROWS: readonly (readonly [gag: string, line: string, mark: "sootUntil" | "frostUntil" | "wetUntil" | null])[] = [
  ["use.hairspray.fire.vince", "G4.09", "sootUntil"],
  ["use.firecrackers.string", "G4.17", null],
  ["use.extinguisher.blast.vince", "G4.23", "frostUntil"],
  ["hands.slap.vince", "H1.02", null],
  ["hands.drink.vince", "H1.11", "wetUntil"],
];
/**
 * The furthest a wrist or his head may stand from where it stood on the thing's tick while he sits. He is not
 * frozen: his rest clip shifts his weight and his look wanders, and that is left to him. MEASURED Dec 15, 2026 in
 * the fire's night, with nothing begun: 31.0 mm at a wrist and 29.5 mm at the head by the rest alone (33.4 mm at
 * most). The bar is over that and under any reaction of his (his duck alone takes his head down 91 mm).
 */
const STILL_MM = 40;

describe("Vince has not moved: the five lines of the script that say so, in the shop's gag nights", () => {
  it("the five lines are the five rows", () => {
    expect([...STILL_LINES].sort()).toEqual(ROWS.map((r) => r[1]).sort());
  });

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: from the thing to the end of his line he starts nothing but what the game makes him do, and his wrists and head stay within ${STILL_MM} mm of where they were`, async () => {
      await readTheList();
      const seated = await seatThree(tier, false);
      try {
        const vince = seated.men.Vince as unknown as { root: THREE.Object3D; drawAt(world: unknown, tick: number): unknown };
        const bone = (name: string): THREE.Object3D => {
          let found: THREE.Object3D | null = null;
          vince.root.traverse((o) => { if (!found && o.name === name) found = o; });
          if (!found) throw new Error(`no bone ${name}`);
          return found;
        };
        const parts = [bone("hand_L"), bone("hand_R"), bone("head")];
        const at = (): THREE.Vector3[] => parts.map((o) => o.getWorldPosition(new THREE.Vector3()));
        for (const [gag, line, mark] of ROWS) {
          const night = startNight({ preset: presetOfGag(gag) });
          const world = night.engine.world as World;
          let thingAt = -1, lineFrom = -1, lineTo = -1, marked = false, most = 0, drawn = 0;
          let home: THREE.Vector3[] | null = null;
          const began: string[] = [];
          let was = "";
          for (let n = 0; n < 2400; n += 1) {
            night.engine.step(1);
            const s = world.men.Vince!;
            if (thingAt < 0) {
              if ((world.game.happenings ?? []).some((e) => e.kind === "thing_done" && (e as { name?: string }).name === gag)) {
                thingAt = world.tick;
                vince.drawAt(world, world.tick);
                home = at();
                was = `${s.action}@${s.actionSince}`;
              }
              continue;
            }
            const said = world.talk.speaking.find((l) => l.lineId === line && l.speaker === "Vince");
            if (said) { if (lineFrom < 0) lineFrom = world.tick; lineTo = said.endTick; }
            if (mark !== null && typeof world.shop.marks.Vince[mark] === "number") marked = true;
            const now = `${s.action}@${s.actionSince}`;
            if (now !== was) { began.push(s.action); was = now; }
            // His body is read while he sits (a required move of the game is his to make, and is not a stillness).
            if (ACTIONS[s.action]?.kind !== "game") {
              vince.drawAt(world, world.tick);
              const p = at();
              for (let i = 0; i < p.length; i += 1) most = Math.max(most, p[i]!.distanceTo(home![i]!) * 1000);
              drawn += 1;
            }
            if (lineFrom >= 0 && world.tick >= lineTo) break;
          }
          const where = `${gag} (${line})`;
          expect(thingAt, `${where}: the thing is done`).toBeGreaterThan(0);
          expect(lineFrom, `${where}: his line is said`).toBeGreaterThan(thingAt);
          if (mark !== null) expect(marked, `${where}: the shop's mark ${mark} is on him`).toBe(true);
          // Nothing begun of his own: no reaction, no business; only what the game makes him do, and his rest after it.
          for (const action of began) expect(ACTIONS[action]?.kind === "game" || action === "idle", `${where}: he began "${action}"`).toBe(true);
          expect(most, `${where}: furthest a wrist or his head went`).toBeLessThanOrEqual(STILL_MM);
          console.log(`MEASURED (${tier}, the gag ${gag}): the thing on tick ${thingAt}, ${line} said ticks ${lineFrom} to ${lineTo}${mark ? `, ${mark} on him` : ""}; begun between them: ${began.length ? began.join(", ") : "nothing"}; ${drawn} ticks drawn at rest, his wrists and head at most ${most.toFixed(2)} mm from where they were on the thing's tick`);
        }
      } finally {
        seated.leave();
      }
    }, 240_000);
  }
});
