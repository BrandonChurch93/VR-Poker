// What kit/09-QA-GAUNTLET.md (The film, sound and card) checks of the preview of one whole hand, one line each:
// "frames equal length times rate; H.264 with AAC; plays on a phone; captions on; the mixed sound of its take",
// and kit/08-BUILD-ORDER.md, Phase 7: "one whole hand with banter and several gags"; kit/07-QUALITY-BAR.md:
// "always made at the preview tier and at `formats.preview`. Expect it to run 2 to 4 minutes." Pure: it reads
// what ffprobe says of the file and the records that travel with it (keep, fit, clip; the take's record, of
// tools/wholehand.mjs or of tools/phase7take.mjs).
export const PASS = "PASS";
export const FAIL = "FAIL";
export const NONE = "NOT MEASURED";
/** The names of the lines, in the kit's words and in the order they are printed. */
export const NAMES = [
  "frames equal length times rate",
  "H.264 with AAC",
  "plays on a phone",
  "captions on",
  "the mixed sound of its take",
  "one whole hand with banter and several gags",
  "made at the preview tier and at `formats.preview`; 2 to 4 minutes",
];
/** "several gags" (kit/08, Phase 7): read as three or more. The kit gives no number; this is the gates builder's reading. */
export const SEVERAL = 3;

/**
 * The gags a take's record names as played, from either shape a take's record has (the lead's B8562). A gag is
 * counted only where the record holds the measure of its success: the shop raised its event (`events`).
 *   tools/wholehand.mjs: `gags` is a list, one row for each gag the shop's own playGag played: { name, ... }.
 *     The tool fails its own take (`faults`) when a gag was not played whole; where the record holds `events`,
 *     a row whose name is not among them is named here too.
 *   tools/phase7take.mjs (real player hands): `gags` is { lighter, peanut, item }. A row of lighter or peanut
 *     holds `raised`, and its event (lighter.flick, peanut.eat) must be in `events`. The bought thing's work is
 *     the record's `item` (its closings), with the thing in `bought` and a `use.<thing>.` event in `events`.
 * Returns { names, faults }: `faults` names every row that is not what its shape holds (bad data), and a row
 * that says a gag was done without its event. A gag that was not tried (a null row) is not counted, and is no fault.
 */
export const gagsPlayedOf = (take) => {
  const names = [];
  const faults = [];
  const g = take?.gags;
  const events = Array.isArray(take?.events) && take.events.every((e) => typeof e === "string") ? take.events : null;
  if (take?.events !== undefined && events === null) faults.push("the take's record holds `events` that is not a list of names");
  if (Array.isArray(g)) {
    for (const [i, row] of g.entries()) {
      if (!row || typeof row !== "object" || typeof row.name !== "string" || !row.name) faults.push(`gag row ${i} of the take's record has no name`);
      else if (events && !events.includes(row.name)) faults.push(`gag ${row.name}: its event was not raised`);
      else if (names.includes(row.name)) faults.push(`gag ${row.name} is named twice`);
      else names.push(row.name);
    }
    return { names, faults };
  }
  if (!g || typeof g !== "object") return { names, faults: [...faults, "the take's record holds no gags"] };
  // tools/phase7take.mjs
  if (events === null) return { names, faults: [...faults, "the take's record holds no list of the events the shop raised, so no gag's success is measured"] };
  const BY_HAND = { lighter: "lighter.flick", peanut: "peanut.eat" };
  for (const key of Object.keys(g)) if (!(key in BY_HAND) && key !== "item") faults.push(`the gag row "${key}" is not one this check reads`);
  for (const [key, event] of Object.entries(BY_HAND)) {
    const row = g[key];
    if (row === null || row === undefined) continue;
    if (typeof row !== "object" || typeof row.raised !== "boolean") faults.push(`the gag row "${key}" does not say whether its event was raised`);
    else if (row.raised !== events.includes(event)) faults.push(`the gag row "${key}" says raised ${row.raised}, and ${event} is ${events.includes(event) ? "" : "not "}among the events`);
    else if (row.raised) names.push(event);
  }
  const work = take.item;
  if (work !== null && work !== undefined) {
    const bought = Array.isArray(take.bought) ? take.bought.filter((b) => typeof b === "string" && b) : null;
    if (typeof work !== "object" || !Array.isArray(work.closings)) faults.push("the bought thing's work holds no list of closings");
    else if (bought === null) faults.push("the take's record holds no list of what was bought");
    else {
      const used = events.filter((e) => bought.some((b) => e.startsWith(`use.${b}.`)));
      if (used.length && !work.closings.length) faults.push(`${used[0]} is among the events and the hand's work holds no closing`);
      for (const e of used) if (!names.includes(e)) names.push(e);
    }
  }
  return { names, faults };
};
const line = (state, name, words) => ({ state, name, words });

/** The clip's own record inside a kept or fitted file's record (`sourceRecord`, at any depth); null when there is none. */
export const clipRecordOf = (record) => {
  let r = record;
  for (let i = 0; r && typeof r === "object" && i < 6; i++) {
    if (r.what === "clip") return r;
    r = r.sourceRecord;
  }
  return null;
};
/** Every record on the way from the file's own to the clip's, the file's first. */
const chainOf = (record) => {
  const out = [];
  for (let r = record, i = 0; r && typeof r === "object" && i < 6; i++, r = r.sourceRecord) out.push(r);
  return out;
};

/**
 * `file`: { video: { codec, width, height, pixFmt, fps, frames, profile, level }, audio: { codec, rate, channels, profile }, seconds, audioSeconds }.
 * `record`: the record beside the file. `take`: the record tools/wholehand.mjs wrote for the take, or null.
 * `cfg`: config/showcase.json (formats.preview).
 */
export const previewLines = ({ file, record = null, take = null, cfg }) => {
  const out = [];
  const clip = clipRecordOf(record);
  const v = file.video;
  const a = file.audio;
  const noRecord = "no record of the clip travels with the file (tools/clip.mjs writes it; keep and fit carry it on)";

  // frames equal length times rate
  {
    const name = "frames equal length times rate";
    if (!v || !(v.fps > 0)) out.push(line(FAIL, name, "the file has no picture stream"));
    else if (!clip) out.push(line(FAIL, name, `${v.frames} frames at ${v.fps} a second in the file; ${noRecord}, so the length of its take is not known`));
    else {
      const perFrame = clip.take.tickHz / clip.fps;
      const whole = clip.from === 0 && clip.frames * perFrame === clip.take.ticks;
      const faults = [];
      if (v.frames !== clip.frames) faults.push(`the file holds ${v.frames} frames, the clip drew ${clip.frames}`);
      if (v.fps !== clip.fps) faults.push(`${v.fps} frames a second, the clip was drawn at ${clip.fps}`);
      if (clip.frames !== clip.seconds * clip.fps) faults.push(`${clip.frames} frames are not ${clip.seconds} s times ${clip.fps}`);
      if (!whole) faults.push(`frames ${clip.from} to ${clip.from + clip.frames - 1} are not the whole take (${clip.take.ticks} ticks at ${clip.take.tickHz} a second is ${clip.take.ticks / perFrame} frames)`);
      out.push(line(faults.length ? FAIL : PASS, name, faults.length ? faults.join("; ") : `${v.frames} frames = ${clip.seconds} s x ${clip.fps}, the whole take of ${clip.take.ticks} ticks`));
    }
  }
  // H.264 with AAC
  out.push(line(v?.codec === "h264" && a?.codec === "aac" ? PASS : FAIL, "H.264 with AAC", `picture ${v?.codec ?? "none"}, sound ${a?.codec ?? "none"}`));
  // plays on a phone: what a file must be for a phone's own player is measured; the playing is not.
  {
    const name = "plays on a phone";
    const faults = [];
    if (v?.codec !== "h264") faults.push(`the picture is ${v?.codec ?? "missing"}, not H.264`);
    if (v && v.pixFmt !== "yuv420p") faults.push(`the picture is ${v.pixFmt}, not yuv420p`);
    if (v && /4:4:4|4:2:2|High 10/i.test(String(v.profile))) faults.push(`H.264 profile ${v.profile}`);
    if (v && !(v.level > 0 && v.level <= 42)) faults.push(`H.264 level ${v.level > 0 ? v.level / 10 : "unknown"}, over 4.2`);
    if (v && (v.width % 2 || v.height % 2)) faults.push(`${v.width}x${v.height} is not even`);
    if (!/mp4/.test(String(file.format))) faults.push(`the file is ${file.format}, not MP4`);
    if (a && a.codec === "aac" && a.profile && !/^LC$/i.test(a.profile)) faults.push(`AAC profile ${a.profile}, not LC`);
    const measures = `H.264 ${v?.profile ?? "?"} level ${v?.level > 0 ? v.level / 10 : "?"}, ${v?.pixFmt ?? "?"}, ${v?.width}x${v?.height} at ${v?.fps}, AAC ${a?.profile ?? "?"} ${a?.rate ?? "?"} Hz in ${file.format}`;
    out.push(faults.length ? line(FAIL, name, faults.join("; ")) : line(NONE, name, `no phone has played it: nobody in the build holds one. MEASURED of the file: ${measures}`));
  }
  // captions on
  {
    const name = "captions on";
    const c = clip?.captionsRead;
    if (!clip) out.push(line(FAIL, name, noRecord));
    else if (!c) out.push(line(FAIL, name, "the clip's record holds no reading of the captions"));
    else {
      const faults = [];
      if (c.pageFirst !== true || c.pageLast !== true) faults.push(`the page's switch was ${c.pageFirst} at the first frame and ${c.pageLast} at the last`);
      if (c.take !== true) faults.push(`the take's own switch is ${c.take}`);
      if (!(c.plates?.frames > 0)) faults.push("no frame holds a plate");
      if (clip.captions !== true) faults.push(`the words: ${clip.words ?? c.words?.state ?? "not read"}`);
      out.push(line(faults.length ? FAIL : PASS, name, faults.length ? faults.join("; ") : `the switch on at the first and last frame and in the take; ${c.plates.frames} frames hold a plate; words ${clip.words}`));
    }
  }
  // the mixed sound of its take
  {
    const name = "the mixed sound of its take";
    if (!a) out.push(line(FAIL, name, "the file has no sound stream"));
    else if (!clip) out.push(line(FAIL, name, noRecord));
    else {
      const faults = [];
      const s = clip.sound;
      if (!s || !s.stats) faults.push("the clip's record holds no mix");
      else {
        if (s.stats.silent) faults.push("the mix is silent");
        if (!(s.played > 0)) faults.push("no sound of the take was played into the mix");
        const skipped = Array.isArray(s.skipped) ? s.skipped.length : Number(s.skipped || 0);
        if (skipped > 0) faults.push(`${skipped} sounds of the take were skipped for a missing file`);
        // mixedFrom records the request, not what the selector found. Count unique inputs, not plays.
        if (s.mixedFrom === "the shipped files") {
          const inputs = Object.values(s.used ?? {});
          if (!inputs.length || inputs.some(u => u?.road !== "shipped") ||
              s.roads?.shipped !== inputs.length || Object.keys(s.roads).length !== 1)
            faults.push("the shipped mix does not document exclusively shipped inputs");
        }
        if (s.stats.seconds * clip.take.tickHz !== clip.take.ticks) faults.push(`the mix is ${s.stats.seconds} s, the take ${clip.take.ticks / clip.take.tickHz} s`);
      }
      if (Number.isFinite(file.audioSeconds) && v && Math.abs(file.audioSeconds - v.frames / v.fps) > 2 / v.fps + 0.05) faults.push(`the sound is ${file.audioSeconds.toFixed(2)} s long, the picture ${(v.frames / v.fps).toFixed(2)} s`);
      for (const r of chainOf(record)) if (r.what === "fit" && r.soundCopied !== true) faults.push("the fitted copy's sound is not the clip's own stream");
      out.push(line(faults.length ? FAIL : PASS, name, faults.length ? faults.join("; ") : `${s.played} sounds of take ${String(clip.take.sha256).slice(0, 12)} mixed (${s.mixedFrom ?? "the source files"}), none skipped; ${s.stats.seconds} s, the take's length; heard by nobody`));
    }
  }
  // one whole hand with banter and several gags
  {
    const name = "one whole hand with banter and several gags";
    if (!clip) out.push(line(FAIL, name, noRecord));
    else if (!take) out.push(line(FAIL, name, `no record of tools/wholehand.mjs for take ${String(clip.take.sha256).slice(0, 12)}: the preset ${clip.take.preset} alone holds no gag`));
    else if (take.takeSha256 !== clip.take.sha256) out.push(line(FAIL, name, `the take's record is of take ${String(take.takeSha256).slice(0, 12)}, the clip of take ${String(clip.take.sha256).slice(0, 12)}`));
    else if (!Array.isArray(take.faults) || take.faults.length) out.push(line(FAIL, name, Array.isArray(take.faults) ? take.faults.join("; ") : "the take's record holds no list of faults"));
    else if (!(take.handEndedAt > 0) || !(take.handEndedAt <= clip.take.ticks)) out.push(line(FAIL, name, `the hand does not end inside the take (ended at tick ${take.handEndedAt}, the take holds ${clip.take.ticks})`));
    else {
      const played = gagsPlayedOf(take);
      if (played.faults.length) out.push(line(FAIL, name, `the take's record of its gags: ${played.faults.join("; ")}`));
      else if (played.names.length < SEVERAL) out.push(line(FAIL, name, `${played.names.length} gags in the take; "several" is read here as ${SEVERAL} or more`));
      else if (!(take.lines > 0)) out.push(line(FAIL, name, "no line is said in the take: no banter"));
      else out.push(line(PASS, name, `the hand ends ${(take.handEndedAt / take.tickHz).toFixed(1)} s in; ${played.names.length} gags played whole (${played.names.join(", ")}); ${take.lines} lines said`));
    }
  }
  // the preview tier, formats.preview, 2 to 4 minutes
  {
    const name = "made at the preview tier and at `formats.preview`; 2 to 4 minutes";
    const want = cfg.formats.preview;
    const faults = [];
    if (!clip) faults.push(noRecord);
    else if (clip.tier !== "preview") faults.push(`the tier is ${clip.tier}`);
    if (v && (v.width !== want.width || v.height !== want.height)) faults.push(`${v.width}x${v.height}, not ${want.width}x${want.height}`);
    if (v && want.fps && v.fps !== want.fps) faults.push(`${v.fps} frames a second, not ${want.fps}`);
    const seconds = v ? v.frames / v.fps : 0;
    if (!(seconds >= 120 && seconds <= 240)) faults.push(`${seconds} s long`);
    out.push(line(faults.length ? FAIL : PASS, name, faults.length ? faults.join("; ") : `tier preview, ${v.width}x${v.height}, ${seconds} s`));
  }
  return out;
};

export const lastLine = (lines) => {
  const fail = lines.filter((l) => l.state === FAIL).length;
  const none = lines.filter((l) => l.state === NONE).length;
  return fail + none === 0 ? `Preview check: PASS, ${lines.length} lines.` : `Preview check: FAIL, ${fail + none} of ${lines.length} lines not passed: ${fail} FAIL, ${none} NOT MEASURED.`;
};
