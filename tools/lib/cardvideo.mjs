// A video of plain cards with a soundtrack: what the samplers and the test talking are made of
// (kit/12-SOUND.md, section 9; kit/11-TALK.md, section 8). The cards are drawn by tools/lib/cards.py as PNG
// files and handed to ffmpeg as raw RGB, frame by frame, so the number of frames is exact and no JPEG is
// ever a source (kit/PROGRESS.md, Workspace record: a JPEG source makes ffmpeg write full-range colour).
// The colour range is converted to the narrow range all the same, and named in the file.
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ffmpeg, probe, rawRgb } from "./cli.mjs";
import { RATE, integratedLufs, truePeakDb, wavBytes } from "./mixer.mjs";

const here = dirname(fileURLToPath(import.meta.url));

/** Draws the cards of `spec` ({ width, height, cards: [{ out, ... }] }); returns what cards.py printed. */
export const drawCards = (spec, specFile) => {
  mkdirSync(dirname(specFile), { recursive: true });
  writeFileSync(specFile, JSON.stringify(spec, null, 1) + "\n");
  const text = execFileSync("python3", [join(here, "cards.py"), specFile], { encoding: "utf8", maxBuffer: 1 << 26 });
  return JSON.parse(text.trim().split("\n").pop());
};

/** The words that head a card which carries on a block of the card before, where the block names none (`runOnHead`). */
export const RUN_ON_HEAD = "Going on from the card before:";

/** The file of a card's k-th card (k from 2): 003.png gives 003.2.png. Pure. */
export const runOnFile = (out, k) => `${out.replace(/\.png$/i, "")}.${k}.png`;

/**
 * The card that carries on the block `block` of `card` with the words `rest`: the same head, counter, badge,
 * title and foot, one line that says it goes on, then the rest, which may run on again. Pure.
 */
export const nextCardOf = (card, block, rest, out) => ({
  out, header: card.header, counter: card.counter, badge: card.badge, title: card.title, footer: card.footer,
  blocks: [{ style: "dim", text: block.runOnHead ?? RUN_ON_HEAD }, { ...block, text: rest }],
});

/**
 * Draws the cards of `spec` so that no word of a block marked `runOn: true` is dropped: where such a block does
 * not fit, cards.py gives back what is left and it is drawn on a next card, and so on (at most `most` cards for
 * one card of the spec). `draw` is drawCards; a test hands its own. `dry: true` in the spec: nothing is written
 * but the spec, the answer is the same (cards.py).
 * Returns { fonts, cards: [{ out, shortened, parts: [the card's files, in order], ranOn: null | { block, texts:
 * [the block's words on each of its cards, in order] } }] }: one entry for each card of the spec.
 */
export const drawCardsWhole = (spec, specFile, { most = 8, draw = drawCards } = {}) => {
  const first = draw(spec, specFile);
  const cards = spec.cards.map((card, i) => ({ out: card.out, shortened: !!first.cards[i].shortened, ...(first.cards[i].cut?.length ? { cut: [...first.cards[i].cut] } : {}), ...(first.cards[i].told?.length ? { told: first.cards[i].told.map((t) => ({ ...t })) } : {}), parts: [card.out], ranOn: null }));
  let open = spec.cards.map((card, i) => ({ i, card, drawn: first.cards[i] })).filter((o) => o.drawn.runOn?.length);
  for (let k = 2; open.length; k++) {
    if (k > most) throw new Error(`A card's words still do not fit after ${most} cards: ${open.map((o) => spec.cards[o.i].out).join(", ")}.`);
    const next = open.map(({ i, card, drawn }) => {
      if (drawn.runOn.length > 1) throw new Error(`${card.out}: more than one block of a card runs on; a card has room for one such block.`);
      const { block, shown: words, rest } = drawn.runOn[0];
      cards[i].ranOn ??= { block, texts: [] };
      cards[i].ranOn.texts.push(words);
      return { i, rest, card: nextCardOf(card, card.blocks[block], rest, runOnFile(spec.cards[i].out, k)) };
    });
    const res = draw({ width: spec.width, height: spec.height, ...(spec.dry ? { dry: true } : {}), cards: next.map((n) => n.card) }, `${specFile.replace(/\.json$/i, "")}.${k}.json`);
    next.forEach((n, j) => {
      n.drawn = res.cards[j]; // its `block` is the block's place on the next card (after the line that says it goes on)
      cards[n.i].parts.push(n.card.out);
      cards[n.i].shortened ||= !!n.drawn.shortened;
      if (n.drawn.cut?.length) cards[n.i].cut = [...(cards[n.i].cut ?? []), ...n.drawn.cut];
      if (!n.drawn.runOn?.length) cards[n.i].ranOn.texts.push(n.rest);
    });
    open = next.filter((n) => n.drawn.runOn?.length);
  }
  return { fonts: first.fonts, cards };
};

/**
 * Whether every card of a drawing is whole: none shortened, and each on its one picture (a tool that shows each
 * card for a time of its own has no time for a second picture). Pure. `drawn` is drawCardsWhole's answer.
 */
export const cardsWholeOf = (drawn) => drawn.cards.length > 0 && drawn.cards.every((c) => !c.shortened && c.parts.length === 1);

/**
 * The list of a video's cards as text: one line a card in the order played, with the second it comes up and
 * how long it is up. Pure. `cards` is [{ out, frames, counter, title, footer }]: the cards as they were drawn,
 * each with the frames it is shown for. `by` names the tool. The numbers are the ones the video was made from.
 */
export const cardsListText = ({ name, by, fps, cards }) => {
  const t = (v) => v.toFixed(2).padStart(7);
  const one = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
  const total = cards.reduce((a, c) => a + c.frames, 0);
  const lines = [
    name,
    `The cards in the order played: ${cards.length} cards, ${Number((total / fps).toFixed(4))} s. Made by ${by} from the cards it drew.`,
    "Each line: card (its picture's name) | comes up at (s) | is up for (s) | what the card is | its foot",
  ];
  let frame = 0;
  for (const c of cards) {
    const what = [one(c.counter), one(c.title)].filter(Boolean).join(": ") || "-";
    lines.push(`${one(c.out).split(/[\\/]/).pop().replace(/\.png$/i, "").padStart(6)} | ${t(frame / fps)} | ${t(c.frames / fps)} | ${what} | ${one(c.footer) || "-"}`);
    frame += c.frames;
  }
  lines.push(`   end | ${t(total / fps)}`);
  return `${lines.join("\n")}\n`;
};

/** Writes the cards' list beside a video (NAME.mp4.cards.txt) and returns the path. */
export const writeCardsList = (out, list) => {
  const file = `${out}.cards.txt`;
  writeFileSync(file, cardsListText(list));
  return file;
};

/** The sound coder of every card video: one place, so a trial of the sound alone meets the same coder as the finished file. */
export const AUDIO = { codec: "aac", kbps: 192 };
const audioArgs = (kbps = AUDIO.kbps) => ["-c:a", AUDIO.codec, "-b:a", `${kbps}k`, "-ar", String(RATE), "-ac", "2"];

/** The two channels of a file's sound, at RATE, as a player would decode them. */
export const twoChannels = (file) => {
  const bytes = ffmpeg(["-i", file, "-map", "0:a:0", "-ac", "2", "-ar", String(RATE), "-f", "f32le", "-c:a", "pcm_f32le", "-"]);
  const all = new Float32Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.length / 4));
  const left = new Float32Array(all.length >> 1);
  const right = new Float32Array(all.length >> 1);
  for (let n = 0; n < left.length; n++) {
    left[n] = all[2 * n];
    right[n] = all[2 * n + 1];
  }
  return [left, right];
};

/** How far under the limit a second try aims, in dB, when the coder has pushed the peak over it. This command's own number. */
export const PEAK_MARGIN_DB = 0.1;

/**
 * The next trim, in dB, after a reading: nothing while the peak read back is at or under the limit, else the
 * overshoot and the margin on top of what was already taken. Pure.
 */
export const nextTrimDb = (trimDb, readBackTruePeakDb, maxDb, marginDb = PEAK_MARGIN_DB) => (readBackTruePeakDb <= maxDb ? trimDb : trimDb + (readBackTruePeakDb - maxDb) + marginDb);

/**
 * Holds the true peak of the FINISHED file's sound at or under `maxDb` (mix.truePeakMaxDb is the kit's number
 * for a finished video's sound, and the AAC coder moves a peak by some hundredths of a dB). The sound alone is
 * put through the same coder and read back; while its true peak is over the limit the one gain of the whole
 * file is lowered by the overshoot and PEAK_MARGIN_DB and it is tried again. Nothing else is done to the sound:
 * no limiter, no gain of its own for any part.
 * `coded(wavFile)` gives the two channels after the coder; left out, it is the real coder (ffmpeg).
 * Returns { left, right, trimDb, marginDb, tries: [{ trimDb, handedTruePeakDb, readBackTruePeakDb }], readBack: { truePeakDb, lufs } }
 * and leaves the sound it settled on in `wav`.
 */
export const holdPeak = ({ left, right, maxDb, wav, marginDb = PEAK_MARGIN_DB, most = 5, coded = null, kbps = AUDIO.kbps }) => {
  mkdirSync(dirname(wav), { recursive: true });
  const through = coded ?? ((file) => {
    const trial = `${file}.trial.m4a`;
    ffmpeg(["-i", file, "-map", "0:a:0", ...audioArgs(kbps), trial]);
    const channels = twoChannels(trial);
    rmSync(trial, { force: true });
    return channels;
  });
  const tries = [];
  let trimDb = 0;
  for (;;) {
    const g = Math.pow(10, -trimDb / 20);
    const l = trimDb ? left.map((v) => v * g) : left;
    const r = trimDb ? right.map((v) => v * g) : right;
    writeFileSync(wav, wavBytes(l, r));
    const back = through(wav);
    const peak = truePeakDb(back);
    tries.push({ trimDb: Number(trimDb.toFixed(4)), handedTruePeakDb: Number(truePeakDb([l, r]).toFixed(3)), readBackTruePeakDb: Number(peak.toFixed(3)) });
    const next = nextTrimDb(trimDb, peak, maxDb, marginDb);
    if (next === trimDb) return { left: l, right: r, trimDb: Number(trimDb.toFixed(4)), marginDb, tries, readBack: { truePeakDb: peak, lufs: integratedLufs(back) } };
    if (tries.length >= most) throw new Error(`The true peak read back after the coder is still ${peak.toFixed(2)} dB, over ${maxDb} dB, after ${tries.length} tries.`);
    trimDb = next;
  }
};

/**
 * Writes the video: `cards` is [{ png, frames }] in order, `wav` the soundtrack, `out` the MP4.
 * H.264 (yuv420p, narrow range, BT.709) with AAC. Returns what ffprobe says of the file written.
 */
export const encodeCards = async ({ cards, wav, out, width, height, fps, audioKbps = AUDIO.kbps }) => {
  mkdirSync(dirname(out), { recursive: true });
  const args = [
    "-v", "error", "-nostdin", "-y",
    "-f", "rawvideo", "-pix_fmt", "rgb24", "-video_size", `${width}x${height}`, "-framerate", String(fps), "-i", "pipe:0",
    "-i", wav,
    "-map", "0:v:0", "-map", "1:a:0",
    "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-g", String(fps * 2),
    "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    ...audioArgs(audioKbps),
    "-movflags", "+faststart", "-shortest", out,
  ];
  const child = spawn("ffmpeg", args, { stdio: ["pipe", "ignore", "pipe"] });
  let err = "";
  child.stderr.on("data", (d) => (err += d));
  const done = new Promise((res, rej) => {
    child.on("error", rej);
    child.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg ended with ${code}: ${err.trim().split("\n").pop() ?? ""}`))));
  });
  child.stdin.on("error", () => {}); // a broken pipe is reported by ffmpeg's own exit code
  let frames = 0;
  for (const card of cards) {
    const rgb = rawRgb(card.png);
    if (rgb.width !== width || rgb.height !== height) throw new Error(`${card.png} is ${rgb.width}x${rgb.height}, not ${width}x${height}.`);
    for (let n = 0; n < card.frames; n++) {
      if (!child.stdin.write(rgb.data)) await new Promise((res) => child.stdin.once("drain", res));
      frames++;
    }
  }
  child.stdin.end();
  await done;
  return { frames, probe: probe(out) };
};
