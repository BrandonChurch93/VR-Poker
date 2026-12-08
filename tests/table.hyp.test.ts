/**
 * The table's own Math.hypot (src/scenes/table/hyp.ts; the lead's B2100, 3: "The 70.95 MB while the night is
 * made stays NOT MET by name; take it after the way's search, as you wrote, cause first").
 *
 * The cause, MEASURED Dec 6, 2026 (V8's sampling of the heap, one sample every 4,096 bytes, the collected
 * counted; night.first of seed 2): the table's set-up made 264.07 MB, 68.50 MB of them inside Math.hypot
 * itself, which makes a row of numbers on every call. Row 1 holds hyp2, hyp3 and hyp4 against Math.hypot bit
 * for bit, so that no place, gap or way moves by the change. Row 2 holds that no file of the table calls
 * Math.hypot. SEEN FAILING (MEASURED) on 6db29687: 186 calls in 13 of 23 files. The MB are read in
 * tests/table.steady-alloc.test.ts, where the night is made.
 * Headset: UNKNOWN; the MB are Node's on this machine.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { hyp2, hyp3, hyp4 } from "../src/scenes/table/hyp";

const two = new Float64Array(2);
const bits = new BigUint64Array(two.buffer);
/** The same number to the last bit (a NaN is a NaN; 0 is not -0). */
const same = (a: number, b: number): boolean => {
  if (a !== a && b !== b) return true;
  two[0] = a;
  two[1] = b;
  return bits[0] === bits[1];
};

const ODD = [0, -0, NaN, Infinity, -Infinity, 5e-324, 1e-320, 1.7976931348623157e308, 1e200, -1e200, 1e-200, 1, -1, 0.1, 3, 4, 0.517];
const PAIRS = 1_000_000;

describe("the table's own Math.hypot (hyp.ts; B2100, 3)", () => {
  it(`hyp2, hyp3 and hyp4 give Math.hypot's number to the last bit: every two, three and four of ${ODD.length} odd numbers, and ${PAIRS.toLocaleString("en-US")} drawn fours of the table's sizes and of any size`, () => {
    let seed = 12345;
    const rnd = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const drawn = (): number => {
      const r = rnd();
      if (r < 0.05) return ODD[Math.floor(rnd() * ODD.length)]!;
      if (r < 0.6) return (rnd() - 0.5) * 1.2; // metres on the felt
      if (r < 0.8) return (rnd() - 0.5) * 10 ** Math.floor(rnd() * 40 - 20);
      return (rnd() - 0.5) * 2 ** Math.floor(rnd() * 2000 - 1000);
    };
    let read = 0;
    const off: string[] = [];
    const hold = (mine: number, its: number, what: string): void => {
      read++;
      if (!same(mine, its) && off.length < 5) off.push(`${what}: ${mine} against ${its}`);
    };
    for (const a of ODD) for (const b of ODD) {
      hold(hyp2(a, b), Math.hypot(a, b), `hyp2(${a}, ${b})`);
      for (const c of ODD) {
        hold(hyp3(a, b, c), Math.hypot(a, b, c), `hyp3(${a}, ${b}, ${c})`);
        for (const d of ODD) hold(hyp4(a, b, c, d), Math.hypot(a, b, c, d), `hyp4(${a}, ${b}, ${c}, ${d})`);
      }
    }
    for (let i = 0; i < PAIRS; i++) {
      const a = drawn();
      const b = drawn();
      const c = drawn();
      const d = drawn();
      hold(hyp2(a, b), Math.hypot(a, b), `hyp2(${a}, ${b})`);
      hold(hyp3(a, b, c), Math.hypot(a, b, c), `hyp3(${a}, ${b}, ${c})`);
      hold(hyp4(a, b, c, d), Math.hypot(a, b, c, d), `hyp4(${a}, ${b}, ${c}, ${d})`);
    }
    console.log(`MEASURED hyp2, hyp3, hyp4 against Math.hypot: ${read.toLocaleString("en-US")} numbers read, ${off.length} not the same to the last bit`);
    expect(read).toBeGreaterThan(3 * PAIRS);
    expect(off, "numbers that are not Math.hypot's to the last bit (the first five)").toEqual([]);
  });

  // What the place rule's telling-off stands on (letgo.ts, the function letGoShortAt gives back; the eighteenth
  // row of tests/table.steady-alloc.test.ts): a standing thing is passed by without hyp2 when it is far enough
  // along x or along z alone. That passes by only what hyp2 would pass by when (1) hyp2 gives no less than
  // the greater of its two sizes, and (2) taking two reaches off the one and off the other leaves the first no
  // less. Held here over every two of the odd numbers that are numbers, and drawn pairs with drawn reaches.
  it(`hyp2 gives no less than the greater of its two sizes, and less two reaches it is no less either: every two of the odd numbers, and ${PAIRS.toLocaleString("en-US")} drawn pairs`, () => {
    let seed = 24680;
    const rnd = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const drawn = (): number => {
      const r = rnd();
      if (r < 0.05) return ODD[Math.floor(rnd() * ODD.length)]!;
      if (r < 0.6) return (rnd() - 0.5) * 1.2; // metres on the felt
      if (r < 0.8) return (rnd() - 0.5) * 10 ** Math.floor(rnd() * 40 - 20);
      return (rnd() - 0.5) * 2 ** Math.floor(rnd() * 2000 - 1000);
    };
    let read = 0;
    const off: string[] = [];
    const hold = (a: number, b: number, p: number, q: number): void => {
      if (a !== a || b !== b) return; // not a number: the rule tells nothing off and asks hyp2
      read++;
      const ax = a < 0 ? -a : a;
      const bx = b < 0 ? -b : b;
      const most = ax > bx ? ax : bx;
      const h = hyp2(a, b);
      if (!(h >= most) && off.length < 5) off.push(`hyp2(${a}, ${b}) = ${h}, under ${most}`);
      // Where the two reaches leave a number on both sides (not Infinity less Infinity).
      const less = most - p - q;
      const hLess = h - p - q;
      if (less === less && hLess === hLess && !(hLess >= less) && off.length < 5) off.push(`hyp2(${a}, ${b}) - ${p} - ${q} = ${hLess}, under ${less}`);
    };
    for (const a of ODD) for (const b of ODD) for (const p of [0, 0.02, 0.3]) hold(a, b, p, 0.04);
    for (let i = 0; i < PAIRS; i++) {
      const a = drawn();
      const b = drawn();
      hold(a, b, rnd() * 0.4, rnd() * 0.4);
    }
    console.log(`MEASURED hyp2 against the greater of its two sizes, plain and less two reaches: ${read.toLocaleString("en-US")} pairs read, ${off.length} under it`);
    expect(read).toBeGreaterThan(PAIRS * 0.8);
    expect(off, "pairs where hyp2 gives less than the greater of its two sizes (the first five)").toEqual([]);
  });

  it("no file of the table calls Math.hypot (each call makes a row of numbers)", () => {
    const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../src/scenes/table");
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".ts")).sort();
    const calls: string[] = [];
    let all = 0;
    for (const f of files) {
      const lines = fs.readFileSync(path.join(dir, f), "utf8").split("\n");
      let n = 0;
      for (const line of lines) {
        const code = line.replace(/^\s*(\/\/|\*|\/\*).*$/, "");
        n += code.split(/Math\s*\.\s*hypot\s*\(/).length - 1;
        n += /\bhypot\b\s*[,}]/.test(code) && /Math\b/.test(code) ? 1 : 0; // taken out of Math by name
      }
      if (n > 0) calls.push(`${f} ${n}`);
      all += n;
    }
    console.log(`MEASURED Math.hypot in src/scenes/table: ${all} calls in ${calls.length} of ${files.length} files${calls.length ? ` (${calls.join(", ")})` : ""}`);
    expect(files.length, "files of the table read (the count counts)").toBeGreaterThan(15);
    expect(calls, "files of the table that call Math.hypot, with how many calls").toEqual([]);
  });
});
