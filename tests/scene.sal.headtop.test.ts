// `headTop` AND THE MOUNTED HEAD (the lead, Dec 2, 2026, 3:25 PM MT). `build.headTop` of Sal's character
// (src/scenes/sal/character.ts, a share of his standing height) is the radius of the stand-in's head ball. It was
// read by eye off picture L and did not follow the built head, which is drawn at the scale of the body's node
// `sal_head_mount` (1.18). `npm run sal:places` now writes the share that follows it (places.json, `headTop`):
// the height of the mounted head's highest point above the stand-in's head point at rest, over his standing
// height. This test holds that number's meaning with no built file, and STATES what each reader of `headTop`
// changes by. character.ts and the puppet are not this folder's: whether the character holds the number is
// printed here and not held (the request is in src/scenes/sal/built/HANDOVER.md).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import places from "../src/scenes/sal/built/places.json";
import { SAL } from "../src/scenes/sal/character";
import type { Character } from "../src/scenes/sal/puppet/character";
import { frameOf, pointOf, sizesOf, trunkAtRest } from "../src/scenes/sal/puppet/pose";

type V3 = readonly [number, number, number];
const mm = (m: number): string => `${(m * 1000).toFixed(1)} mm`;
const dist = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const withTop = (headTop: number): Character => ({ ...SAL, build: { ...SAL.build, headTop } });

describe("Sal's headTop and the mounted head", () => {
  it("places.json holds the share, and with it the stand-in's head ball tops out at the mounted head's highest point, to 0.2 mm", () => {
    expect(places.headTop).toBeGreaterThan(0.05);
    expect(places.headTop).toBeLessThan(0.15);
    const ch = withTop(places.headTop);
    const top = trunkAtRest(ch, config).head[1] + sizesOf(ch, config).head;
    // the share is written to four places: 0.00005 of 1.494 m is under 0.1 mm
    expect(Math.abs(top - places.head.top[1]), `the ball's top ${top} against the head's ${places.head.top[1]}`).toBeLessThan(0.0002);
  });

  it("MEASURED what each reader of headTop changes by, from the character's number to the mounted head's (stated, not held)", () => {
    const [was, now] = [SAL, withTop(places.headTop)];
    const at = (ch: Character) => {
      const [fr, sz, tr] = [frameOf(ch.name, config), sizesOf(ch, config), trunkAtRest(ch, config)];
      return { sz, top: tr.head[1] + sz.head, hair: pointOf("hair", ch, fr, sz, tr) as V3, mouth: pointOf("mouth", ch, fr, sz, tr) as V3 };
    };
    const [a, b] = [at(was), at(now)];
    const follows = Math.abs(SAL.build.headTop - places.headTop) < 5e-5;
    const sum = (ch: Character): number => ch.build.legs + ch.build.trunk + ch.build.neck + ch.build.headTop;
    console.log(
      `MEASURED: the character holds headTop ${SAL.build.headTop}; the mounted head asks ${places.headTop} (its highest point is at ${places.head.top[1]} m; the stand-in's ball tops out at ${a.top.toFixed(4)} m, ${mm(a.top - places.head.top[1])} above it). ${follows ? "THE CHARACTER FOLLOWS IT." : "THE CHARACTER DOES NOT FOLLOW IT YET (src/scenes/sal/character.ts is not this folder's)."} ` +
        `From ${SAL.build.headTop} to ${places.headTop}, each reader: ` +
        `(1) pose.ts line 57, the head ball's radius (sizesOf().head, the pose's headRadius; the stand-in's drawn head, draw.ts line 127; the head solid of manSolids, api.ts line 87): ${mm(a.sz.head)} to ${mm(b.sz.head)}, ${mm(b.sz.head - a.sz.head)}. ` +
        `(2) pose.ts line 176, the point "hair" his hand goes to in "fix his hair" (the touch on his head): moves ${mm(dist(a.hair, b.hair))} (${mm(b.hair[1] - a.hair[1])} in height), to ${mm(b.hair[1] - places.head.top[1])} from the mounted head's highest point in height (was ${mm(a.hair[1] - places.head.top[1])}). ` +
        `(3) pose.ts line 174, the point "mouth" a hand goes to: moves ${mm(dist(a.mouth, b.mouth))}. ` +
        `(4) pose.ts line 554, the pose's mouth: 0.98 of the radius along its own line, ${mm(0.98 * (b.sz.head - a.sz.head))}. ` +
        `(5) api.ts line 38, headBox (the box no caption may cover): each half side is 1.2 radii, ${mm(1.2 * a.sz.head)} to ${mm(1.2 * b.sz.head)}, ${mm(1.2 * (b.sz.head - a.sz.head))}. ` +
        `(6) pose.ts line 52, sizesOf().standing: ${mm(a.sz.standing)} to ${mm(b.sz.standing)}, ${mm(b.sz.standing - a.sz.standing)}; no code outside pose.ts reads it. The four shares add up to ${sum(was).toFixed(4)} with the character's number and ${sum(now).toFixed(4)} with the mounted head's (puppet/character.ts line 7 says they add up to 1). ` +
        `(7) api.ts line 84, h = headRadius / headTop: the same height either way, so the limbs' and the trunk's solids do not change.`,
    );
    expect(b.sz.head).toBeGreaterThan(0);
  });
});
