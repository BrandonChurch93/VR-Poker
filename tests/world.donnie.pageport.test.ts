// B4417, lead, Dec 8, 2026, 7:14 PM MT, from the page's builder: "tests/world.donnie.mouthpage.test.ts ... picks its own port at
// line 287, 4900 + a random number under 400, handed to vite with --strictPort at line 288. That range holds 5060 and 5061, which the
// browser refuses; this is the unsafe port you met. If that file is yours: in a commit of its own, line 287 takes its port from
// freePort in tools/lib/page.mjs (it listens on port 0), with a unit row first that fails while the file names a range holding 5060
// or 5061." The death it names: a run of the page's rough rows on Dec 8 at 6:51 PM MT ended in net::ERR_UNSAFE_PORT at
// http://127.0.0.1:5061/ before any row was read. STATED by the lead (B4378 (3)): 5060 and 5061 are on the browser's list of blocked
// ports. This file reads the two page files of Donnie's second mouth as text and draws nothing: a range is a number plus a random
// number under another number, as the files write it.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const REFUSED = [5060, 5061];
const FILES = ["tests/world.donnie.mouthpage.test.ts", "tests/world.donnie.fardots.test.ts"];
const RANGE = /(\d{3,5})\s*\+\s*Math\.floor\(\s*Math\.random\(\)\s*\*\s*(\d+)\s*\)/g;

describe("the page files of Donnie's second mouth are handed no port the browser refuses (B4417)", () => {
  for (const file of FILES) {
    it(`${file} names no range of ports that holds ${REFUSED.join(" or ")}`, () => {
      const text = fs.readFileSync(path.join(ROOT, file), "utf8");
      const ranges = [...text.matchAll(RANGE)].map((m) => ({ from: Number(m[1]), to: Number(m[1]) + Number(m[2]) - 1, line: text.slice(0, m.index).split("\n").length }));
      const holding = ranges.filter((r) => REFUSED.some((p) => p >= r.from && p <= r.to));
      console.log(`[pageport] ${file}: ${ranges.length} range(s) of ports named: ${ranges.map((r) => `${r.from} to ${r.to} at line ${r.line}`).join("; ") || "none"}; holding ${REFUSED.join(" or ")}: ${holding.length}`);
      expect(holding.map((r) => `${r.from} to ${r.to} at line ${r.line}`), "ranges that hold a refused port").toEqual([]);
    });
  }
});
