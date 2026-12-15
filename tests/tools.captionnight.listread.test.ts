// The caption measure of the page's night: with the sound's list read (src/sound/testing/listread.ts) a line lasts
// its voice file's length, as on the page in a capture, and the measure says which night it measured.
// The list cannot be un-read in a process, so this file is apart from tests/tools.captionnight.test.ts.
import { describe, expect, it } from "vitest";
import { readTheList } from "../src/sound/testing/listread";
import { captionLine, measureNight } from "../tools/lib/caption-night";

describe("the caption measure with the list read", () => {
  it("says the night is the page's: the list read", async () => {
    const read = await readTheList();
    expect(read.linesTimed).toBeGreaterThan(0);
    const n = measureNight(1987, { ceiling: 600 });
    expect(n.threw).toBeNull();
    expect(n.timed).toBe("the list read");
    expect(n.linesTimed).toBe(read.linesTimed);
    expect(captionLine(n)).toContain("seed 1987, capture, the list read: ");
  });
});
