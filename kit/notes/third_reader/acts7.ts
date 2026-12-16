// THE SEVEN FILE-BACKED FACE ACTS OF F1, PROVED BY ID (the lead's B9118 and B9123, Dec 16, 2026).
// F1.10, F1.11, F1.12, F1.17, F1.21, F1.41 and F1.42 have no voice. Does the game play their face files?
// Reads only: no register, no game file and no test is changed, nothing is called MET, no headset is read.
// Run from the repo root:   node_modules/.bin/tsx kit/notes/third_reader/acts7.ts [out folder]
// (In a tree with no .git of its own: GIT_DIR=<clone>/.git ACTS7_COMMIT=<commit>.) Exit 1 if a proof fails.
//   1. SHIPPED DATA: the file on the disk is the blob the commit tracks (git's own hash, made here), it parses,
//      says `silent`, is its man's by script/lines.json and public/faces/index.json, and has no voice item.
//   2. LOADER -> giveActFile, LOOSE AND PACKED: the page's own calls (deferFaces, loadFaceIndex,
//      loadPerformances, beginDeferredFaces) against a `fetch` that serves (loose) public/ with no packs, and
//      (packed, packed-compact) only the packs the real packer makes of public/faces (tools/pack-assets.mjs),
//      every single face file refused. Held after it: the seven, and none of the other fifteen.
//   3. giveActFile -> faceAt, AGAINST MUTED: on night.first seeds 2 and 1987 (and, for F1.42, a die and a
//      lighter thrown at Donnie by the scripted hands on night.later), on every tick an act is on, the face a
//      drawer asks for with the files the loader gave, against the same face with no act file held.
//   4. THE PAGE PATH: the lines of code from src/main.ts to the men's faceAt; a line not found fails.
// Asserted by ticks and counts. Seconds are not read. A browser page is not opened: that part is UNKNOWN here.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(process.env.REPO ?? ".");
const OUT = resolve(process.argv[2] ?? join(ROOT, "out/third_reader/acts7"));
const COMMIT = process.env.ACTS7_COMMIT ?? "HEAD";
const SEVEN = ["F1.10", "F1.11", "F1.12", "F1.17", "F1.21", "F1.41", "F1.42"];
const OTHERS = ["F1.07", "F1.09", "F1.13", "F1.14", "F1.15", "F1.28", "F1.30", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.43", "F1.44", "F1.46"];
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const read = (p: string) => readFileSync(join(ROOT, p));
const text = (p: string) => read(p).toString("utf8");
const lineOf = (file: string, needle: string | RegExp, nth = 1): number => {
  const rows = text(file).split("\n");
  let seen = 0;
  for (let i = 0; i < rows.length; i++) if (typeof needle === "string" ? rows[i]!.includes(needle) : needle.test(rows[i]!)) if (++seen === nth) return i + 1;
  return 0;
};
const fails: string[] = [];
const need = (ok: boolean, why: string): boolean => { if (!ok) fails.push(why); return ok; };

const main = async () => {
  const at = (p: string) => import(join(ROOT, p));
  const { config } = await at("src/core/config.ts");
  const acts = await at("src/faces/acts.ts");
  const { faceAt } = await at("src/faces/face.ts");
  const { isEyeLook, isMouthShape } = await at("src/faces/names.ts");
  const { readPerformance } = await at("src/faces/performance.ts");
  const store = await at("src/faces/store.ts");
  const packs = await at("src/core/packs.ts");
  const { faceRowWorld } = await at("src/scenes/men/facerow.ts");
  const { startNight } = await at("src/capture/worldtake.ts");
  const { readTheList } = await at("src/sound/testing/listread.ts");
  const { scriptedHands } = await at("src/hands/sources/scripted.ts");
  const { tablePort } = await at("src/hands/table-port.ts");
  const { packDistAssets } = await at("tools/pack-assets.mjs");
  mkdirSync(OUT, { recursive: true });

  // ---- 1. shipped data
  const lines: any[] = JSON.parse(text("script/lines.json"));
  const index = JSON.parse(text("public/faces/index.json"));
  const manifest = JSON.parse(text("public/audio/manifest.json"));
  const tracked = (p: string): string => {
    try { return execFileSync("git", ["ls-tree", COMMIT, "--", p], { cwd: ROOT, encoding: "utf8" }).split(/\s+/)[2] ?? ""; } catch { return ""; }
  };
  const commit = (() => { try { return execFileSync("git", ["rev-parse", COMMIT], { cwd: ROOT, encoding: "utf8" }).trim(); } catch { return ""; } })();
  need(commit.length === 40, "git gives no commit: the blob proof cannot be made");
  const digest = (file: any, man: Man): string => {
    const h = createHash("sha256");
    for (let f = 0; f < file.frames; f++) { const v = acts.aboveTheMouth(file, f, man, config); for (const n of Object.keys(v).sort()) h.update(`${f} ${n} ${v[n]}\n`); }
    return h.digest("hex").slice(0, 16);
  };
  const data: Record<string, any> = {};
  for (const id of [...SEVEN, ...OTHERS]) {
    const p = `public/faces/${id}.json`;
    const bytes = read(p);
    const blob = createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
    const raw = JSON.parse(bytes.toString("utf8"));
    const file = readPerformance(raw, () => {});
    const row = lines.find((r) => r.id === id);
    const man = row?.speaker as Man;
    const move = { above: [] as string[], mouth: [] as string[], look: [] as string[] };
    let peak = 0;
    if (file) {
      const names = new Set<string>();
      const lo: Record<string, number> = {}, hi: Record<string, number> = {};
      for (let f = 0; f < file.frames; f++) { const v = (await at("src/faces/performance.ts")).valuesAt(file, f); for (const n in v) { names.add(n); lo[n] = Math.min(lo[n] ?? Infinity, v[n]); hi[n] = Math.max(hi[n] ?? -Infinity, v[n]); } }
      for (const n of [...names].sort()) if (hi[n]! - lo[n]! > 1e-9) {
        const k = isMouthShape(n, man, config) ? "mouth" : isEyeLook(n) ? "look" : "above";
        move[k].push(`${n} ${lo[n]!.toFixed(3)}..${hi[n]!.toFixed(3)}`);
        if (k === "above") peak = Math.max(peak, hi[n]!);
      }
    }
    const d = (data[id] = { id, man, text: row?.text, file: p, bytes: bytes.length, blob, trackedBlob: tracked(p), sha256: createHash("sha256").update(bytes).digest("hex"), parses: !!file, silent: raw.silent, seconds: raw.seconds, frames: raw.frames, made: raw.made, indexRow: index.rows[id] ?? null, voiceItem: id in (manifest.items ?? {}), movingAbove: move.above, movingMouth: move.mouth, movingLook: move.look, peakAbove: peak, aboveDigest: file ? digest(file, man) : "" });
    need(d.blob === d.trackedBlob, `${id}: the file on the disk (${blob}) is not the blob the commit tracks (${d.trackedBlob || "none"})`);
    need(d.parses && raw.silent === true && raw.man === man, `${id}: does not parse, is not silent or is not ${man}'s`);
    need(!!d.indexRow && d.indexRow.man === man && d.indexRow.silent === true && d.indexRow.bytes === bytes.length, `${id}: public/faces/index.json does not agree with the file`);
    need(!d.voiceItem, `${id}: public/audio/manifest.json has an item of it`);
    if (SEVEN.includes(id)) need(move.above.length > 0, `${id}: nothing above the mouth moves in the file`);
    else need(move.above.length === 0, `${id}: the file moves above the mouth (${move.above.join(", ")}) and no act plays it`);
  }

  // ---- 2. loader -> giveActFile, loose and packed
  const BASE = "http://acts7.invalid/";
  const dist = (name: string, compact: boolean): { dir: string; made: any; manifest: any; meta: boolean } => {
    const dir = join(OUT, name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(join(dir, "faces"), { recursive: true });
    for (const f of readdirSync(join(ROOT, "public/faces"))) if (f.endsWith(".json")) {
      const from = join(ROOT, "public/faces", f), to = join(dir, "faces", f);
      try { linkSync(from, to); } catch { copyFileSync(from, to); }
    }
    // The page's own index.html: the packer writes the mark into it that tells the page its packs are there.
    if (existsSync(join(ROOT, "index.html"))) copyFileSync(join(ROOT, "index.html"), join(dir, "index.html"));
    const made = packDistAssets({ distDir: dir, commitSha: commit, compact, holdForWorker: false });
    const meta = existsSync(join(dir, "index.html")) && readFileSync(join(dir, "index.html"), "utf8").includes('name="vr-poker-packs"');
    return { dir, made, meta, manifest: JSON.parse(readFileSync(join(dir, "packs/manifest.json"), "utf8")) };
  };
  const load: Record<string, any> = {};
  const heldBy: Record<string, Record<string, any>> = {};
  let linesOfLast: { get(id: string | null | undefined): any } | null = null;
  const modes: { name: string; packed: null | { dir: string; made: any; manifest: any; meta: boolean } }[] = [
    { name: "loose", packed: null },
    { name: "packed", packed: dist("dist-packed", false) },
    { name: "packed-compact", packed: dist("dist-compact", true) },
  ];
  const realFetch = globalThis.fetch;
  for (const mode of modes) {
    const asked: string[] = [];
    const refused: string[] = [];
    globalThis.fetch = (async (input: any) => {
      const url = String(typeof input === "string" ? input : (input?.url ?? input));
      const path = url.startsWith(BASE) ? url.slice(BASE.length).replace(/[?#].*$/, "") : "";
      asked.push(path || url);
      let file: string | null = null;
      if (path.startsWith("packs/")) file = mode.packed ? join(mode.packed.dir, path) : null;
      else if (path.startsWith("faces/")) file = mode.packed ? null : join(ROOT, "public", path);
      else if (path.startsWith("audio/")) file = join(ROOT, "public", path);
      if (!file || !existsSync(file)) { refused.push(path || url); return new Response("not found", { status: 404, headers: { "content-type": "text/plain" } }); }
      const body = readFileSync(file);
      return new Response(body, { status: 200, headers: { "content-type": path.endsWith(".json") ? "application/json" : "application/octet-stream", "content-length": String(body.length) } });
    }) as typeof fetch;
    // src/core/packs.ts asks the document for the packer's mark: the packed page has it, the loose page has none.
    if (mode.packed) (globalThis as any).document = { querySelector: (sel: string) => (mode.packed!.meta && sel.includes("vr-poker-packs") ? {} : null) };
    else delete (globalThis as any).document;
    if (mode.packed) need(mode.packed.meta, `${mode.name}: the packer wrote no mark into index.html`);
    packs.resetPackCaches();
    store.clearManifestCache();
    acts.forgetActFiles();
    const before = SEVEN.filter((id) => acts.actFileOf(id) !== null);
    // The page's own order: src/main.ts defers, each man's load asks for his rows, src/main.ts begins.
    store.deferFaces(true);
    const got: Record<string, any> = {};
    for (const man of MEN) {
      const idx = await store.loadFaceIndex(`${BASE}faces`);
      const ids = idx ? Object.keys(idx.rows).filter((id: string) => idx.rows[id].man === man) : [];
      got[man] = await store.loadPerformances({ url: `${BASE}faces`, ids });
    }
    await store.beginDeferredFaces();
    const held: Record<string, any> = {};
    const first = mode.packed ? JSON.parse(readFileSync(join(mode.packed.dir, mode.packed.manifest.faces), "utf8")) : null;
    const later = mode.packed ? JSON.parse(readFileSync(join(mode.packed.dir, mode.packed.manifest.facesLater), "utf8")) : null;
    const per: Record<string, any> = {};
    for (const id of SEVEN) {
      const f = acts.actFileOf(id);
      held[id] = f;
      const man = data[id].man as Man;
      const where = mode.packed ? (id in first.rows ? mode.packed.manifest.faces : id in later.rows ? mode.packed.manifest.facesLater : "in no pack") : `faces/${id}.json`;
      per[id] = { held: !!f, sameObjectAsTheDrawers: !!f && got[man].get(id) === f, where, askedForItsFile: asked.includes(`faces/${id}.json`), aboveDigest: f ? digest(f, man) : "" };
      need(!!f, `${mode.name} ${id}: the loader gave no act file`);
      need(!!f && got[man].get(id) === f, `${mode.name} ${id}: the act's file is not the one the man's own list holds`);
      need(per[id].aboveDigest === data[id].aboveDigest, `${mode.name} ${id}: what it plays above the mouth is not what the tracked file holds`);
      if (mode.packed) need(where !== "in no pack" && !per[id].askedForItsFile, `${mode.name} ${id}: not read from a pack`);
      else need(per[id].askedForItsFile, `${mode.name} ${id}: its single file was not asked for`);
    }
    const strays = OTHERS.filter((id) => acts.actFileOf(id) !== null);
    need(before.length === 0, `${mode.name}: an act file was held before the loader ran`);
    need(strays.length === 0, `${mode.name}: an act file is held of ${strays.join(" ")}`);
    const manifestOf = mode.packed?.manifest ?? null;
    load[mode.name] = { requests: asked.length, faceFilesAsked: asked.filter((a) => a.startsWith("faces/") && a !== "faces/index.json").length, packsAsked: [...new Set(asked.filter((a) => a.startsWith("packs/")))], refused: [...new Set(refused)].slice(0, 6), refusedCount: refused.length, needsPacks: await packs.needsPacks(BASE), compact: manifestOf?.compact ?? null, packedFaceCount: mode.packed?.made.packedFaceCount ?? null, heldOfTheOtherFifteen: strays, per };
    heldBy[mode.name] = held;
    linesOfLast = { get: (id) => { for (const man of MEN) { const p = got[man].get(id); if (p) return p; } return null; } };
  }
  globalThis.fetch = realFetch;
  delete (globalThis as any).document;
  for (const m of modes) if (m.packed) rmSync(m.packed.dir, { recursive: true, force: true });
  const files = heldBy["packed-compact"]!; // the objects the loader gave last; their values are the loose ones' (the digests above)
  const give = () => { for (const id of SEVEN) acts.giveActFile(files[id]); };

  // ---- 3. giveActFile -> faceAt, against muted
  await readTheList();
  type Stat = { begun: number[]; ticks: number; ticksAdded: number; ticksAddedStepped: number; mouthTicksStepped: number; soloTicks: number; peak: number; peakShape: string; peakTick: number; shapes: Record<string, number>; mouthTicks: number; lookTicks: number; namedTicks: number; rowIn: number };
  const blank = (): Stat => ({ begun: [], ticks: 0, ticksAdded: 0, ticksAddedStepped: 0, mouthTicksStepped: 0, soloTicks: 0, peak: 0, peakShape: "", peakTick: -1, shapes: {}, mouthTicks: 0, lookTicks: 0, namedTicks: 0, rowIn: 0 });
  const face = (world: any, man: Man, tick: number, stepped = false) => {
    const w = faceRowWorld(world, man);
    return faceAt({ man, world: w, tick, config, performance: linesOfLast!.get(w.men[man].lineId), lastPerformance: linesOfLast!.get(w.men[man].lastLineId), stepped });
  };
  const measure = (world: any, tick: number, into: Record<string, Stat>): void => {
    for (const man of MEN) {
      const on: { id: string; since: number }[] = acts.faceActsAt(world, man, tick, config);
      if (on.length === 0) continue;
      const withFiles = face(world, man, tick);
      const withFilesStepped = face(world, man, tick, true);
      acts.forgetActFiles();
      const muted = face(world, man, tick);
      const mutedStepped = face(world, man, tick, true);
      give();
      // The same pair as a stepped drawer asks for it (the men's built heads draw on steps).
      let steppedAbove = 0, steppedMouth = 0;
      for (const n of new Set([...Object.keys(withFilesStepped.shapes), ...Object.keys(mutedStepped.shapes)])) {
        if (Math.abs((withFilesStepped.shapes[n] ?? 0) - (mutedStepped.shapes[n] ?? 0)) <= 1e-9) continue;
        if (isMouthShape(n, man, config)) steppedMouth++;
        else if (!isEyeLook(n)) steppedAbove++;
      }
      let top = 0, topName = "", mouth = 0, look = 0;
      const added: string[] = [];
      for (const n of new Set([...Object.keys(withFiles.shapes), ...Object.keys(muted.shapes)])) {
        const d = (withFiles.shapes[n] ?? 0) - (muted.shapes[n] ?? 0);
        if (Math.abs(d) <= 1e-9) continue;
        if (isMouthShape(n, man, config)) mouth++;
        else if (isEyeLook(n)) look++;
        else { added.push(n); if (Math.abs(d) > top) (top = Math.abs(d)), (topName = n); }
      }
      for (const a of on) {
        const st = (into[a.id] ??= blank());
        if (!st.begun.includes(a.since)) st.begun.push(a.since);
        st.ticks++;
        if (on.length === 1) st.soloTicks++;
        if (added.length) st.ticksAdded++;
        if (steppedAbove) st.ticksAddedStepped++;
        if (steppedMouth) st.mouthTicksStepped++;
        if (mouth) st.mouthTicks++;
        if (look) st.lookTicks++;
        if (withFiles.act?.id === a.id) st.namedTicks++;
        if (acts.firstRowSince(world, man, a.since, tick) !== null) st.rowIn++;
        for (const n of added) st.shapes[n] = Math.max(st.shapes[n] ?? 0, Math.abs((withFiles.shapes[n] ?? 0) - (muted.shapes[n] ?? 0)));
        if (top > st.peak) (st.peak = top), (st.peakShape = topName), (st.peakTick = tick);
      }
    }
  };
  const runs: Record<string, { ticks: number; acts: Record<string, Stat>; hits?: number }> = {};
  give();
  for (const seed of [2, 1987]) {
    const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = n.engine.world;
    const into: Record<string, Stat> = {};
    for (let i = 0; i < 400000 && !world.game.over; i++) { n.engine.step(1); measure(world, world.tick, into); }
    runs[`night.first seed ${seed}`] = { ticks: world.tick, acts: into };
    need(world.tick > 10000, `night.first seed ${seed} ended after ${world.tick} ticks`);
  }
  {
    // F1.42: real things of the room, taken and thrown at him by the scripted hands (the way of tests/shop.by-hands.test.ts).
    const n = startNight({ preset: "night.later", seed: 1987 });
    const world = n.engine.world;
    const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
    n.setSource(hands);
    n.engine.step(30);
    const eyes = tablePort.layout(world).menEyes.Donnie;
    hands.add([{ do: "take", hand: "left", thing: "dice.0" }, { do: "take", hand: "right", thing: "lighter" }]);
    n.engine.step(200);
    hands.add([{ do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "toss", hand: "right", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }, { do: "rest", hand: "right" }]);
    const into: Record<string, Stat> = {};
    let hits = 0;
    for (let i = 0; i < 300; i++) {
      n.engine.step(1);
      for (const h of world.things.happened) if (h.what === "hit" && h.on === "Donnie") hits++;
      measure(world, world.tick, into);
    }
    runs["night.later seed 1987, a die and a lighter thrown at Donnie"] = { ticks: world.tick, acts: into, hits };
    need(hits > 0, "the things thrown at Donnie did not hit him");
  }
  const sum: Record<string, any> = {};
  for (const id of SEVEN) {
    const all = Object.entries(runs).map(([name, r]) => ({ name, st: r.acts[id] ?? blank() }));
    const begun = all.reduce((s, x) => s + x.st.begun.length, 0);
    const added = all.reduce((s, x) => s + x.st.ticksAdded, 0);
    const mouth = all.reduce((s, x) => s + x.st.mouthTicks, 0);
    const addedStepped = all.reduce((s, x) => s + x.st.ticksAddedStepped, 0);
    const mouthStepped = all.reduce((s, x) => s + x.st.mouthTicksStepped, 0);
    const best = all.reduce((b, x) => (x.st.peak > b.st.peak ? x : b));
    sum[id] = { begun, ticks: all.reduce((s, x) => s + x.st.ticks, 0), ticksAdded: added, ticksAddedStepped: addedStepped, mouthTicksStepped: mouthStepped, mouthTicks: mouth, lookTicks: all.reduce((s, x) => s + x.st.lookTicks, 0), peak: best.st.peak, peakShape: best.st.peakShape, peakAt: `${best.name} tick ${best.st.peakTick}`, peakOfFile: data[id].peakAbove, byRun: Object.fromEntries(all.map((x) => [x.name, { begun: x.st.begun.length, firstTicks: x.st.begun.slice(0, 6), ticks: x.st.ticks, ticksAdded: x.st.ticksAdded, soloTicks: x.st.soloTicks, namedTicks: x.st.namedTicks, rowIn: x.st.rowIn, peak: x.st.peak, peakShape: x.st.peakShape, shapes: x.st.shapes }])) };
    need(begun > 0, `${id}: begun on no run`);
    need(added > 0, `${id}: on no tick does the face with the file differ above the mouth from the face with none`);
    need(mouth === 0, `${id}: the mouth differs from the face with no act file on ${mouth} ticks`);
    need(addedStepped > 0, `${id}: stepped, on no tick does the face with the file differ above the mouth from the face with none`);
    need(mouthStepped === 0, `${id}: stepped, the mouth differs from the face with no act file on ${mouthStepped} ticks`);
    need(best.st.peak <= data[id].peakAbove + 1e-6, `${id}: adds ${best.st.peak}, over its file's most ${data[id].peakAbove}`);
  }

  // ---- 4. the page path, by line
  const path: Record<string, number> = {
    "src/main.ts deferFaces(true)": lineOf("src/main.ts", "deferFaces(true)"),
    "src/main.ts beginDeferredFaces()": lineOf("src/main.ts", "void beginDeferredFaces()"),
    "src/scenes/sal/built/load.ts loadPerformances": lineOf("src/scenes/sal/built/load.ts", "loadPerformances({ url: o.facesUrl, ids })"),
    "src/scenes/vince/built/load.ts loadPerformances": lineOf("src/scenes/vince/built/load.ts", "loadPerformances({ url: o.facesUrl, ids })"),
    "src/scenes/donnie/built/load.ts loadPerformances": lineOf("src/scenes/donnie/built/load.ts", "loadPerformances({ url: o.facesUrl, ids })"),
    "src/faces/store.ts every row of the index": lineOf("src/faces/store.ts", "Object.keys(index.rows).map((id) => ({ id, order: loadRank(id"),
    "src/faces/store.ts loadPerformance(url, id)": lineOf("src/faces/store.ts", "const perf = await loadPerformance(url, id)"),
    "src/faces/store.ts packed: first pack": lineOf("src/faces/store.ts", "raw = pack.rows[id] ?? null"),
    "src/faces/store.ts packed: later pack": lineOf("src/faces/store.ts", "raw = laterPack?.rows[id] ?? null"),
    "src/faces/store.ts loose: fetch": lineOf("src/faces/store.ts", "fetch(join(url, `${id}.json`))"),
    "src/faces/store.ts giveActFile(perf)": lineOf("src/faces/store.ts", "giveActFile(perf)"),
    "src/faces/acts.ts giveActFile keeps": lineOf("src/faces/acts.ts", "files.set(file.id, file)"),
    "src/faces/acts.ts actFileOf(act.id)": lineOf("src/faces/acts.ts", "const file = actFileOf(act.id)"),
    "src/faces/face.ts faceActAdds": lineOf("src/faces/face.ts", "const act = faceActAdds(world, man, tick, c)"),
    "src/scenes/sal/built/man.ts faceAt": lineOf("src/scenes/sal/built/man.ts", "faceAt({"),
    "src/scenes/vince/built/man.ts faceAt": lineOf("src/scenes/vince/built/man.ts", "faceAt({"),
    "src/scenes/donnie/built/man.ts faceAt": lineOf("src/scenes/donnie/built/man.ts", "faceAt({"),
    "tools/pack-assets.mjs every face file": lineOf("tools/pack-assets.mjs", "for (const file of walkFiles(facesDir"),
    "tools/pack-assets.mjs the mark in index.html": lineOf("tools/pack-assets.mjs", '<meta name="vr-poker-packs"'),
    "src/core/packs.ts reads the mark": lineOf("src/core/packs.ts", "meta[name=\"vr-poker-packs\"]"),
  };
  for (const id of SEVEN) path[`src/faces/acts.ts FACE_ACTS ${id}`] = lineOf("src/faces/acts.ts", `{ id: "${id}", man: "${data[id].man}"`);
  for (const k in path) need(path[k]! > 0, `the line is not found: ${k}`);

  // ---- out
  const tsv = ["id\tman\tblob\tbytes\tmoving above the mouth\tloose\tpacked\tpacked-compact\tbegun\tticks on\tticks the face differs above the mouth\tthe same stepped\tmouth ticks\tpeak added\tpeak shape\tfile's most\tFACE_ACTS line"];
  for (const id of SEVEN) {
    const d = data[id], s = sum[id];
    tsv.push([id, d.man, d.blob, d.bytes, d.movingAbove.join("; "), load.loose.per[id].where, load.packed.per[id].where, load["packed-compact"].per[id].where, s.begun, s.ticks, s.ticksAdded, s.ticksAddedStepped, s.mouthTicks, s.peak.toFixed(4), s.peakShape, d.peakAbove.toFixed(4), path[`src/faces/acts.ts FACE_ACTS ${id}`]].join("\t"));
  }
  writeFileSync(join(OUT, "acts7.tsv"), tsv.join("\n") + "\n");
  writeFileSync(join(OUT, "acts7.json"), JSON.stringify({ commit, fails, data, load, runs: Object.fromEntries(Object.entries(runs).map(([k, r]) => [k, { ticks: r.ticks, hits: r.hits }])), sum, path }, null, 1) + "\n");
  console.log(tsv.join("\n"));
  for (const m of Object.keys(load)) console.log(`[acts7] ${m}: requests ${load[m].requests}, single face files asked ${load[m].faceFilesAsked}, packs asked ${load[m].packsAsked.length}, refused ${load[m].refusedCount}, needsPacks ${load[m].needsPacks}, held of the other fifteen ${load[m].heldOfTheOtherFifteen.length}`);
  for (const [k, r] of Object.entries(runs)) console.log(`[acts7] ${k}: ${r.ticks} ticks${r.hits === undefined ? "" : `, hits on Donnie ${r.hits}`}; begun ${JSON.stringify(Object.fromEntries(Object.entries(r.acts).map(([id, st]) => [id, st.begun.length])))}`);
  console.log(`[acts7] commit ${commit}; lines found ${Object.values(path).filter((n) => n > 0).length} of ${Object.keys(path).length}; fails ${fails.length}`);
  for (const f of fails) console.log(`[acts7] FAILS: ${f}`);
  process.exit(fails.length ? 1 : 0);
};
main();
