#!/usr/bin/env node
// npm run sampler -- [--group KEY | --remade] [--list] [--no-deliver] [--replace] [--mark "WORDS"] [--out DIR]
// Run it as: node tools/sampler.mjs --group cards
// The sound samplers (kit/12-SOUND.md, section 9): one short video for each group of sound/sounds.json that has
// kept sounds, named by export.files.soundSampler. Each kept sound plays once (every piece of a row, so both
// takes of a two-take `one`) while a plain card shows its name and its `sounds_like` line.
// - What ships is what public/audio/manifest.json names. The file played is the shipped one of the first set
//   (public/audio/<sets.first.dir>/<piece.file>.<ext>), never a take that was not kept. A loop ships wrapped:
//   its stretch loop.start to loop.end is played once.
// - Order: the pieces the list names in `listenFirst` come first, in the list's own order (kit/addenda/009,
//   section 6), each with the tool's words on its card; then every other piece, by the row's place in
//   sound/sounds.json and the piece's index. The tool's words are never cut (the lead's B145): what one card
//   cannot hold goes on, on a next card of the same sound, and the sound is up for the least time of each
//   of its cards. The check `cardsWhole` of the record fails when any card of a sampler was shortened.
// - Levels: the game's own mix does the work (renderMix of tools/lib/mixer.mjs, called, not copied): a bed is
//   set mix.bedsBelowVoiceDb under mix.voiceLufs, every other sound plays as its file, nothing is placed and
//   no room is added, and the whole video is brought to mix.programLufs and held under mix.truePeakMaxDb.
//   One gain for the whole video: the differences between the sounds are kept.
// - Beside each video a record: which file, in which order, the second each starts, its measured peak and
//   loudness. And one index of those to listen to first across the groups (listen-first.json).
// - Its number: the one written for the group in tools/lib/samplers.mjs, never its place in a list (Decision
//   B166): a number once given to a delivered file is never given to another.
// - A row of the group with no kept file (no piece in the list of what ships) is not played: it is named on
//   one silent card at the end, with what the ledger (audio/LEDGER.csv) says it cost and which check it failed
//   (M48). The check `heldNamed` of the record holds it. A card's foot names the bought take where the list does.
// - --remade: one sampler that is not a group's (kit/addenda/012, section 3.5; the manager's calls M56 and M59),
//   under the name "Remade Pieces" with the number written for it in tools/lib/samplers.mjs. WHAT IS IN IT is
//   read from the tree (the lead's ruling of Dec 2, 2026, 1:50 PM MT): every piece of a row of
//   sound/sounds.json whose shipped take is a take bought again on a note (the list's `take_file` ends
//   .note.wav or .note.remake.wav), each once, in the order of sound/sounds.json. So fewer than M56's seven is
//   a film of fewer, not a failed check. The record and the opening card name which of the seven
//   (REMADE_PIECES) are not in it. With no such piece nothing is made. Each card's foot names the file the
//   piece was made from. No piece is marked "listen first" in it: that mark stays on the group's own sampler.
// - --out DIR (under out/work/): a trial. The video and its record go there and nothing goes to deliver/.
// Videos go to out/work/samplers/, with copies in deliver/ made by tools/keep.mjs. Nobody in the build can
// hear: nothing here says how a sound sounds.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { UsageError, main, parse, sha256Of, shown, safeName, needDisk, recordOf, writeJson, ffmpeg, config, root, at } from "./lib/cli.mjs";
import { RATE, OWN as MIX_OWN, integratedLufs, levelLufs, listedAsPlayed, truePeakDb, renderMix, wavBytes } from "./lib/mixer.mjs";
import { decode } from "./lib/loader.mjs";
import { bedIdsOf, classOf, fallsWithDistance, gainDbOf } from "./mix.mjs"; // which rows are beds and which rule a row falls under: the one rule the mix uses
import { exportName, keepFile } from "./keep.mjs";
import { drawCardsWhole, encodeCards, holdPeak, twoChannels } from "./lib/cardvideo.mjs";
import { heldVoicesOf } from "./lib/levels.mjs";
import { SAMPLER_NUMBERS, REMADE, REMADE_NAME, REMADE_PIECES, samplerNumberOf, LEDGER, heldRowsOf, heldCostsOf, heldWordsOf } from "./lib/samplers.mjs";

export { twoChannels };

export const USAGE = "Usage: node tools/sampler.mjs [--group KEY | --remade] [--list] [--no-deliver] [--replace] [--mark \"WORDS\"] [--out DIR under out/work/, a trial: nothing goes to deliver/]";

// Numbers the kit and the config do not hold; each is this command's own and is written in every record.
export const OWN = {
  openSeconds: 3, // the first card: what this video is
  leadSeconds: 0.5, // a card is up this long before its sound starts
  tailSeconds: 0.75, // and this long after its sound ends
  cardMinSeconds: 3, // no card is up for less
  listenFirstCardMinSeconds: 4.5, // a card with the tool's words is up at least this long
  endSeconds: 1, // the last card stays this long more
  heldCardSeconds: 8, // the silent card at the end that names the rows with no kept file (each of its cards, if it runs on)
  // A bed's level is set by the list's loudness of its piece, as in the take's mix and on the page. The sampler
  // plays one channel of a file, in the middle. A number of the list that stands further than this from the
  // loudness of what the sampler plays is not a number of that sound (a loudness read over both channels of a
  // file, the manager's call M42, is one): it is not used, the sound is measured here, and the record says so.
  // The 1.5 dB is the manager's of M31 (the list against the mixer's own measure).
  listApartMaxDb: 1.5,
};

/** Whether a file's name is a bought take's (ROW.takeN.wav or ROW.takeN.remake.wav), not a cut out of one. Pure. */
export const takeNamed = (file) => typeof file === "string" && /\.take\d+(\.remake)?\.wav$/.test(file);

const titled = (key) => key.charAt(0).toUpperCase() + key.slice(1);

/** The shipped file of a piece in the first set, from the repo's root. Pure. */
export const shippedPath = (manifest, piece) => `public/audio/${manifest.sets.first.dir}/${piece.file}.${manifest.sets.first.ext}`;

/** The tool's words for one piece out of an entry of listenFirst: its own lines, or all of them. Pure. */
export const whyOf = (entry, id) => {
  const own = (entry.why ?? []).filter((w) => w.startsWith(`${id}: `));
  return own.length ? own.map((w) => w.slice(id.length + 2)) : entry.why ?? [];
};

/** The file each piece was made from, as the list's record names it (`take_file`): piece id -> name. Pure. */
export const takeFilesOf = (manifest) => new Map((Array.isArray(manifest.record?.sfx) ? manifest.record.sfx : []).filter((x) => typeof x.take_file === "string").map((x) => [x.id, x.take_file]));

/** One piece of a row as a sampler plays it: `row` of sound/sounds.json, `item` and its piece `p` of the list. Pure. */
export const pieceOf = (row, item, p, manifest, takeFileOf) => {
  const loop = p.loop && p.loop.end > p.loop.start ? { start: p.loop.start, end: p.loop.end } : null;
  return { id: p.id, row: row.id, index: p.index, take: p.take, ...(takeFileOf.has(p.id) ? { takeFile: takeFileOf.get(p.id) } : {}), kind: item.kind, file: shippedPath(manifest, p), seconds: Number((loop ? loop.end - loop.start : p.seconds).toFixed(4)), loop, soundsLike: row.sounds_like, listPeakDb: p.peakDb ?? null, listed: { ...(typeof p.lufs === "number" ? { lufs: p.lufs } : {}), ...(typeof p.peakDb === "number" ? { peakDb: p.peakDb } : {}), ...(typeof p.measure === "string" ? { measure: p.measure } : {}), ...(p.lufsChannels === 2 ? { lufsChannels: 2, ...(typeof p.foldLufs === "number" ? { foldLufs: p.foldLufs } : {}) } : {}) } };
};

/**
 * THE SAMPLER OF NAMED PIECES (kit/addenda/012, section 3.5): the pieces of `list` ([{ row, pieces: [1, ...] }],
 * REMADE_PIECES of tools/lib/samplers.mjs), each once, in the list's order. It is not a group of
 * sound/sounds.json: its number is the one written for `key` in the samplers' table. A named row or piece that
 * is not in the list of what ships throws: a named piece is never left out in silence. No piece is marked
 * "listen first" here. Pure. Returns one entry in the shape of planOf's, with `named: true` and `names`, the
 * list as given.
 */
export const namedPlanOf = (sounds, manifest, list = REMADE_PIECES, { key = REMADE, name = REMADE_NAME, numbers = SAMPLER_NUMBERS } = {}) => {
  const takeFileOf = takeFilesOf(manifest);
  const items = [];
  for (const want of list) {
    const row = sounds.sounds.find((s) => s.id === want.row);
    if (!row) throw new Error(`${want.row} is not a row of sound/sounds.json: the sampler "${name}" cannot be made.`);
    const item = manifest.items?.[row.id];
    if (!item || item.kind === "line" || item.kind === "music") throw new Error(`${want.row} has no kept sound in the list of what ships: the sampler "${name}" cannot be made.`);
    for (const n of want.pieces) {
      const p = item.pieces.find((x) => x.index === n - 1);
      if (!p) throw new Error(`${want.row} has no piece ${n} in the list of what ships (it has ${item.pieces.length}): the sampler "${name}" cannot be made.`);
      items.push({ n: items.length + 1, ...pieceOf(row, item, p, manifest, takeFileOf), listenFirst: null });
    }
  }
  if (new Set(items.map((i) => i.id)).size !== items.length) throw new Error(`The sampler "${name}" names a piece twice; each is played once.`);
  return { nn: samplerNumberOf(key, numbers), key, name, label: name, items, held: [], named: true, names: list.map((w) => ({ row: w.row, pieces: [...w.pieces] })) };
};

/**
 * Whether a file's name is a take bought again on a note of Brandon's: ROW.pieceN.note.wav, or its one remake
 * ROW.pieceN.note.remake.wav. STATED by the sound's buyer (sound_buyer_five, Dec 2, 2026, 1:40 PM MT): the
 * name's `.note` is the mark, and the list holds no other field for it. Pure.
 */
export const onANote = (file) => typeof file === "string" && /\.note(\.remake)?\.wav$/.test(file);

/**
 * THE PIECES BOUGHT AGAIN THAT SHIP, read from the tree (the lead's ruling of Dec 2, 2026, 1:50 PM MT): every
 * piece of a row of sound/sounds.json whose `take_file` in the list of what ships is a take bought on a note
 * (onANote), in the order of sound/sounds.json and of the pieces. Lines and music are not sounds of a sampler.
 * Returns the list in the shape of REMADE_PIECES: [{ row, pieces: [1, ...] }]. Pure.
 */
export const noteTakesOf = (sounds, manifest) => {
  const takeFileOf = takeFilesOf(manifest);
  const list = [];
  for (const row of sounds.sounds) {
    const item = manifest.items?.[row.id];
    if (!item || item.kind === "line" || item.kind === "music") continue;
    const pieces = [...item.pieces].sort((a, b) => a.index - b.index).filter((p) => onANote(takeFileOf.get(p.id))).map((p) => p.index + 1);
    if (pieces.length) list.push({ row: row.id, pieces });
  }
  return list;
};

/**
 * THE SAMPLER "REMADE PIECES" as the tree has it: the pieces of noteTakesOf, with what `asked` (REMADE_PIECES:
 * the seven the manager's call M56 names) says beside it. `notInIt`: the asked pieces that do not ship from a
 * take bought on a note, so are not played. `notAsked`: pieces played that are not among the asked. With no
 * piece to play it throws: a film of nothing is not made. Pure.
 */
export const remadePlanOf = (sounds, manifest, asked = REMADE_PIECES, opts = {}) => {
  const list = noteTakesOf(sounds, manifest);
  const ids = (l) => l.flatMap((w) => w.pieces.map((n) => `${w.row}|${n}`));
  const shown = (key) => { const [row, n] = key.split("|"); return manifest.items?.[row]?.pieces?.find((p) => p.index === Number(n) - 1)?.id ?? `${row} piece ${n}`; };
  const have = new Set(ids(list));
  const want = new Set(ids(asked));
  const notInIt = [...want].filter((k) => !have.has(k)).map(shown);
  if (!list.length) throw new Error(`No sound of the list of what ships is made from a take bought again on a note (a take_file ending .note.wav or .note.remake.wav): the sampler "${opts.name ?? REMADE_NAME}" has nothing to play, and nothing was made. The manager's call M56 names ${want.size}: ${notInIt.join(", ")}.`);
  const group = namedPlanOf(sounds, manifest, list, opts);
  return { ...group, asked: { count: want.size, pieces: asked.map((w) => ({ row: w.row, pieces: [...w.pieces] })), notInIt, notAsked: [...have].filter((k) => !want.has(k)).map(shown) } };
};

/** Whether a card's foot names the file a piece was made from: a bought take's name, or any `take_file` on the sampler of named pieces. Pure. */
export const takeShown = (item, group = null) => takeNamed(item.takeFile) || (!!group?.named && typeof item.takeFile === "string" && item.takeFile !== "");

/**
 * What every sampler holds and in which order. Pure: `sounds` is sound/sounds.json, `manifest` the list of what
 * ships. Returns one entry for each group that has kept sounds, each with the number written for it in
 * tools/lib/samplers.mjs (a group with kept sounds and no number there throws):
 * { nn, key, name, label, held: [{ id, kind, soundsLike }], items: [{ n, id, row, index, take, kind, file, seconds, loop, soundsLike, listPeakDb,
 * listenFirst: null | { n, of, place, places, order, why } }] }.
 */
export const planOf = (sounds, manifest, numbers = SAMPLER_NUMBERS) => {
  // The file each piece was made from, as the list's record names it (`take_file`). Where it is a bought take
  // (and not a cut out of one) the card's foot names it (the lead, Dec 2, 2026, 10:56 AM MT: a row that ships
  // by a remake or by its second take says so on its card, so that the take heard can be read).
  const takeFileOf = takeFilesOf(manifest);
  const first = new Map(); // piece id -> its entry of listenFirst and the entry's place in the list
  (manifest.listenFirst ?? []).forEach((entry, i) => {
    for (const id of entry.ids ?? [entry.id]) if (!first.has(id)) first.set(id, { entry, place: i + 1 });
  });
  const groups = [];
  for (const key of Object.keys(sounds.groups)) {
    const pieces = [];
    for (const row of sounds.sounds.filter((s) => s.group === key)) {
      const item = manifest.items?.[row.id];
      if (!item || item.kind === "line" || item.kind === "music") continue;
      for (const p of [...item.pieces].sort((a, b) => a.index - b.index)) pieces.push(pieceOf(row, item, p, manifest, takeFileOf));
    }
    if (!pieces.length) continue;
    // Those to listen to first, in the list's order (a stable sort: pieces of one entry keep the order the entry gives).
    const head = pieces.filter((p) => first.has(p.id));
    const place = (p) => first.get(p.id).place;
    const within = (p) => (first.get(p.id).entry.ids ?? [first.get(p.id).entry.id]).indexOf(p.id);
    head.sort((a, b) => place(a) - place(b) || within(a) - within(b));
    const rest = pieces.filter((p) => !first.has(p.id));
    const items = [...head, ...rest].map((p, i) => {
      const f = first.get(p.id);
      return { n: i + 1, ...p, listenFirst: f ? { n: i + 1, of: head.length, place: f.place, places: manifest.listenFirst.length, order: f.entry.order, why: whyOf(f.entry, p.id) } : null };
    });
    // The number is the one written for the group, never its place among the groups (Decision B166).
    // `held`: the rows of the group with no kept file; they are named on one silent card at the end.
    groups.push({ nn: samplerNumberOf(key, numbers), key, name: titled(key), label: sounds.groups[key], items, held: heldRowsOf(sounds, manifest, key) });
  }
  return groups;
};

/** The name of a group's video without its ending, by export.files.soundSampler. Pure. */
export const nameOf = (cfg, group) => exportName(cfg, { key: "soundSampler", nn: group.nn, fill: { group: group.name }, resolution: `${cfg.formats.preview.width}x${cfg.formats.preview.height}` });

/**
 * When each card is up and each sound starts, in whole frames. Pure.
 * Returns { frames, open, items: [{ ...item, cardFrame, cardFrames, startFrame, startSeconds }] }.
 */
export const timelineOf = (items, fps, own = OWN, counts = null) => {
  const f = (seconds) => Math.round(seconds * fps);
  let frame = f(own.openSeconds);
  const out = [];
  items.forEach((item, i) => {
    const need = Math.ceil((own.leadSeconds + item.seconds + own.tailSeconds) * fps - 1e-9);
    // A sound whose words run on to more cards (`counts`, one number for each item) is up for the least time of each of them.
    const cards = Math.max(1, counts?.[i] ?? 1);
    const cardFrames = Math.max(need, cards * f(item.listenFirst ? own.listenFirstCardMinSeconds : own.cardMinSeconds));
    const startFrame = frame + f(own.leadSeconds);
    out.push({ ...item, cardFrame: frame, cardFrames, startFrame, startSeconds: Number((startFrame / fps).toFixed(4)), ...(cards > 1 ? { cards } : {}) });
    frame += cardFrames;
  });
  const end = f(own.endSeconds);
  if (out.length) out[out.length - 1].cardFrames += end;
  return { frames: frame + end, open: f(own.openSeconds), items: out };
};

/** The frames of each of a sound's cards: its time shared evenly, the frames left over to the last. Pure. */
export const shareFrames = (frames, cards) => {
  const each = Math.floor(frames / cards);
  return Array.from({ length: cards }, (_, i) => (i === cards - 1 ? frames - each * (cards - 1) : each));
};

/** What heads a card that carries on the tool's words of the card before. */
export const WHY_GOES_ON = "Why first, going on from the card before (a tool's words, not a hearing):";

const num = (v, places = 2) => (Number.isFinite(v) ? Number(v.toFixed(places)) : null);
const seconds = (s) => `${s < 10 ? s.toFixed(2) : s.toFixed(1)} s`;

const signed = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}`;

/**
 * What the one gain did, from the mix's own measures. Pure. `stats` is renderMix's, `pieces` soundOf's.
 * Returns { lufs, truePeakDb, programGainDb, heldByPeak, programLufs, shortOfProgramDb, beds, bedGameLufs, bedsAboveGameDb }.
 */
export const levelOf = (stats, pieces, mix) => {
  const beds = pieces.filter((p) => p.class === "bed").length;
  return {
    lufs: stats.lufs, truePeakDb: stats.truePeakDb, programGainDb: stats.programGainDb, heldByPeak: stats.heldByPeak, programLufs: mix.programLufs,
    shortOfProgramDb: stats.lufs === null ? null : Number(Math.max(0, mix.programLufs - stats.lufs).toFixed(2)),
    beds, bedGameLufs: mix.voiceLufs - mix.bedsBelowVoiceDb, bedsAboveGameDb: beds ? stats.programGainDb : null,
  };
};

/** The words of the opening card and the record on the loudness reached. Pure. Every number in them is measured. */
export const levelWords = (l) => {
  const reached = l.lufs === null ? "The loudness of this video could not be measured." : `Loudness of this video, MEASURED: ${l.lufs.toFixed(2)} LUFS, true peak ${l.truePeakDb.toFixed(2)} dB.`;
  const gain = `One gain for the whole video: ${signed(l.programGainDb)} dB.`;
  const held = l.heldByPeak ? ` It was held by the peak of its loudest sound, so the video is ${l.shortOfProgramDb.toFixed(2)} dB under the ${l.programLufs} LUFS a finished video is brought to. No limiter and no compressor: nothing is squeezed to get there.` : ` It reaches the ${l.programLufs} LUFS a finished video is brought to.`;
  const beds = l.beds ? ` The ${l.beds === 1 ? "one bed" : `${l.beds} beds`} in it ${l.beds === 1 ? "plays" : "play"} ${Math.abs(l.bedsAboveGameDb).toFixed(2)} dB ${l.bedsAboveGameDb >= 0 ? "above" : "under"} the level the game's own mix sets a bed (${l.bedGameLufs} LUFS).` : "";
  return `${reached} ${gain}${held}${beds}`;
};

/** The cards of one group, for tools/lib/cards.py. Pure but for the paths it is handed. */
export const cardsOf = (group, timeline, dir, level = null, mark = "") => {
  const header = `VR Poker  |  Sound Sampler ${String(group.nn).padStart(2, "0")}  |  ${group.label}`;
  const firsts = group.items.filter((i) => i.listenFirst).length;
  const cards = [{
    out: join(dir, "000.png"), header, counter: `${group.items.length} sounds`, title: group.label,
    blocks: [
      { style: "body", text: group.named ? `${group.items.length === 1 ? "1 sound of the game, played once" : `${group.items.length} sounds of the game, each played once`}: ${group.asked ? "every piece that ships from a take bought again on a note" : "the pieces named"} (kit/addenda/012, M56).` : `${group.items.length} sounds of the game, each played once.${firsts ? ` The first ${firsts} are those to listen to first, in the order of the list of what ships.` : ""}${group.held?.length ? ` ${group.held.length === 1 ? "One row of this group has" : `${group.held.length} rows of this group have`} no kept file and ${group.held.length === 1 ? "is" : "are"} not played: the last card names ${group.held.length === 1 ? "it" : "them"}.` : ""}` },
      // Which of the pieces M56 names are not in it, in plain words; and a piece in it that M56 does not name.
      ...(group.asked && (group.asked.notInIt.length || group.asked.notAsked.length) ? [{ style: "small", text: [group.asked.notInIt.length ? `M56 names ${group.asked.count}. Not bought again on this tree, and not played: ${group.asked.notInIt.join(", ")}.` : "", group.asked.notAsked.length ? `Not among M56's ${group.asked.count}: ${group.asked.notAsked.join(", ")}.` : ""].filter(Boolean).join(" ") }] : []),
      { style: "dim", text: group.named ? "Each card: the sound's name, what it is meant to sound like, and at its foot the file it was made from. Nobody in the build has heard any of these." : "Each card: the sound's name, then what it is meant to sound like. Under \"Why first\" are a tool's words, not a hearing. Nobody in the build has heard any of these sounds." },
      // --mark: words on the file as a whole, set by whoever runs the command. They lead the block of the
      // levels: a block of their own takes room from the others and the card's first words are then cut.
      ...(level || mark ? [{ style: "small", accent: true, text: [mark ? `Mark: ${mark}.` : "", level ? levelWords(level) : ""].filter(Boolean).join(" ") }] : []),
    ],
    footer: "Levels: as the game's mix sets them (a bed under the voices' level, every other sound as its file), then one gain for the whole video.",
  }];
  for (const item of timeline.items) {
    const lf = item.listenFirst;
    cards.push({
      out: join(dir, `${String(item.n).padStart(3, "0")}.png`), header, counter: `${item.n} of ${group.items.length}`,
      badge: lf ? `LISTEN FIRST  ${lf.n} of ${lf.of}` : "", title: item.id,
      blocks: [
        { style: "body", text: item.soundsLike },
        // The tool's words are never cut (the lead's B145): what the card cannot hold goes on, on a next card.
        ...(lf ? [{ style: "small", accent: true, runOn: true, runOnHead: WHY_GOES_ON, text: `Why first (a tool's words, not a hearing; place ${lf.place} of ${lf.places} in the list): ${lf.order}.\n${lf.why.join("\n")}` }] : []),
      ],
      footer: `${item.file}  |  ${item.loop ? `a loop, its stretch of ${seconds(item.seconds)} played once` : seconds(item.seconds)}  |  starts at ${item.startSeconds.toFixed(2)} s${takeShown(item, group) ? `  |  bought take: ${item.takeFile}` : ""}`,
    });
  }
  return cards;
};

/**
 * The one silent card at the end for the rows of a group with no kept file (M48). Pure but for the path.
 * `costs`: heldCostsOf's map, or null when the ledger is not on the tree.
 */
export const heldCardOf = (group, dir, costs) => {
  const n = group.held.length;
  return {
    out: join(dir, "held.png"), header: `VR Poker  |  Sound Sampler ${String(group.nn).padStart(2, "0")}  |  ${group.label}`, counter: `${n} waiting`,
    title: n === 1 ? "Waiting: 1 row is not in this sampler" : `Waiting: ${n} rows are not in this sampler`,
    blocks: [
      { style: "dim", text: `This card is silent. ${n === 1 ? "This row has" : "These rows have"} no kept file, so there is nothing to play.` },
      // One block for all the rows, an empty row between two of them: a card has room for one block that runs on.
      { style: "small", accent: true, runOn: true, runOnHead: "The rows that are waiting, going on from the card before:", text: group.held.map((row) => `${heldWordsOf(row, costs ? costs.get(row.id) : null)}\nMeant to sound like: ${row.soundsLike}`).join("\n\n") },
    ],
    footer: `Read from ${LEDGER} (what was charged, which check) and the list of what ships. A tool's words, not a hearing.`,
  };
};

/**
 * The times of a group with the count of cards each sound needs. How many cards a sound needs is known only
 * from the drawing (a long note runs on to a next card, the lead's B145), and the times follow from the count.
 * So the sounds' cards are drawn first, until the count and the times agree (a card's foot holds its start,
 * so new times are drawn again). The opening card needs the levels and is not drawn here; no picture is
 * written here (`dry`), only what fits is learnt.
 * Returns { timeline, counts: [the cards of each sound, in the group's order] }. `draw` is drawCardsWhole's own.
 */
export const settledTimelineOf = (group, { width, height, fps, dir, own = OWN, draw = undefined, most = 4 }) => {
  let counts = group.items.map(() => 1);
  let timeline = timelineOf(group.items, fps, own, counts);
  for (let round = 1; ; round++) {
    const trial = drawCardsWhole({ width, height, dry: true, cards: cardsOf(group, timeline, dir).slice(1) }, join(dir, "cards.plan.json"), draw ? { draw } : {});
    const got = trial.cards.map((c) => c.parts.length);
    if (got.every((n, i) => n === counts[i])) return { timeline, counts };
    if (round >= most) throw new Error(`Sampler ${group.key}: the count of cards does not settle after ${round} drawings.`);
    counts = got;
    timeline = timelineOf(group.items, fps, own, counts);
  }
};

/**
 * The soundtrack of one group, through the game's own mix. `read(file)` gives one channel of a shipped file at
 * RATE. Returns { left, right, stats, played, pieces: [{ id, fileSamples... measures }] }.
 */
export const soundOf = (timeline, cfg, { fps, read, bedIds }) => {
  const tickHz = cfg.clock.tickHz;
  if (!Number.isInteger(tickHz / fps)) throw new Error(`clock.tickHz ${tickHz} does not divide evenly by ${fps} frames a second.`);
  const perFrame = tickHz / fps;
  const samples = new Map();
  for (const item of timeline.items) {
    const all = read(item.file);
    const stretch = item.loop ? all.slice(Math.round(item.loop.start * RATE), Math.round(item.loop.end * RATE)) : all;
    samples.set(`${item.row}|${item.index}`, stretch);
  }
  // One row of the log for each sound, as the game writes it: the row's id and the piece's index; no place, gain 1.
  const events = timeline.items.map((item) => ({ tick: item.startFrame * perFrame, id: item.row, kind: "sound", take: item.index }));
  // What the list says of each piece goes to the level rule, as in the take's mix (`listed`). Only a bed has a
  // level to set here. A list's loudness that is not of the sound as the sampler plays it is left out (OWN.listApartMaxDb).
  const listed = new Map();
  const listNotUsed = [];
  for (const item of timeline.items) {
    const key = `${item.row}|${item.index}`;
    // The sampler plays one channel in the middle: of a piece whose loudness is over both channels the list's fold number is the one (M42).
    const says = listedAsPlayed(item.listed ?? null, { placed: false, noPlace: "middle" });
    if (says && typeof says.lufs === "number" && bedIds.has(item.row)) {
      const own = levelLufs([samples.get(key)]).lufs;
      if (Number.isFinite(own) && Math.abs(says.lufs - own) > OWN.listApartMaxDb) {
        listNotUsed.push({ id: item.id, listLufs: says.lufs, playedLufs: num(own), apartDb: num(says.lufs - own), maxDb: OWN.listApartMaxDb, why: "the list's loudness is not of this sound as the sampler plays it (one channel of the file, in the middle); the sound is measured here instead. MEASURED." });
        continue;
      }
    }
    if (says) listed.set(key, says);
  }
  const mixed = renderMix({ events, ticks: timeline.frames * perFrame, tickHz, mix: cfg.mix, load: (row) => samples.get(`${row.id}|${row.take}`) ?? null, bedIds, reverb: false, listed: (row) => listed.get(`${row.id}|${row.take}`) ?? null, gainOf: gainDbOf, classOfRow: classOf, fallsWithDistance });
  if (mixed.skipped.length) throw new Error(`The mix skipped ${mixed.skipped.length} sound(s): ${mixed.skipped.map((s) => s.id).join(", ")}.`);
  const pieces = timeline.items.map((item) => {
    const own = samples.get(`${item.row}|${item.index}`);
    const from = Math.round((item.startFrame / fps) * RATE);
    const to = Math.min(mixed.left.length, from + own.length);
    const inVideo = [mixed.left.slice(from, to), mixed.right.slice(from, to)];
    const level = mixed.stats.levels[`sound|${item.row}|${item.index}`];
    return {
      id: item.id, decodedSeconds: num(own.length / RATE, 4),
      file: { truePeakDb: num(truePeakDb([own])), lufs: num(integratedLufs([own])) },
      inVideo: { truePeakDb: num(truePeakDb(inVideo)), lufs: num(integratedLufs(inVideo)) },
      class: level?.class ?? null, classGainDb: level?.gainDb ?? null, classMeasure: level?.measure ?? null, classLufsFrom: level?.lufsFrom ?? null,
    };
  });
  return { ...mixed, pieces, listNotUsed };
};

/**
 * The cards of a video in the order played, as plain text: one line a card, with the second it comes up, how
 * long it is up, the second its sound starts and the sound's length. Pure: `record` is the video's record, so
 * the list holds the same numbers the video was made from. It is written beside the record (NAME.mp4.cards.txt)
 * so that the video can be checked against it card by card (the lead, Dec 2, 2026, 11:18 AM MT).
 */
export const cardsListOf = (record) => {
  const t = (v) => v.toFixed(2).padStart(7);
  const lines = [
    record.name,
    `The cards in the order played: ${1 + record.order.length + (record.held ? record.held.card.cards.length : 0)} cards, ${record.order.length} sounds, ${record.format.seconds} s. Made by tools/sampler.mjs from the video's record.`,
    "Each line: card | comes up at (s) | is up for (s) | its sound starts at (s) | the sound's length (s) | piece | shipped file | notes",
    `opening | ${t(0)} | ${t(record.order.length ? record.order[0].cardFromSeconds : record.format.seconds)} | ${"-".padStart(7)} | ${"-".padStart(7)} | no sound | - | what this video is, the mark, the levels`,
  ];
  for (const o of record.order) {
    const notes = [o.loop ? "a loop, its stretch played once" : "", o.takeFile && (takeNamed(o.takeFile) || o.takeShown) ? `bought take: ${o.takeFile}` : "", o.listenFirst ? `listen first ${o.listenFirst.n} of ${o.listenFirst.of}` : "", o.cards > 1 ? `${o.cards} cards, its words go on` : ""].filter(Boolean).join("; ");
    lines.push(`${String(o.n).padStart(3)} of ${record.order.length} | ${t(o.cardFromSeconds)} | ${t(o.cardSeconds)} | ${t(o.startSeconds)} | ${t(o.seconds)} | ${o.id} | ${o.file} | ${notes || "-"}`);
  }
  if (record.held) lines.push(`waiting | ${t(record.held.card.fromSeconds)} | ${t(record.held.card.seconds)} | ${"-".padStart(7)} | ${"-".padStart(7)} | no sound | - | silent; names the rows with no kept file: ${record.held.rows.map((r) => r.id).join(", ")}`);
  lines.push(`end | ${t(record.format.seconds)}`);
  return `${lines.join("\n")}\n`;
};

/** Makes one group's video and its record. */
const make = async (group, cfg, { dir, manifestFile, manifest, bedIds, deliver, replace, mark = "" }) => {
  const { width, height, fps } = cfg.formats.preview;
  const name = nameOf(cfg, group);
  const out = join(dir, `${name}.mp4`);
  const work = join(dir, "work", safeName(group.key));
  const settled = settledTimelineOf(group, { width, height, fps, dir: work });
  const counts = settled.counts;
  // The rows with no kept file: one silent card after the last sound. What they cost is read from the ledger.
  const ledgerFile = at(...LEDGER.split("/"));
  const heldCosts = group.held?.length && existsSync(ledgerFile) ? heldCostsOf(readFileSync(ledgerFile, "utf8"), group.held.map((r) => r.id)) : null;
  const heldCard = group.held?.length ? heldCardOf(group, work, heldCosts) : null;
  // How many cards it needs is learnt by a drawing that writes no picture; its silence is added to the video's end.
  const heldParts = heldCard ? drawCardsWhole({ width, height, dry: true, cards: [heldCard] }, join(work, "cards.held.plan.json")).cards[0].parts.length : 0;
  const heldEach = Math.round(OWN.heldCardSeconds * fps);
  const timeline = { ...settled.timeline, frames: settled.timeline.frames + heldParts * heldEach };
  for (const item of timeline.items) if (!existsSync(at(...item.file.split("/")))) throw new Error(`${item.file} is in the list of what ships and is not on disk.`);
  const sound = soundOf(timeline, cfg, { fps, bedIds, read: (file) => decode(at(...file.split("/"))) });
  const wav = join(work, "sound.wav");
  // The limit is the finished file's: the sound is tried through the coder and the one gain lowered until the peak read back holds.
  const held = holdPeak({ left: sound.left, right: sound.right, maxDb: cfg.mix.truePeakMaxDb, wav });
  const handed = { lufs: num(sound.stats.lufs - held.trimDb), truePeakDb: num(sound.stats.truePeakDb - held.trimDb) };
  const stats = { ...sound.stats, programGainDb: num(sound.stats.programGainDb - held.trimDb), lufs: num(held.readBack.lufs), truePeakDb: num(held.readBack.truePeakDb), heldByPeak: sound.stats.heldByPeak || held.trimDb > 0 };
  const less = (v) => (v === null ? null : num(v - held.trimDb));
  const level = levelOf(stats, sound.pieces, cfg.mix);
  const cards = [...cardsOf(group, timeline, work, level, mark), ...(heldCard ? [heldCard] : [])];
  const drawn = drawCardsWhole({ width, height, cards }, join(work, "cards.json"));
  const parts = drawn.cards.slice(1, 1 + timeline.items.length).map((c) => c.parts);
  const heldPngs = heldCard ? drawn.cards[drawn.cards.length - 1].parts : [];
  if (drawn.cards[0].parts.length !== 1 || parts.some((p, i) => p.length !== counts[i]) || heldPngs.length !== heldParts) throw new Error(`${name}: the cards drawn are not those the times were made for.`);
  const frames = [{ png: cards[0].out, frames: timeline.open }, ...timeline.items.flatMap((item, i) => { const share = shareFrames(item.cardFrames, parts[i].length); return parts[i].map((png, j) => ({ png, frames: share[j] })); }), ...heldPngs.map((png) => ({ png, frames: heldEach }))];
  const video = await encodeCards({ cards: frames, wav, out, width, height, fps });
  const p = video.probe;
  const checks = {
    frames: p.video?.frames === timeline.frames,
    video: p.video?.codec === "h264" && p.video?.pixFmt === "yuv420p" && p.video?.width === width && p.video?.height === height && p.video?.fps === fps,
    audio: p.audio?.codec === "aac" && p.audio?.rate === RATE && p.audio?.channels === 2,
    program: stats.lufs !== null && (Math.abs(stats.lufs - cfg.mix.programLufs) <= 0.5 || stats.heldByPeak),
  };
  // What the finished file's own sound measures, read back from the MP4 (after AAC): the peak limit is checked on this.
  const back = twoChannels(out);
  const backPeak = truePeakDb(back);
  const readBack = { truePeakDb: num(backPeak), truePeakDbExact: num(backPeak, 4), lufs: num(integratedLufs(back)), seconds: num(back[0].length / RATE, 3), note: "MEASURED on the two channels of the finished file, decoded again after AAC" };
  checks.truePeak = Number.isFinite(backPeak) && backPeak <= cfg.mix.truePeakMaxDb;
  // No card of a sampler is cut (the lead's B145): the tool's words run on, and any other block that was shortened fails here.
  checks.cardsWhole = drawn.cards.every((c) => !c.shortened);
  // The rows with no kept file are named, each with what the ledger says it cost (M48). Only a group that has such rows has this check.
  const heldText = heldCard ? heldCard.blocks.map((b) => b.text).join("\n") : "";
  // The sampler of named pieces: every piece named is in it, once, in the order named, and every card's foot names the file it was made from.
  if (group.named) {
    const wanted = group.names.flatMap((w) => w.pieces.map((n) => `${w.row}|${n - 1}`));
    checks.everyNamedPiece = wanted.length === timeline.items.length && timeline.items.every((item, i) => `${item.row}|${item.index}` === wanted[i]);
    checks.everyFootNamesItsTake = timeline.items.every((item) => takeShown(item, group));
    // The film is named for pieces bought again: a piece whose file is still the one of before fails here.
    checks.everyPieceBoughtOnANote = timeline.items.every((item) => onANote(item.takeFile));
  }
  if (heldCard) checks.heldNamed = heldPngs.length > 0 && group.held.every((r) => heldText.includes(`${r.id}: waiting.`) && (heldCosts?.get(r.id)?.calls ?? 0) > 0 && heldText.includes(`${heldCosts.get(r.id).creditsCharged} credit`));
  const record = await recordOf(import.meta.url, {
    what: group.named ? "sound sampler of named pieces" : "sound sampler", ...(mark ? { mark } : {}), group: group.key, label: group.label, nn: group.nn, name: `${name}.mp4`,
    ...(group.named ? { named: { pieces: group.names, from: group.asked ? "the tree: public/audio/manifest.json (record.sfx[].take_file) over the rows of sound/sounds.json" : "a list given", ...(group.asked ? { asked: { from: "REMADE_PIECES of tools/lib/samplers.mjs: the pieces the manager's call M56 names", ...group.asked } } : {}), rule: "kit/addenda/012, section 3.5 (the manager's calls M56 and M59; the lead's ruling of Dec 2, 2026, 1:50 PM MT): every piece that ships from a take bought again on a note, each once, in the order of sound/sounds.json. A take bought on a note is known by its name: `take_file` ends .note.wav or .note.remake.wav (STATED by the sound's buyer, Dec 2, 2026, 1:40 PM MT). It is not a group of sound/sounds.json. `asked.notInIt` names the pieces M56 names that do not ship from such a take on this tree: they are not played. `order[].file` and its sha256 say which file was played. No piece is marked listen first here.", notBoughtOnANote: timeline.items.filter((item) => !onANote(item.takeFile)).map((item) => item.id) } } : {}),
    list: { file: shown(manifestFile), sha256: sha256Of(manifestFile) }, sounds: { file: "sound/sounds.json", sha256: sha256Of(at("sound", "sounds.json")) },
    format: { width, height, fps, frames: timeline.frames, seconds: num(timeline.frames / fps, 4) }, own: OWN, mixOwn: MIX_OWN, mix: cfg.mix,
    levels: "Each sound through renderMix of tools/lib/mixer.mjs with no place and no room: a bed (class bed) is set to mix.voiceLufs - mix.bedsBelowVoiceDb by the list's loudness of its piece (classLufsFrom; a list's number that is not of the sound as played here is in listNotUsed), every other sound (class sound) plays as its shipped file; then one gain for the whole video to mix.programLufs, held under mix.truePeakMaxDb.",
    program: { beforeProgram: sound.stats.beforeProgram, programGainDb: stats.programGainDb, heldByPeak: stats.heldByPeak, lufs: stats.lufs, truePeakDb: stats.truePeakDb, programLufs: cfg.mix.programLufs, shortOfProgramDb: level.shortOfProgramDb, measured: "MEASURED on the sound read back after the AAC coder (the finished file's sound); `handed` is the same sound as handed to the coder", handed,
      peakHold: { limitDb: cfg.mix.truePeakMaxDb, marginDb: held.marginDb, trimDb: held.trimDb, tries: held.tries, note: "The limit is checked on the finished file. Each try: the gain taken off the whole sound, its true peak as handed to the coder, its true peak read back after the coder. MEASURED." }, words: levelWords(level), rule: "One gain towards mix.programLufs, held under mix.truePeakMaxDb (the mixer's rule). No limiter, no compressor, no gain of its own for any sound." },
    beds: { count: level.beds, gameLufs: level.bedGameLufs, aboveGameDb: level.bedsAboveGameDb, note: "How far from the level the game's own mix sets a bed (mix.voiceLufs - mix.bedsBelowVoiceDb) the beds play in this video: the one gain of the video. MEASURED." },
    classLevels: Object.fromEntries(Object.entries(sound.stats.levels).map(([k, v]) => [k.replace(/^sound\|/, ""), v])),
    listNotUsed: sound.listNotUsed,
    ...(heldCard ? { held: {
      how: "A row of this group in sound/sounds.json with no piece in the list of what ships is held: it is named on one silent card at the end, not played. What it cost and which check it failed are read from the ledger. MEASURED: read by this tool from those files.",
      ledger: existsSync(ledgerFile) ? { file: LEDGER, sha256: sha256Of(ledgerFile) } : null,
      rows: group.held.map((r) => ({ ...r, words: heldWordsOf(r, heldCosts ? heldCosts.get(r.id) : null), ledger: heldCosts?.get(r.id) ?? null, notShipped: (manifest.notShipped ?? []).filter((x) => x.row === r.id) })),
      card: { cards: heldPngs.map((f) => shown(f)), fromSeconds: num((timeline.frames - heldParts * heldEach) / fps, 4), seconds: num((heldParts * heldEach) / fps, 4), sound: "none: the video is silent while it is up" },
    } } : {}),
    readBack, checks, cardsShortened: drawn.cards.filter((c) => c.shortened).map((c) => shown(c.out)),
    cardsRunOn: drawn.cards.filter((c) => c.parts.length > 1).map((c) => ({ cards: c.parts.map((p) => shown(p)), note: "the tool's words of this sound did not fit one card: they go on, on the next; no word is dropped" })),
    fonts: drawn.fonts,
    listenFirst: { count: group.items.filter((i) => i.listenFirst).length, note: "They are the first cards of the video, in the order of `listenFirst` in the list of what ships (kit/addenda/009, section 6). The words in `why` are a tool's (STATED by a tool), not a hearing." },
    order: timeline.items.map((item, i) => ({
      n: item.n, id: item.id, row: item.row, piece: item.index + 1, take: item.take, ...(item.takeFile ? { takeFile: item.takeFile } : {}), ...(group.named ? { ...(takeShown(item, group) ? { takeShown: true } : {}), boughtOnANote: onANote(item.takeFile) } : {}), kind: item.kind,
      file: item.file, sha256: sha256Of(at(...item.file.split("/"))),
      startSeconds: item.startSeconds, seconds: item.seconds, loop: item.loop, cardFromSeconds: num(item.cardFrame / fps, 4), cardSeconds: num(item.cardFrames / fps, 4), ...(parts[i].length > 1 ? { cards: parts[i].length, eachCardSeconds: shareFrames(item.cardFrames, parts[i].length).map((n) => num(n / fps, 4)) } : {}),
      class: sound.pieces[i].class, classGainDb: sound.pieces[i].classGainDb, classMeasure: sound.pieces[i].classMeasure, classLufsFrom: sound.pieces[i].classLufsFrom,
      measured: { fileTruePeakDb: sound.pieces[i].file.truePeakDb, fileLufs: sound.pieces[i].file.lufs, inVideoTruePeakDb: less(sound.pieces[i].inVideo.truePeakDb), inVideoLufs: less(sound.pieces[i].inVideo.lufs), note: "MEASURED on the sound handed to the coder; a loudness of null is a sound under 0.4 s, too short for the measure" },
      listPeakDb: item.listPeakDb, soundsLike: item.soundsLike, listenFirst: item.listenFirst,
    })),
    output: { path: shown(out), bytes: readFileSync(out).length, sha256: sha256Of(out), probe: p },
    heard: "UNKNOWN: nobody in the build can hear (mix.note)",
  });
  writeJson(`${out}.record.json`, record);
  writeFileSync(`${out}.cards.txt`, cardsListOf(record));
  const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
  console.log(`Sampler ${String(group.nn).padStart(2, "0")} ${group.name}: ${shown(out)}, ${group.items.length} sounds (${record.listenFirst.count} to listen to first), ${record.format.seconds} s, ${timeline.frames} frames; ${stats.lufs} LUFS, true peak ${stats.truePeakDb} dB read back, gain ${stats.programGainDb} dB${held.trimDb ? ` (${held.trimDb.toFixed(2)} dB of it taken off to hold the peak after the coder)` : ""}${stats.heldByPeak ? " (held under mix.programLufs by the peak)" : ""}; ${(record.output.bytes / 1e6).toFixed(2)} MB`);
  if (record.cardsRunOn.length) console.log(`  ${record.cardsRunOn.length} sound(s) have the tool's words on more than one card: ${record.cardsRunOn.map((c) => c.cards.length).join(", ")} cards.`);
  if (group.asked?.notInIt.length) console.log(`  ${group.asked.notInIt.length} of the ${group.asked.count} pieces the manager's call M56 names are not bought again on this tree and are not in it: ${group.asked.notInIt.join(", ")}.`);
  if (group.named && record.named.notBoughtOnANote.length) console.log(`  ${record.named.notBoughtOnANote.length} of the ${timeline.items.length} pieces ship from a file that is not a take bought on a note: ${record.named.notBoughtOnANote.join(", ")}. The check everyPieceBoughtOnANote fails.`);
  if (record.cardsShortened.length) console.log(`  ${record.cardsShortened.length} card(s) could not hold all of their words: ${record.cardsShortened.join(", ")}. The check cardsWhole fails.`);
  if (failed.length) throw new Error(`${name}: the checks ${failed.join(", ")} did not pass; the record is at ${shown(out)}.record.json`);
  if (deliver) {
    const target = join(root, "deliver", `${name}.mp4`);
    if (replace && existsSync(target) && sha256Of(target) !== record.output.sha256) for (const f of [target, `${target}.record.json`]) rmSync(f, { force: true });
    const kept = await keepFile({ from: out, to: "deliver", key: "soundSampler", nn: group.nn, fill: { group: group.name } });
    console.log(`  ${kept.already ? "already in" : "copied to"} ${shown(kept.target)}`);
  }
  return { group, name, out, record };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["group", "mark", "out"], switches: ["list", "no-deliver", "replace", "remade"] });
  const mark = typeof o.mark === "string" ? o.mark.trim().replace(/\.$/, "") : "";
  if (o._.length) throw new UsageError("Nothing is given without a name.");
  const cfg = config();
  const manifestFile = at("public", "audio", "manifest.json");
  if (!existsSync(manifestFile)) throw new Error("There is no list of what ships (public/audio/manifest.json): nothing can be sampled.");
  const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
  const sounds = JSON.parse(readFileSync(at("sound", "sounds.json"), "utf8"));
  const plan = planOf(sounds, manifest);
  const without = Object.keys(sounds.groups).filter((k) => !plan.some((g) => g.key === k));
  if (o.group && !plan.some((g) => g.key === o.group)) throw new UsageError(`--group is one of ${plan.map((g) => g.key).join(", ")}${without.includes(o.group) ? ` (${o.group} has no kept sound)` : ""}, not ${o.group}.`);
  if (o.remade && o.group) throw new UsageError("--remade makes the sampler of the pieces bought again; --group one group's. Give one of the two.");
  const chosen = o.remade ? [remadePlanOf(sounds, manifest)] : plan.filter((g) => !o.group || g.key === o.group);
  if (o.list) {
    for (const g of chosen) {
      console.log(`${nameOf(cfg, g)}.mp4: ${g.items.length} sounds, ${g.items.filter((i) => i.listenFirst).length} to listen to first`);
      for (const i of g.items) console.log(`  ${String(i.n).padStart(3)}  ${i.id}${i.listenFirst ? `  [listen first, place ${i.listenFirst.place} of the list]` : ""}  ${i.file}${takeShown(i, g) ? `  (bought take: ${i.takeFile})` : ""}`);
      if (g.held.length) console.log(`  not played, no kept file (named on one silent card at the end): ${g.held.map((r) => r.id).join(", ")}`);
    }
    if (without.length && !o.remade) console.log(`No sampler, no kept sound: ${without.join(", ")}`);
    if (o.remade && chosen[0].asked.notInIt.length) console.log(`Not bought again on this tree, and not in it (${chosen[0].asked.notInIt.length} of the ${chosen[0].asked.count} the manager's call M56 names): ${chosen[0].asked.notInIt.join(", ")}`);
    return 0;
  }
  needDisk(cfg);
  // --out: a trial. It stays under out/work/ and nothing of it goes to deliver/.
  const work = at("out", "work");
  const dir = typeof o.out === "string" ? resolve(root, o.out) : at("out", "work", "samplers");
  if (typeof o.out === "string" && !dir.startsWith(work + sep)) throw new UsageError(`--out is a folder under out/work/ (a trial), not ${o.out}.`);
  const trial = typeof o.out === "string";
  const bedIds = bedIdsOf();
  const made = [];
  for (const g of chosen) made.push(await make(g, cfg, { dir, manifestFile, manifest, bedIds, deliver: !trial && !o["no-deliver"], replace: !!o.replace, mark }));
  if (without.length && !o.remade) console.log(`No sampler, no kept sound: ${without.join(", ")}`);
  if (!o.group && !o.remade) {
    // Those to listen to first, across the groups, in the list's own order: where each is.
    const where = new Map();
    for (const m of made) for (const row of m.record.order) if (row.listenFirst) where.set(row.id, { video: m.record.name, n: row.n, startSeconds: row.startSeconds });
    const index = (manifest.listenFirst ?? []).map((e, i) => ({ place: i + 1, row: e.row, order: e.order, pieces: (e.ids ?? [e.id]).map((id) => ({ id, ...(where.get(id) ?? { video: null, note: manifest.items?.[id]?.kind === "line" ? "a voice line: it is in the test talking, not in a sound sampler" : "not in a sampler" }) })) }));
    const file = join(dir, "listen-first.json");
    writeJson(file, await recordOf(import.meta.url, { what: "those to listen to first, in the order of the list of what ships, and where each is in the samplers", list: { file: shown(manifestFile), sha256: sha256Of(manifestFile) }, entries: index, heldByItsPeak: { what: "voice lines that their own peak keeps under the voice level (Decision B50): each is played with the smaller of (mix.voiceLufs - its listed lufs) and (mix.truePeakMaxDb - its listed peakDb), no limiter; they are in the test talking, with the same words at the foot of the card", voiceLufs: cfg.mix.voiceLufs, truePeakMaxDb: cfg.mix.truePeakMaxDb, rows: heldVoicesOf(manifest.items, cfg.mix) }, heard: "UNKNOWN: nobody in the build can hear (mix.note)" }));
    console.log(`Those to listen to first: ${index.length} entries of the list, ${where.size} sounds; where each is: ${shown(file)}`);
  }
  return 0;
};

await main(import.meta.url, "Sampler", USAGE, run);
