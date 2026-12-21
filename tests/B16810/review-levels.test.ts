// The auditions are dry and share a gain. They are not measurements at the player's seat.
import { describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-expect-error plain JavaScript helper command
import { cardsOf, levelOf, levelWords, planOf, referenceWords, soundOf, timelineOf } from "../../tools/sampler.mjs";
// @ts-expect-error plain JavaScript helper command
import { inRoomLevelWords, roomLevelFoot } from "../../tools/talkreview.mjs";
// @ts-expect-error plain JavaScript helper command
import { roomOf } from "../../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper command
import { RATE } from "../../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper command
import { cardsWholeOf, drawCardsWhole } from "../../tools/lib/cardvideo.mjs";

const json = (path: string) => JSON.parse(readFileSync(new URL("../../" + path, import.meta.url), "utf8"));
const cfg = json("config/showcase.json");
const { width, height, fps } = cfg.formats.preview;
const held = { lufs: -19.79, truePeakDb: -1.18, programGainDb: 10.47, heldByPeak: true };
const bed = (row: string) => ({ class: "bed", row });

describe("review levels after the final peak hold", () => {
  it("reports one signed difference for each row, not each take, while keeping the old class reference", () => {
    const pieces = ["bed.room_tone", "bed.neon", "bed.fan_motor", "bed.neon", "bed.street"].map(bed);
    const level = levelOf(held, pieces, cfg.mix);
    expect(level).toMatchObject({ beds: 5, bedsAboveGameDb: 10.47, bedGameLufs: -43, shortOfProgramDb: 1.79 });
    expect(level.nominal).toEqual([
      { row: "bed.room_tone", trimDb: -6, samplerMinusGameDb: 16.47 },
      { row: "bed.neon", trimDb: -3, samplerMinusGameDb: 13.47 },
      { row: "bed.fan_motor", trimDb: -3, samplerMinusGameDb: 13.47 },
      { row: "bed.street", trimDb: -3, samplerMinusGameDb: 13.47 },
    ]);
    expect(referenceWords(level)).toContain("bed.room_tone +16.47; bed.neon, bed.fan_motor, bed.street +13.47");
    expect(levelWords(level)).toContain("before individual trims");
    expect(levelWords(level)).toContain("1.79 dB under");
  });

  it("uses a sound's row, not its piece name, and never applies the game's trim to the dry mix", () => {
    const item = { id: "fan.tick.2", row: "fan.tick", index: 1, file: "tick", seconds: 1 };
    const timeline = timelineOf([item], fps);
    const samples = Float32Array.from({ length: RATE }, (_, i) => 0.05 * Math.sin(2 * Math.PI * 440 * i / RATE));
    const read = () => samples.slice();
    const run = (trimDb: Record<string, number>) => soundOf(timeline, { ...cfg, mix: { ...cfg.mix, trimDb } }, { fps, read, bedIds: new Set() });
    const a = run(cfg.mix.trimDb);
    const b = run({});
    expect(a.pieces[0]).toMatchObject({ id: item.id, row: item.row, class: "sound" });
    expect(Buffer.from(a.left.buffer).equals(Buffer.from(b.left.buffer))).toBe(true);
    expect(Buffer.from(a.right.buffer).equals(Buffer.from(b.right.buffer))).toBe(true);
    const level = levelOf({ ...held, programGainDb: -4.25 }, a.pieces, cfg.mix);
    expect(referenceWords(level)).toContain("fan.tick -1.25");
    expect(levelWords(level)).not.toContain("bed");
  });

  it("keeps untrimmed rows in the record without claiming a seat measurement", () => {
    const level = levelOf(held, [bed("bed.hum"), { class: "sound" }], { ...cfg.mix, trimDb: undefined });
    expect(level.nominal).toEqual([{ row: "bed.hum", trimDb: 0, samplerMinusGameDb: 10.47 }]);
    expect(referenceWords(level)).toContain("before individual trims");
    expect(referenceWords(level)).not.toContain("bed.hum");
  });

  it.each([true, false])("never claims a target when LUFS is unavailable (held: %s)", (heldByPeak) => {
    const stats = { ...held, heldByPeak, lufs: null, truePeakDb: null };
    const level = levelOf(stats, [bed("bed.room_tone")], cfg.mix);
    expect(level.shortOfProgramDb).toBeNull();
    expect(levelWords(level)).toBe("The loudness of this video could not be measured.");
    expect(inRoomLevelWords(stats, cfg.mix)).toBe("The loudness of this file could not be measured.");
  });

  it("reports the click's actual energy ratio, not the tolerance or the requested value", () => {
    const room = roomOf(cfg.mix);
    expect(roomLevelFoot(room)).toContain(room.tailOverDryDb.toFixed(2) + " dB");
    expect(roomLevelFoot({ ...room, tailOverDryDb: -17.73 })).toContain("-17.73 dB");
    expect(roomLevelFoot(room)).toContain("Listening: UNKNOWN");
  });

  it("lays out the real sampler openings and room footer without shortening any of them", () => {
    const dir = mkdtempSync(join(tmpdir(), "vrp-levels-"));
    const groups = planOf(json("sound/sounds.json"), json("public/audio/manifest.json"));
    const cards = groups.map((g: { key: string; items: { row: string }[] }) => {
      const pieces = g.items.map(({ row }) => ({ row, class: g.key === "beds" ? "bed" : "sound" }));
      const level = levelOf(held, pieces, cfg.mix);
      const mark = "The sound of this video is the mixer's: one gain, held by the peak limit. The page's guard is not in it";
      const opening = cardsOf(g, timelineOf(g.items, fps), join(dir, g.key), level, mark)[0];
      expect(opening.footer).toBe(referenceWords(level));
      return opening;
    });
    expect(cards.some((c: { footer: string }) => c.footer.includes("bed.room_tone"))).toBe(true);
    cards.push({ out: join(dir, "room.png"), title: "The levels of this file", blocks: [{ style: "small", text: inRoomLevelWords(held, cfg.mix, 2) }], footer: roomLevelFoot(roomOf(cfg.mix)) });
    const drawn = drawCardsWhole({ width, height, dry: true, cards }, join(dir, "layout.json"));
    expect(cardsWholeOf(drawn), JSON.stringify(drawn.cards)).toBe(true);
  }, 60_000);
});
