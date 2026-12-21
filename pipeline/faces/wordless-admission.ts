// Offline only. From the repo root: npx --no-install tsx pipeline/faces/wordless-admission.ts F1.45
// A match establishes metadata consistency, NOT permission, listening approval,
// presence in a cold pack, preservation of a prior silent gesture or scheduling.
// No paths in an input document are opened; no audio or credentials are read.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { readPerformance } from "../../src/faces/performance";

type Read = (relative: string) => string;
type Admission = Readonly<{ id: string; man: string; seconds: number; cut: string; timingSha: string }>;
type Result = { row: Admission; reason: null } | { row: null; reason: string };
const refuse = (reason: string): Result => ({ row: null, reason });
const empty = (a: unknown) => Array.isArray(a) && a.length === 0;
const digest = (s: unknown) => typeof s === "string" && /^[a-f0-9]{16}$/.test(s);
const one = (rows: unknown, id: string) => {
  const matches = Array.isArray(rows) ? rows.filter(r => r?.id === id) : [];
  return matches.length === 1 ? matches[0] : null;
};

/** A fail-closed join of the records written by ship and by the face bake.
 * Return only primitive fields, never a reference to a mutable input row. */
export function inspectWordless(id: string, read: Read = path => readFileSync(path, "utf8")): Result {
  if (!/^F1\.\d{2}$/.test(id)) return refuse("not an F1 id");
  let stage = "script";
  try {
    const script = one(JSON.parse(read("script/lines.json")), id);
    const man = script?.speaker;
    if (script?.block !== "F1" || script.kind !== "sound" || script.spoken !== "" ||
        !["Sal", "Vince", "Donnie"].includes(man)) return refuse("not one wordless script row");

    stage = "manifest";
    const m = JSON.parse(read("public/audio/manifest.json"));
    if (m.version !== 1 || ![m.notShipped, m.record?.notShipped].every(rows =>
      Array.isArray(rows) && !rows.some(r => r?.row === id))) return refuse("excluded or incomplete manifest");
    const v = one(m.record?.voice, id), item = m.items?.[id];
    if (!v || item?.kind !== "line" || !Array.isArray(item.pieces) || item.pieces.length !== 1)
      return refuse("missing or ambiguous shipped voice");
    const p = item.pieces[0], seconds = p?.seconds, source = "audio/voice/cuts/" + id + ".wav";
    if (p?.id !== id || p.file !== "voice/" + id || p.source !== source || p.loop !== null ||
        v.piece !== id || v.kind !== "sound" || v.speaker !== man || v.source !== source ||
        !Number.isFinite(seconds) || seconds <= 0 || seconds !== v.seconds) return refuse("voice identity or duration");
    const sound = item.timing?.sound;
    if (!Number.isFinite(sound?.from) || !Number.isFinite(sound?.to) ||
        !(sound.from >= 0 && sound.from < sound.to && sound.to <= seconds)) return refuse("invalid sound span");
    const agrees = (t: typeof item.timing) => t?.passed === true && t.state === "no words" &&
      t.firstWordAfterSound === null && t.sound?.from === sound.from && t.sound?.to === sound.to;
    if (![item.timing, v.timing].every(t => agrees(t) && empty(t.words))) return refuse("unverified wordless timing");
    for (const [slot, codec, ext] of [["first", "opus", "ogg"], ["second", "mp3", "mp3"]]) {
      const path = "public/audio/" + codec + "/voice/" + id;
      const f = v.files?.[codec], set = m.sets?.[slot];
      if (set?.dir !== codec || set.ext !== ext || f?.file !== path + "." + ext || f.timing !== path + ".json" ||
          f.readBack?.pass !== true || !digest(f.sha256) || !Number.isSafeInteger(f.bytes) || f.bytes <= 0 ||
          !Number.isFinite(f.seconds) || f.seconds <= 0 || Math.abs(f.seconds - seconds) > 0.03)
        return refuse("missing or failed " + codec + " readback");
    }

    stage = "timing";
    const timingText = read("public/audio/opus/voice/" + id + ".json");
    const timingSha = createHash("sha256").update(timingText).digest("hex").slice(0, 16);
    const t = JSON.parse(timingText);
    if (t.id !== id || t.piece !== id || t.kind !== "sound" || t.speaker !== man || t.seconds !== seconds ||
        !empty(t.wordTimes) || t.words !== null || !agrees(t.timing) || !digest(t.timing.cut) ||
        t.noWord?.bursts?.stopStart?.named !== false) return refuse("wordless sidecar or stop-start check");

    stage = "face";
    const index = JSON.parse(read("public/faces/index.json")), entry = index.rows?.[id];
    const text = read("public/faces/" + id + ".json"), face = JSON.parse(text);
    const jaw = readPerformance(face, () => {})?.curves.jawOpen;
    // checked refers to *word* alignment; pulse faces can legitimately have checked=false.
    if (index.v !== 1 || entry?.man !== man || entry.silent !== false || entry.seconds !== seconds ||
        entry.bytes !== Buffer.byteLength(text) || face.id !== id || face.man !== man || face.kind !== "sound" ||
        face.silent !== false || face.seconds !== seconds || face.hz !== index.hz || face.steps?.hz !== index.stepHz ||
        !empty(face.words) || face.made?.route !== "pulses" || face.made.sound !== t.timing.cut ||
        face.timing?.from !== "pulses" || face.timing.sha !== timingSha || face.timing.file !== v.files.opus.timing ||
        !(jaw instanceof Uint8Array && jaw.some(value => value > 0))) return refuse("unmatched or silent face");
    return { row: Object.freeze({ id, man, seconds, cut: t.timing.cut, timingSha }), reason: null };
  } catch {
    return refuse("unreadable " + stage + " metadata");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ids = process.argv.slice(2);
  if (!ids.length) throw Error("Supply one or more F1 ids");
  for (const id of ids) {
    const result = inspectWordless(id);
    console.log(JSON.stringify({ id, ...result }));
    if (!result.row) process.exitCode = 1;
  }
}
