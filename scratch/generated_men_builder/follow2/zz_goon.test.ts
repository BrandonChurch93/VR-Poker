import { writeFileSync } from "node:fs";
import { expect, test } from "vitest";
import { MEN, seatMen } from "./men.reach.helpers";

test("goOn's n by clip and grab", async () => {
  const seated = await seatMen("rough");
  const out: string[] = [];
  for (const who of MEN) {
    const r = seated.reach[who];
    for (const clip of r.clips) {
      const n = r.grabsOf(clip).length;
      const row: number[] = [];
      for (let g = 0; g < n; g++) row.push(r.goOnOf(clip, g));
      out.push(`${who} ${clip} grabs ${n} goOn n by grab [${row.join(",")}]`);
    }
  }
  writeFileSync(process.env.GOON_OUT ?? "/tmp/gen/wr/follow2/goon.txt", out.join("\n") + "\n");
  expect(out.length).toBeGreaterThan(0);
}, 120000);
