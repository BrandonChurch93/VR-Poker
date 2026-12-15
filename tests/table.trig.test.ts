// B8037 (3): the table's own sine, cosine, arc cosine, arc tangent (of one and of two) and logarithm (src/scenes/table/trig.ts)
// are plain arithmetic, so they give the same bits in every engine. Two things are held here:
//  (a) fixed inputs give stored bits (these rows hold in any engine);
//  (b) in Node 20, whose Math is the same sums, 200,000 made-up inputs of each give Node's own bits, so that
//      taking the engine's Math out changes no number of a Node run. (b) is a measure of THIS Node; a Node
//      whose Math is other sums would turn (b) red and leave (a) green.
import { describe, expect, it } from "vitest";
import {
  acosOf,
  atan2Of,
  atanOf,
  cosOf,
  logOf,
  sinOf,
} from "../src/scenes/table/trig";

const hex = (x: number): string => {
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, x);
  return view.getBigUint64(0).toString(16).padStart(16, "0");
};
const made = (seed: number) => {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    return s / 4294967296;
  };
};

describe("the table's own trigonometry", () => {
  it("fixed inputs give stored bits", () => {
    const rows: [string, number, string][] = [
      ["sin 1.1622471494474964", sinOf(1.1622471494474964), "3fed5dc88cd86411"],
      ["cos 0.1", cosOf(0.1), "3fefd712f9a817c0"],
      [
        "sin half of 25 degrees",
        sinOf(0.43633231299858244 / 2),
        "3fcbb44b13b62572",
      ],
      [
        "cos half of 25 degrees",
        cosOf(0.43633231299858244 / 2),
        "3fef3dd11fb974b6",
      ],
      ["sin pi", sinOf(Math.PI), hex(1.2246467991473532e-16)],
      ["cos pi", cosOf(Math.PI), hex(-1)],
      ["sin 0", sinOf(0), hex(0)],
      ["cos 0", cosOf(0), hex(1)],
      ["atan2 1 1", atan2Of(1, 1), hex(0.7853981633974483)],
      ["atan2 0 -1", atan2Of(0, -1), hex(Math.PI)],
      [
        "atan2 0.4363323129985824",
        atan2Of(0.4363323129985824, 0.37 + 0.4363323129985824 * 0.61),
        "3fe33cedb4560fad",
      ],
      ["acos 1", acosOf(1), hex(0)],
      ["acos 0", acosOf(0), hex(1.5707963267948966)],
      ["acos -1", acosOf(-1), hex(Math.PI)],
      ["log 1", logOf(1), hex(0)],
      [
        "log 0.4363323129985824",
        logOf(0.4363323129985824 + 1e-9),
        "bfea8a0b65c32584",
      ],
    ];
    const wrong = rows
      .filter(([, got, want]) => hex(got) !== want)
      .map(([name, got, want]) => `${name}: ${hex(got)} for ${want}`);
    expect(wrong).toEqual([]);
  });

  it("in this Node, 200,000 made-up inputs of each give Node's own bits", () => {
    const rnd = made(99);
    const differ = { sin: 0, cos: 0, atan2: 0, atan: 0, acos: 0, log: 0 };
    const N = 200000;
    for (let i = 0; i < N; i++) {
      const x = (rnd() - 0.5) * (i % 5 === 0 ? 200 : 2 * Math.PI);
      const y = (rnd() - 0.5) * 3;
      const u = rnd();
      const big = u * (i % 3 === 0 ? 1000 : 1) + 1e-12;
      if (hex(sinOf(x)) !== hex(Math.sin(x))) differ.sin++;
      if (hex(cosOf(x)) !== hex(Math.cos(x))) differ.cos++;
      if (hex(atan2Of(y, x)) !== hex(Math.atan2(y, x))) differ.atan2++;
      if (hex(atanOf(x)) !== hex(Math.atan(x))) differ.atan++;
      if (hex(acosOf(u * 2 - 1)) !== hex(Math.acos(u * 2 - 1))) differ.acos++;
      if (hex(logOf(big)) !== hex(Math.log(big))) differ.log++;
    }
    console.log(
      `TRIG of ${N}: differ from Node ${process.version} sin ${differ.sin}, cos ${differ.cos}, atan2 ${differ.atan2}, atan ${differ.atan}, acos ${differ.acos}, log ${differ.log}`,
    );
    expect(differ).toEqual({
      sin: 0,
      cos: 0,
      atan2: 0,
      atan: 0,
      acos: 0,
      log: 0,
    });
  });
});
