// One sound cut from a take of two, at no call (the lead's mail B937 (2), Dec 5, 2026, 11:26 AM MT): "Cut each take
// at its silence and keep one sound: the stretch with the higher peak if it is 0.30 s or longer and passes the
// stop-start check by itself, else the other; the ends by the tool's own rule. Keep both stretches in the proposals
// folder so the other can be put in at no call. Each ships named to listen to first, none is called a laugh ... If
// neither stretch of a row passes, the row stays silent." No call is made here. What is held: the rule's choice,
// that only the lead's five rows can go this road, what the four rows that were cut carry, and that the fifth,
// whose takes hold no silence by the tool's rule, has no file.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
// @ts-expect-error a plain module with no types
import { ONE_SOUND, pickOneSound } from "../pipeline/sound/onesound.mjs";
// @ts-expect-error a plain module with no types
import { measuredReasons } from "../pipeline/sound/listenfirst.mjs";
// @ts-expect-error a plain module with no types
import { stopStartOf } from "../pipeline/sound/lib/noword.mjs";

const s = (peakDb: number, soundSeconds: number, stopStart = false) => ({ peakDb, soundSeconds, stopStart });
const CUT = ["F1.22", "F1.25", "F1.27", "F1.29"];
// F1.26 was the row that stayed silent (B937 (2)) until the lead's mail B979 (3) gave it one third take, worded
// "[dry] Hah!", "kept only if the tool does not name it stop-start". It was bought Dec 5, 2026, 1:10 PM MT, and kept.
const THIRD = ["F1.26"];

describe("one sound cut from a take of two (B937 (2))", () => {
  it("keeps the stretch with the higher peak if its sound is 0.30 s or longer and the stop-start check does not name it, else the other", () => {
    expect(pickOneSound([s(-8.2, 0.55), s(-1.1, 0.23)])).toBe(0); // the louder one is too short
    expect(pickOneSound([s(-6.3, 0.44), s(-1.7, 0.46)])).toBe(1); // the louder one, long enough
    expect(pickOneSound([s(-1.5, 0.51), s(-0.9, 0.3)])).toBe(1); // 0.30 s is long enough
    expect(pickOneSound([s(-1.5, 0.51), s(-0.9, 0.29)])).toBe(0);
    expect(pickOneSound([s(-1.5, 0.51), s(-1.5, 0.51)])).toBe(0); // a tie: the first
    expect(pickOneSound([s(-1.5, 0.51, true), s(-3, 0.4)])).toBe(1); // the louder one is named stop-start
    expect(pickOneSound([s(-1.5, 0.51), s(-0.9, 0.5, true)])).toBe(0);
    // The other need not be 0.30 s long (the lead's words name the length for the louder one alone), but the
    // stop-start check must not name it; if it does, neither is kept and the row stays silent.
    expect(pickOneSound([s(-7, 0.12), s(-0.3, 0.24)])).toBe(0);
    expect(pickOneSound([s(-7, 0.12, true), s(-0.3, 0.24)])).toBe(-1);
    expect(pickOneSound([s(-7, 0.4, true), s(-0.3, 0.5, true)])).toBe(-1);
    expect(pickOneSound([s(-7, 0.4)])).toBe(-1);
  });

  it("is for the lead's five rows only, and four of them carry one sound of their first take", () => {
    expect(ONE_SOUND.rows).toEqual(["F1.22", "F1.25", "F1.26", "F1.27", "F1.29"]);
    expect(ONE_SOUND.minSoundSeconds).toBe(0.3);
    const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
    for (const id of CUT) {
      const cut = JSON.parse(readFileSync(`audio/voice/cuts/${id}.json`, "utf8"));
      expect(cut.oneSound.rule).toContain("B937 (2)");
      expect(cut.take).toBe(`${id}.take1`);
      expect(cut.oneSound.take).toBe(cut.take);
      // One burst: the four lines of B612 (2) name no cut of one burst.
      expect(cut.noWord.bursts.count).toBe(1);
      expect(stopStartOf(cut.noWord.bursts).named).toBe(false);
      // The rule's choice, read again from the record's own numbers.
      const { peaksDb, soundSeconds, kept } = cut.oneSound;
      expect(["first", "second"][pickOneSound([s(peaksDb.first, soundSeconds.first), s(peaksDb.second, soundSeconds.second)])]).toBe(kept);
      // The cut starts and ends in the take's silence; its two ends lie in the take, the silence between them not in it.
      const { start, end } = cut.scene;
      const { silence, takePeakDb, first20Db, last20Db } = cut.oneSound;
      if (kept === "first") expect(end).toBeLessThanOrEqual((silence.from + silence.to) / 2 + 0.001);
      else expect(start).toBeGreaterThanOrEqual((silence.from + silence.to) / 2 - 0.001);
      expect(Math.max(first20Db, last20Db)).toBeLessThanOrEqual(takePeakDb - 40);
      expect(cut.seconds).toBeCloseTo(end - start, 2);
      // The file in the game's folder is the proposal's file, byte for byte; every other stretch lies beside it.
      const sha = (f: string) => createHash("sha256").update(readFileSync(f)).digest("hex").slice(0, 16);
      expect(sha(`audio/voice/cuts/${id}.wav`)).toBe(cut.oneSound.sha256);
      expect(sha(cut.oneSound.keptFile)).toBe(cut.oneSound.sha256);
      expect(cut.oneSound.others.length).toBe(3);
      for (const o of cut.oneSound.others) expect(existsSync(o.file)).toBe(true);
      // It ships, and its length in the game's list is the cut's.
      expect(manifest.items[id].pieces[0].seconds).toBeCloseTo(cut.seconds, 2);
      // Named to listen to first, with its reason once; not called by a kind of sound.
      const reasons = measuredReasons(cut, "", null) as string[];
      expect(reasons.filter((r) => r.startsWith("one sound cut from a take of two, at no call")).length).toBe(1);
      expect(reasons.join(" ")).toContain("It is not called a laugh");
      expect(reasons.join(" ")).toContain("UNKNOWN to the build");
    }
  });

  it("a row whose takes hold no silence by the tool's own rule is not cut: it is silent, or it holds its one third take whole (B979 (3))", () => {
    const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
    for (const id of THIRD) {
      const cut = JSON.parse(readFileSync(`audio/voice/cuts/${id}.json`, "utf8"));
      expect(cut.oneSound, id).toBeUndefined(); // nothing was cut from a take of two
      expect(cut.take, id).toBe(`${id}.take1.third`);
      expect(cut.noWord.bursts.count, id).toBe(1);
      expect(cut.noWord.bursts.stopStart.named, id).toBe(false);
      expect(existsSync(`audio/voice/cuts/${id}.wav`)).toBe(true);
      expect(manifest.items[id].pieces[0].file).toBe(`voice/${id}`);
    }
  });
});
