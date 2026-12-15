// Proof (b) of B8034 for the voice rows and the face rows: does the page reach the id?
// Reads only. Run from the repo root: node_modules/.bin/tsx kit/notes/third_reader/reach.ts
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
const ROOT = resolve(process.env.REPO ?? ".");
const OUT = resolve(process.argv[2] ?? join(ROOT, "kit/notes/third_reader"));
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const lineOf = (file: string, needle: string | RegExp): number => {
  const rows = read(file).split("\n");
  const i = rows.findIndex((r) => (typeof needle === "string" ? r.includes(needle) : needle.test(r)));
  return i < 0 ? 0 : i + 1;
};
const main = async () => {
  const { ROWS } = await import(join(ROOT, "src/talk/triggers.ts"));
  const { MOMENTS, LINE } = await import(join(ROOT, "src/talk/data.ts"));
  const parts = JSON.parse(read("parts/PARTS.json"));
  const rows: any[] = parts.parts ?? parts.rows ?? parts;
  const manifest = JSON.parse(read("public/audio/manifest.json"));
  const index = JSON.parse(read("public/faces/index.json"));
  // the lines of code the proof stands on; a 0 is a line not found and fails every row that needs it
  const at = {
    manifestUrl: lineOf("src/sound/loader.ts", /MANIFEST_URL\s*=\s*"audio\/manifest\.json"/),
    manifestFetch: lineOf("src/sound/index.ts", "options.manifestUrl ?? MANIFEST_URL"),
    laughRows: lineOf("src/scenes/sal/puppet/system.ts", "export const REACTIVE_LAUGH_ROWS"),
    laughSay: lineOf("src/scenes/sal/puppet/system.ts", "if (rowId && sayLine(world, rowId))"),
    linesImport: lineOf("src/talk/data.ts", "script/lines.json"),
    momentsImport: lineOf("src/talk/data.ts", "script/moments.json"),
    rows: lineOf("src/talk/triggers.ts", "export const ROWS"),
    soundId: lineOf("src/talk/system.ts", "?.sound_id"),
    faceFetch: lineOf("src/faces/store.ts", "fetch(join(url, `${id}.json`))"),
    faceIndex: lineOf("src/faces/store.ts", 'fetch(join(url, "index.json"))'),
    faceAll: lineOf("src/faces/store.ts", "Object.keys(index.rows).map((id) => ({ id, order: loadRank(id"),
    faceBegin: lineOf("src/main.ts", "void beginDeferredFaces()"),
  };
  const rowMoments = new Set<string>((ROWS as any[]).map((r) => r.moment));
  const holds = new Map<string, string[]>(); // line id -> moments that hold it as an entry or as a `then`
  const put = (id: string, m: string) => holds.set(id, [...(holds.get(id) ?? []), m]);
  for (const m of MOMENTS as any[]) for (const e of m.entries) { put(e.id, m.id); if (typeof e.then === "string") put(e.then, m.id + ">then"); }
  const cueOf = new Map<string, string[]>(); // sound row id -> the cue rows that name it by sound_id
  for (const [id, r] of LINE as Map<string, any>) if (r.sound_id) cueOf.set(r.sound_id, [...(cueOf.get(r.sound_id) ?? []), id]);
  // the reactive laugh rows, read from the text of the list itself: man -> ids (the first quoted id of each line of the list)
  const laughOf = new Map<string, string>();
  {
    const text = read("src/scenes/sal/puppet/system.ts").split("\n");
    let man = "";
    for (let i = at.laughRows; i > 0 && i < text.length && !/^};/.test(text[i]); i++) {
      const head = /^\s{2}(Sal|Vince|Donnie): \[/.exec(text[i]);
      if (head) man = head[1];
      const id = /^\s{4}"([A-Z]\d+\.[0-9r]+)"/.exec(text[i]);
      if (id && man) laughOf.set(id[1], `${man}@${i + 1}`);
    }
  }
  const reach = (id: string): { ok: boolean; how: string; why: string } => {
    const own = (holds.get(id) ?? []);
    const live = own.filter((m) => rowMoments.has(m.replace(">then", "")));
    if (live.length) return { ok: true, how: `moment ${live[0]}${live.length > 1 ? ` and ${live.length - 1} more` : ""} of script/moments.json holds it (src/talk/data.ts:${at.momentsImport}) and a row of ROWS sets that moment off (src/talk/triggers.ts:${at.rows})`, why: "" };
    // A cue plays the sound row it names only where the cue has no file of its own and the named row has one (src/talk/system.ts, the lines round `?.sound_id`).
    const blocked: string[] = [];
    for (const cue of cueOf.get(id) ?? []) {
      const viaLive = (holds.get(cue) ?? []).filter((m) => rowMoments.has(m.replace(">then", "")));
      if (!viaLive.length) continue;
      if (manifest.items?.[cue]) { blocked.push(`${cue} has its own file and plays that`); continue; }
      if (!manifest.items?.[id]) { blocked.push(`${cue} names it but it has no item in the manifest`); continue; }
      return { ok: true, how: `cue ${cue} of script/lines.json names it by sound_id and has no file of its own, so the talk plays this row in its place (src/talk/system.ts:${at.soundId}); moment ${viaLive[0]} holds the cue and a row of ROWS sets it off (src/talk/triggers.ts:${at.rows})`, why: "" };
    }
    if (laughOf.has(id) && at.laughSay && manifest.items?.[id]) {
      const [man, n] = laughOf.get(id)!.split("@");
      return { ok: true, how: `REACTIVE_LAUGH_ROWS names it for ${man} (src/scenes/sal/puppet/system.ts:${n}), it has a file, and a reactive laugh says a row of that list by sayLine (src/scenes/sal/puppet/system.ts:${at.laughSay})`, why: "" };
    }
    if (laughOf.has(id)) blocked.push("REACTIVE_LAUGH_ROWS names it but it has no item in the manifest, so the cue that stands for it is said, not this row");
    if (blocked.length) return { ok: false, how: "", why: blocked.join("; ") };
    if (own.length) return { ok: false, how: "", why: `moment ${own[0]} holds it but no row of ROWS sets that moment off (src/talk/list.ts prints it NOTHING YET)` };
    if (cueOf.has(id)) return { ok: false, how: "", why: `cue ${cueOf.get(id)![0]} names it but no moment with a row of ROWS holds that cue` };
    return { ok: false, how: "", why: "no moment of script/moments.json, no cue's sound_id and no row of REACTIVE_LAUGH_ROWS names it" };
  };
  const out: string[] = ["id\tkind\tunit\tstate\tanswer\treading"];
  const count: Record<string, Record<string, number>> = {};
  const tally = (k: string, a: string) => ((count[k] ??= {})[a] = (count[k][a] ?? 0) + 1);
  const pass: Record<string, string> = {}, fail: Record<string, string> = {};
  for (const r of rows) {
    const id: string = r.id;
    if (id.startsWith("sound.voice.")) {
      const line = id.slice("sound.voice.".length);
      const item = manifest.items?.[line];
      const inLines = (LINE as Map<string, any>).has(line);
      const got = reach(line);
      let ok = false, text = "";
      if (!item) text = `public/audio/manifest.json has no item ${line}`;
      else if (!at.manifestUrl || !at.manifestFetch || !at.momentsImport || !at.rows) text = "a line of code the proof stands on was not found";
      else if (!inLines) text = `script/lines.json has no row ${line}`;
      else if (!got.ok) text = `in the manifest the page loads (src/sound/loader.ts:${at.manifestUrl}), but ${got.why}`;
      else { ok = true; text = `item ${line} of public/audio/manifest.json, which the page fetches (src/sound/loader.ts:${at.manifestUrl}, src/sound/index.ts:${at.manifestFetch}); ${got.how}`; }
      (ok ? pass : fail)[id] = text; tally("voice", ok ? "reached" : "not reached");
      out.push([id, "voice", r.unit, r.state, ok ? "reached" : "not reached", text].join("\t"));
    } else if (/^(sal|vince|donnie)\.performance\./.test(id)) {
      const [man] = id.split(".");
      const line = id.slice(id.indexOf(".performance.") + ".performance.".length);
      const row = index.rows?.[line];
      const file = `public/faces/${line}.json`;
      const got = reach(line);
      let ok = false, text = "";
      if (!row) text = `public/faces/index.json has no row ${line}`;
      else if (String(row.man).toLowerCase() !== man) text = `public/faces/index.json gives ${line} to ${row.man}, the part to ${man}`;
      else if (!existsSync(join(ROOT, file))) text = `${file} is not in the tree`;
      else if (!at.faceFetch || !at.faceIndex || !at.faceAll || !at.faceBegin) text = "a line of code the proof stands on was not found";
      else if (!got.ok) text = `the loader asks for ${file} (src/faces/store.ts:${at.faceFetch}) for it is a row of public/faces/index.json, but its line is not said: ${got.why}`;
      else { ok = true; text = `row ${line} of public/faces/index.json (read at src/faces/store.ts:${at.faceIndex}); every row of it is asked for (src/faces/store.ts:${at.faceAll}) by src/faces/store.ts:${at.faceFetch}, which fetches faces/${line}.json; begun by the page at src/main.ts:${at.faceBegin}; its line: ${got.how}`; }
      (ok ? pass : fail)[id] = text; tally("faces." + man, ok ? "reached" : "not reached");
      out.push([id, "face", r.unit, r.state, ok ? "reached" : "not reached", text].join("\t"));
    }
  }
  writeFileSync(join(OUT, "reach.tsv"), out.join("\n") + "\n");
  writeFileSync(join(OUT, "reach.json"), JSON.stringify({ at, rows: ROWS.length, moments: MOMENTS.length, momentsWithARow: [...rowMoments].length, laughRows: Object.fromEntries(laughOf), count, pass, fail }, null, 1) + "\n");
  console.log(JSON.stringify({ laugh: laughOf.size, at, rows: ROWS.length, moments: MOMENTS.length, momentsSetOff: (MOMENTS as any[]).filter((m) => rowMoments.has(m.id)).length, count }));
};
main();
