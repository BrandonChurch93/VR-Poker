// A SIP CUT ON ITS FIRST STEPS GOES TO REST BY THE STRAIGHT MIX, AND THE HAND STAYS OUT OF HIS STANDING GLASS
// (the lead's ruling B1519 (2), Dec 6, 2026: "for a sip cut after each of its first 4 drawn steps, at each yaw
// of your set, the straight mix to rest read at every 0.1 of the mix on both tiers: 0 mm of any finger or the
// palm inside the standing glass").
//
// A sip is itself a going-over from his rest on its first BLEND_STEPS drawn steps. On 48b2fd9d, cut by his rest
// on one of them, it gets no way of the clip's own steps (src/scenes/men/drawn.ts, `goingOver`) and goes to rest
// by the straight mix on every bone. The reader is src/scenes/men/sipmix.tool.ts: tests/men.sipcuthome.test.ts's
// own world and drawing, the look written so the look's shoulders stand at each of 13 turns from -20 to 20
// degrees, every drawn step of the way to rest drawn by the man's own `drawAt`, a going-over read at every 0.1
// of its mix from 0.1 to 0.9, and the glass hand's points read against the glass as the page draws it. The
// reader does not ask how the way is made: it reads what is drawn, so the row holds a mend in the going-over
// and a mend in the poses alike.
//
// The bar is 0 mm. It fails on 48b2fd9d for Donnie on both tiers (his open hand at the pose glass_way, mixed to
// rest after a cut after step 3, goes through the glass: at yaw 0.0 10.5 mm on the film tier and 10.1 mm on the
// rough, sip.2 at 0.4 of the mix, middle_3_R; the deepest 33.6 mm at yaw 12.1, sip.1 at 0.3; 0 mm from -20.0 to
// -5.8) and passes for Vince at all 13 turns.
import { describe, expect, it } from "vitest";
import { BLEND_STEPS } from "../src/scenes/men/drawn";
import { readSipMix, TURNS } from "../src/scenes/men/sipmix.tool";

describe("a sip cut on one of its first drawn steps: the straight mix to rest keeps the hand out of his standing glass (B1519 (2))", () => {
  for (const who of ["Donnie", "Vince"] as const) {
    for (const tier of ["rough", "film"] as const) {
      it(`${who}, ${tier}: 0 mm of the glass hand inside his standing glass at every 0.1 of the mix, at every turn`, async () => {
        const r = await readSipMix(tier, who);
        const deepest = r.rows.reduce((a, x) => (x.mm > a.mm ? x : a));
        const nearest = r.rows.reduce((a, x) => (x.nearest < a.nearest ? x : a));
        console.log(`MEASURED ${who} ${tier} (${r.bodies}; the sound's list read; no night walked past 4 ticks): ${r.cuts} cuts, each sip after each of its first ${BLEND_STEPS} drawn steps at ${r.rows.length} turns of the look's shoulders (${r.rows[0]!.yaw.toFixed(1)} to ${r.rows[r.rows.length - 1]!.yaw.toFixed(1)} degrees); ${r.rows.reduce((a, x) => a + x.reads, 0)} poses read, every drawn step of the way to rest, ${r.rows.reduce((a, x) => a + x.mixed, 0)} of them shares of a going-over (each of its steps at its own share and 0.1 under it, the last also 0.1 over it); the deepest point of the hand inside the glass ${deepest.mm.toFixed(1)} mm${deepest.where ? ` (yaw ${deepest.yaw.toFixed(1)}, ${deepest.where})` : ""}; points more than 2 mm inside: wall ${r.rows.reduce((a, x) => a + x.wall, 0)}, hollow ${r.rows.reduce((a, x) => a + x.hollow, 0)}; the nearest ${nearest.nearest.toFixed(1)} mm outside the wall (yaw ${nearest.yaw.toFixed(1)}); turns that read over 0 mm: ${r.rows.filter((x) => x.mm > 0).map((x) => `${x.yaw.toFixed(1)}: ${x.mm.toFixed(1)} mm`).join(", ") || "none"}`);
        expect(r.rows.length).toBe(TURNS.length);
        // every turn asked for is stood at, within a degree (a look that cannot reach a turn would read another)
        for (let i = 0; i < TURNS.length; i++) expect(Math.abs(r.rows[i]!.yaw - TURNS[i]!)).toBeLessThan(1);
        for (const row of r.rows) expect(row.reads).toBeGreaterThanOrEqual((r.cuts / r.rows.length) * BLEND_STEPS);
        expect(r.rows.flatMap((x) => x.each.map((line) => `yaw ${x.yaw.toFixed(1)}: ${line}`))).toEqual([]);
        expect(deepest.mm).toBe(0);
      });
    }
  }
});
