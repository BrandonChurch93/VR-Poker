// B60: these are table sounds, not beds. Check the two class gains before
// event trim, distance, filters, room and ducking; no rendered mix or listening.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { relative } from "node:path";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { liveLevelOf } from "../../src/sound/player";
import { readManifest, urlOfFile } from "../../src/sound/manifest";
// @ts-expect-error the stock mixer is plain JavaScript
import { mixerGainOf, mixerInputOf, readManifest as mixerList } from "../../tools/mix.mjs";
// @ts-expect-error the stock command helper is plain JavaScript
import { ffmpeg } from "../../tools/lib/cli.mjs";

const ids = ["pour.stream", "lighter.flame", "tape.hiss", "spray.stream", "flare.burn", "ext.blast", "clip.buzz", "clip.cut"];
const base = process.cwd();
const url = "audio/manifest.json";
const { manifest } = readManifest(JSON.parse(readFileSync("public/" + url, "utf8")));
const list = mixerList(base);

function dbfs(samples: Float32Array, stride = 1, offset = 0) {
  let top = 0;
  for (let i = offset; i < samples.length; i += stride) top = Math.max(top, Math.abs(samples[i]));
  expect(Number.isFinite(top) && top > 0).toBe(true);
  return Number((20 * Math.log10(top)).toFixed(6));
}

it.each(ids)("%s: both encodings of the listed loop retain their file level", id => {
  const item = manifest.items[id];
  expect(item.kind).toBe("loop");
  expect(item.pieces).toHaveLength(1);
  const p = item.pieces[0];
  expect(p.loop).not.toBeNull();
  expect(p.lufs).toBeUndefined();
  expect(list.items[id].pieces[0]).toMatchObject({ id, index: 0, file: p.file });
  const row = { id, kind: "sound" as const, tick: 0, action: "play", take: 0, loop: true, key: id, source: null, gain: 1 };
  const live = liveLevelOf(row, p, config.mix);
  expect(live).toMatchObject({ class: "sound", gainDb: 0, targetLufs: null, missing: null });

  for (const [set, codec] of [["first", "opus"], ["second", "mp3"]] as const) {
    // Normal priority for Opus. For fallback expose just the real second set
    // to the stock selector in memory, never rename a file or edit the list.
    const selected = set === "first" ? list : { ...list, sets: { second: list.sets.second } };
    const options = { base, shipped: true, manifest: selected };
    const gain = mixerGainOf(row, config, options);
    const file = "public/" + urlOfFile(manifest, set, p.file, url);
    const record = list.facts.get(id).files[codec];
    expect(record).toMatchObject({ file, channels: 2, rate: 48000 });
    expect(gain).toMatchObject({ class: "sound", gainDb: 0, file });
    expect(gain.gainDb - live.gainDb).toBe(0);
    const bytes = readFileSync(file);
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    expect(bytes.length).toBe(record.bytes);
    expect(sha256.slice(0, 16)).toBe(record.sha256);

    // No -ac or -ar: keep the original channels. The mixer itself decodes
    // the mono fold and slices the repeating stretch at its 48 kHz clock.
    const raw: Buffer = ffmpeg(["-i", file, "-map", "0:a:0", "-f", "f32le", "-c:a", "pcm_f32le", "-"]);
    const lr = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
    const input = mixerInputOf(row, config, options);
    expect(relative(base, input.file)).toBe(file);
    expect(input.road.road).toBe("shipped");
    expect(input.c.loopCut).toEqual(p.loop);
    expect(lr.length).toBe(2 * input.source.length);
    const start = Math.round(p.loop!.start * record.rate), end = Math.round(p.loop!.end * record.rate);
    expect(input.samples.length).toBe(end - start);
    const levels = (stereo: Float32Array, fold: Float32Array) =>
      ({ L: dbfs(stereo, 2), R: dbfs(stereo, 2, 1), fold: dbfs(fold) });
    console.log(JSON.stringify({ file, sha256, liveDb: live.gainDb, mixerDb: gain.gainDb,
      frames: input.source.length, start, end, full: levels(lr, input.source),
      loop: levels(lr.subarray(2 * start, 2 * end), input.samples) }));
  }
});
