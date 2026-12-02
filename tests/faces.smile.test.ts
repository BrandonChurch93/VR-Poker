// A BODY SMILE TAKES THE REST FACE'S FROWN AND SHRUG AWAY AS IT COMES IN (`faces.live.smileTakesAway`).
// Sal's rest face holds mouthFrown 0.4 on both sides and mouthShrugLower 0.6; a smile laid on top of them
// is a smile over a frown. With the key in the config the rest face lets go of each listed shape by its
// share of the smile. A config without the key gives the face of before, number for number.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt, restOf, restUnderSmile, smileTakesAwayOf } from "../src/faces";

const AWAY = { mouthFrownLeft: 1, mouthFrownRight: 1, mouthShrugLower: 1 };
const live = config.faces.live as unknown as Record<string, unknown>;
// the face of before the key: a key that names no shape takes nothing away
const without = { ...config, faces: { ...config.faces, live: { ...live, smileTakesAway: {} } } } as unknown as typeof config;
const withKey = (away: Record<string, number>) => ({ ...config, faces: { ...config.faces, live: { ...live, smileTakesAway: away } } }) as unknown as typeof config;
const face = (c: typeof config, man: "Sal" | "Vince", smile: number | undefined) => faceAt({ man, world: emptyWorld(c, 7), tick: 600, config: c, stepped: false, body: smile === undefined ? undefined : { smile } }).shapes;
const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-9);

describe("a body smile and the rest face (faces.live.smileTakesAway)", () => {
  const rest = restOf("Sal", config);
  const mix = (config.faces.live as unknown as { smileMix: Record<string, number> }).smileMix;

  it("Sal's rest face holds the frown and the shrug this is about", () => {
    expect([rest.mouthFrownLeft, rest.mouthFrownRight, rest.mouthShrugLower]).toEqual([0.4, 0.4, 0.6]);
  });

  it("the config of today takes the whole frown and the whole shrug away", () => {
    expect(smileTakesAwayOf(config)).toEqual(AWAY);
  });

  it("a key that names no shape: the smile is laid on top and the rest face keeps all of its frown and shrug", () => {
    expect(smileTakesAwayOf(without)).toEqual({});
    for (const s of [0, 0.25, 0.5, 0.75, 1]) {
      const f = face(without, "Sal", s);
      expect([f.mouthFrownLeft, f.mouthFrownRight, f.mouthShrugLower]).toEqual([0.4, 0.4, 0.6]);
      near(f.mouthSmileLeft!, mix.mouthSmileLeft! * s);
    }
  });

  it("with the key: at body.smile 0.25, 0.5, 0.75 and 1 the frown and the shrug are less by that share, and gone at 1", () => {
    const c = withKey(AWAY);
    for (const s of [0.25, 0.5, 0.75, 1]) {
      const f = face(c, "Sal", s);
      near(f.mouthFrownLeft!, 0.4 * (1 - s));
      near(f.mouthFrownRight!, 0.4 * (1 - s));
      near(f.mouthShrugLower!, 0.6 * (1 - s));
      near(f.mouthSmileLeft!, mix.mouthSmileLeft! * s);
      near(f.cheekSquintLeft!, mix.cheekSquintLeft! * s);
      // nothing else of the rest face moves: the cigar is held as before
      expect(f.sal_cigarClench).toBe(rest.sal_cigarClench);
    }
  });

  it("no smile, or no body numbers at all: the rest face whole, the same with and without the key", () => {
    const c = withKey(AWAY);
    expect(face(c, "Sal", 0)).toEqual(face(without, "Sal", 0));
    expect(face(c, "Sal", undefined)).toEqual(face(without, "Sal", undefined));
    expect(restUnderSmile(rest, c, undefined)).toBe(rest);
  });

  it("a share under 1 leaves the rest of the shape, and a smile past 1 counts as 1", () => {
    const c = withKey({ mouthFrownLeft: 0.5 });
    const f = face(c, "Sal", 3);
    near(f.mouthFrownLeft!, 0.2);
    expect([f.mouthFrownRight, f.mouthShrugLower]).toEqual([0.4, 0.6]);
  });

  it("a man whose rest face holds none of the listed shapes is as before", () => {
    expect(face(withKey(AWAY), "Vince", 1)).toEqual(face(without, "Vince", 1));
  });
});
