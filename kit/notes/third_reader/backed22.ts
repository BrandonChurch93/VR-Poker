// IS A ROW'S MOTION ITS FILE'S? EVERY ID ALONE, BY TURNING JUST THAT FILE OFF (the lead's B9137, Dec 16, 2026).
// The 22 rows of F1 with no recording. For each id, in the same world on the same tick, four reads:
//   ALL    every file the loader gave is held;
//   OFF    just this id's file is not held, every other is;
//   ZERO   this id's file is held with what it moves set to nothing (a copy in memory; no file is written);
//   NONE   no file is held.
// An id is FILE-BACKED only if all of these hold, by ticks:
//   held      the page's loader gave its file to the registry (src/faces/acts.ts giveActFile, actFileOf);
//   button    it is held when the button's share is in (facesButtonReady), with the later share HELD BACK by
//             this script and again with the later share REFUSED: a row with no voice can be cued on the first
//             deal, and nothing waits for the later share; packed, its row is in the button's pack;
//   on        on some tick its selector names it and ALL differs from OFF where the file moves;
//   off       with its file OFF its selector adds nothing for it on any tick: a motion that plays on with no
//             file is code, not the file, and does not count;
//   file      ZERO equals OFF on every tick: what is added is the file's own values, not a number in the code;
//   within    nothing its selector adds is over the most the file holds for that shape;
//   alone     turning it OFF changes nothing on a tick it is not on, and no other id's selector output;
//   mouth     for a face row, ALL and OFF have the same mouth on every tick.
// Selectors read, where the tree has them (the lead's B9141): faceActsAt and faceActAdds (src/faces/acts.ts),
// witnessAt (src/faces/witness.ts), bodyActAt (src/faces/body-act.ts). Each is read for what it returns. The
// drawn face (faceAt, as the men's own call) is read too: where it differs above the mouth, and whether its
// `act` names the id, another id (one before it in the order on the same tick), none, or the id with its file off.
// Worlds (WORLDS below): plain nights; nights on which the made-up player is stopped and the table waits; and
// night.later seed 1987 with a die and a lighter thrown at Donnie by scripted hands. Only a cue the game gives in
// one of these makes a row eligible (the lead's B9155). Apart from them, and never eligible: for
// a direction of the witness no night began, its marker set BY HAND on a stopped night (printed as such: the cue
// itself is then not proved here). Reads only; nothing is called MET; a browser, pixels and a headset are UNKNOWN.
// Run from the repo root:   [BACKED_IDS=F1.10,F1.11] node_modules/.bin/tsx kit/notes/third_reader/backed22.ts [out folder]
// Exit 1 if an id asked for is not file-backed. In a tree with no .git of its own: GIT_DIR=<clone>/.git
// BACKED_COMMIT=<commit>. The mirror in the suite is tests/faces.backed22.test.ts; the history entries are
// written from this script's record by kit/notes/third_reader/history22.mjs (never into the register).
import { copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const ROOT = resolve(process.env.REPO ?? ".");
const IS_CLI = /backed22\.ts$/.test(process.argv[1] ?? "");
const OUT = resolve(process.env.BACKED_OUT ?? (IS_CLI && process.argv[2] ? process.argv[2] : join(ROOT, "out/third_reader/backed22")));
const ALL22 = ["F1.07", "F1.09", "F1.10", "F1.11", "F1.12", "F1.13", "F1.14", "F1.15", "F1.17", "F1.21", "F1.28", "F1.30", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.41", "F1.42", "F1.43", "F1.44", "F1.46"];
const ASKED = (process.env.BACKED_IDS ?? ALL22.join(",")).split(",").map((s) => s.trim()).filter(Boolean);
// The played worlds. Each is the page's own capture night (startNight({ preset, seed, mode: "capture" })) with the
// made-up player playing; `switches` are [tick, on] pairs that stop and start him as the page's api.setAutoplay
// does, so that the table waits on the player (talk_builder's recipes, Dec 16, 2026: the lulls of F1.39, F1.40
// and F1.46). Nothing else is set in the world. BACKED_WORLDS takes the same list as JSON.
type WorldSpec = { preset: string; seed: number; switches?: [number, boolean][]; last?: number };
const WORLDS: WorldSpec[] = process.env.BACKED_WORLDS ? JSON.parse(process.env.BACKED_WORLDS) : [
  { preset: "night.first", seed: 2 },
  { preset: "night.first", seed: 1987 },
  { preset: "night.first", seed: 3, last: 33100 },
  { preset: "night.first", seed: 2, switches: [[0, false]], last: 5800 },
  { preset: "night.first", seed: 2, switches: [[3569, false], [7852, true], [12915, false], [15113, true]], last: 15200 },
  { preset: "night.first", seed: 1987, switches: [[68583, false], [70690, true]], last: 70700 },
  { preset: "night.first", seed: 1, last: 23900 },
  { preset: "night.first", seed: 8, last: 91900 },
];
const WITNESS_IDS = ["F1.07", "F1.09", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.43", "F1.46"];
const BODY_MODULES = ["src/faces/body-act.ts", "src/faces/acts.ts", "src/faces/witness.ts"];
const FACE_IDS = ["F1.10", "F1.11", "F1.12", "F1.17", "F1.21", "F1.41", "F1.42"];
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
type Kind = "face" | "witness" | "body";
type Out = { id: string; values: Record<string, number> } | null;
const text = (p: string) => readFileSync(join(ROOT, p), "utf8");
const commitOf = (): string | null => { try { return execFileSync("git", ["rev-parse", process.env.BACKED_COMMIT ?? "HEAD"], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } };
const moved = (v: Record<string, number> | undefined | null): boolean => !!v && Object.values(v).some((x) => typeof x === "number" && Math.abs(x) > 1e-9);
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

const main = async () => {
  const at = (p: string) => import(join(ROOT, p));
  const { config } = await at("src/core/config.ts");
  const acts = await at("src/faces/acts.ts");
  const witness = await at("src/faces/witness.ts");
  const { faceAt } = await at("src/faces/face.ts");
  const { isEyeLook, isMouthShape } = await at("src/faces/names.ts");
  const { valuesAt } = await at("src/faces/performance.ts");
  const store = await at("src/faces/store.ts");
  const packs = await at("src/core/packs.ts");
  const { faceRowWorld } = await at("src/scenes/men/facerow.ts");
  const { startNight } = await at("src/capture/worldtake.ts");
  const { readTheList } = await at("src/sound/testing/listread.ts");
  const { scriptedHands } = await at("src/hands/sources/scripted.ts");
  const { loadRank } = await at("src/sound/loader.ts");
  const { tablePort } = await at("src/hands/table-port.ts");
  const { packDistAssets } = await at("tools/pack-assets.mjs");
  let bodyActAt: ((world: any, man: Man, tick: number, c: any) => Out | Out[]) | null = null;
  let bodyFrom = "";
  for (const p of BODY_MODULES) if (!bodyActAt && existsSync(join(ROOT, p))) { const m = await at(p); if (typeof m.bodyActAt === "function") (bodyActAt = m.bodyActAt), (bodyFrom = p); }
  mkdirSync(OUT, { recursive: true });
  const lines: any[] = JSON.parse(text("script/lines.json"));
  const manOf = (id: string): Man => lines.find((r) => r.id === id)?.speaker;
  const kindOf = (id: string): Kind => (FACE_IDS.includes(id) ? "face" : WITNESS_IDS.includes(id) ? "witness" : "body");
  // The table of every act, where the tree has one: it must name the 22, each with the man the script gives it.
  const table: { id: string; man: string }[] | null = Array.isArray(acts.ALL_ACTS) ? acts.ALL_ACTS : null;
  const tableWrong = table ? ALL22.filter((id) => table.find((r) => r.id === id)?.man !== manOf(id)).concat(table.filter((r) => !ALL22.includes(r.id)).map((r) => r.id)) : [];

  // ---- the page's loader, by the route the page takes (BACKED_ROUTE: packed-compact, packed or loose)
  // Packed: the real packer (tools/pack-assets.mjs packDistAssets) on a scratch dist of hard links to public/faces
  // with the repo's index.html; the page's own calls in the page's own order (src/main.ts: deferFaces, each man's
  // loadPerformances, beginDeferredFaces) on a fetch that answers from that dist only. Three reads of the registry:
  //   button   the button's share is in (facesButtonReady) and the later share is HELD BACK by this script;
  //   refused  the later share is refused once (404): what is held then, and whether the next ask for a night
  //            line (isFaceLineReady, src/core/systems.ts) brings it;
  //   whole    everything is in.
  const BASE = "http://backed22.invalid/";
  const ROUTE = process.env.BACKED_ROUTE ?? "packed-compact";
  const packed = ROUTE !== "loose";
  const dist = join(OUT, "dist");
  let packManifest: any = null, mark = false;
  if (packed) {
    rmSync(dist, { recursive: true, force: true });
    mkdirSync(join(dist, "faces"), { recursive: true });
    for (const f of readdirSync(join(ROOT, "public/faces"))) if (f.endsWith(".json")) { try { linkSync(join(ROOT, "public/faces", f), join(dist, "faces", f)); } catch { copyFileSync(join(ROOT, "public/faces", f), join(dist, "faces", f)); } }
    copyFileSync(join(ROOT, "index.html"), join(dist, "index.html"));
    packDistAssets({ distDir: dist, commitSha: process.env.BACKED_COMMIT ?? "backed22", compact: ROUTE === "packed-compact", holdForWorker: false });
    mark = readFileSync(join(dist, "index.html"), "utf8").includes('name="vr-poker-packs"');
    packManifest = JSON.parse(readFileSync(join(dist, "packs/manifest.json"), "utf8"));
  }
  const laterPath: string | null = packed ? packManifest.facesLater : null;
  // Loose, there is no later pack: the later share is every single file src/faces/store.ts does not rank with
  // the button (its own rule at this commit, read again here: a silent row, or loadRank's stage "button").
  const looseRows: Record<string, { silent?: boolean }> = JSON.parse(text("public/faces/index.json")).rows;
  const looseLater = (path: string): boolean => {
    const id = /^faces\/(.+)\.json$/.exec(path)?.[1];
    return !!id && id !== "index" && looseRows[id]?.silent !== true && loadRank(id, "line").stage !== "button";
  };
  const isLater = (path: string) => (packed ? path === laterPath : looseLater(path));
  const asked: string[] = [];
  let gate: Promise<void> | null = null, refuseLater = 0, laterWaiting = 0, laterRefused = 0;
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: any) => {
    const url = String(typeof input === "string" ? input : (input?.url ?? input));
    const path = url.startsWith(BASE) ? url.slice(BASE.length).replace(/[?#].*$/, "") : "";
    asked.push(path || url);
    if (isLater(path)) {
      if (gate) { laterWaiting++; await gate; }
      if (refuseLater > 0) { refuseLater--; laterRefused++; return new Response("not found", { status: 404, headers: { "content-type": "text/plain" } }); }
    }
    let file: string | null = null;
    if (path.startsWith("packs/")) file = packed ? join(dist, path) : null;
    else if (path.startsWith("faces/")) file = packed ? null : join(ROOT, "public", path);
    else if (path.startsWith("audio/")) file = join(ROOT, "public", path);
    if (!file || !existsSync(file)) return new Response("not found", { status: 404, headers: { "content-type": "text/plain" } });
    const body = readFileSync(file);
    return new Response(body, { status: 200, headers: { "content-type": "application/json", "content-length": String(body.length) } });
  }) as typeof fetch;
  const hadDocument = "document" in globalThis, pageDocument = (globalThis as any).document;
  if (packed) (globalThis as any).document = { querySelector: (sel: string) => (mark && sel.includes("vr-poker-packs") ? {} : null) };
  const heldNow = (): string[] => ALL22.filter((id) => acts.actFileOf(id) !== null);
  const got: Record<string, any> = {};
  const boot = async (): Promise<{ run: Promise<void> }> => {
    packs.resetPackCaches();
    store.clearManifestCache();
    acts.forgetActFiles();
    asked.length = 0;
    store.deferFaces(true);
    for (const man of MEN) {
      const idx = await store.loadFaceIndex(`${BASE}faces`);
      got[man] = await store.loadPerformances({ url: `${BASE}faces`, ids: idx ? Object.keys(idx.rows).filter((id: string) => idx.rows[id].man === man) : [] });
    }
    return { run: store.beginDeferredFaces() };
  };
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  const route: any = { route: ROUTE, packersMark: packed ? mark : null, needsPacks: null as boolean | null, packs: packed ? { faces: packManifest.faces, facesLater: packManifest.facesLater } : null };
  // 1. The later share refused once.
  {
    refuseLater = packed ? 1 : 1e9;
    const { run } = await boot();
    await store.facesButtonReady();
    await run;
    await wait(20);
    route.refused = { laterRefused, held: heldNow(), ready: ALL22.filter((id) => store.isFaceLineReady(id)) }; // the ask itself starts the next try
    refuseLater = 0;
    let n = 0;
    while (heldNow().length === 0 && n++ < 100) { await wait(10); ALL22.forEach((id) => store.isFaceLineReady(id)); }
    await wait(20);
    route.refused.heldAfterTheNextAsk = heldNow();
  }
  // 2. The button's share, with the later share held back; then the whole.
  {
    let open: () => void = () => {};
    gate = new Promise<void>((r) => (open = r));
    const { run } = await boot();
    await store.facesButtonReady();
    await wait(20);
    route.button = { laterHeldBack: laterWaiting, held: heldNow(), ready: ALL22.filter((id) => store.isFaceLineReady(id)), asked: asked.length, packsAsked: [...new Set(asked.filter((x) => x.startsWith("packs/")))] };
    open();
    gate = null;
    await run;
    route.whole = { held: heldNow(), ready: ALL22.filter((id) => store.isFaceLineReady(id)), asked: asked.length, singleFaceFilesAsked: asked.filter((x) => x.startsWith("faces/") && x !== "faces/index.json").length, packsAsked: [...new Set(asked.filter((x) => x.startsWith("packs/")))] };
    route.needsPacks = await packs.needsPacks(BASE);
  }
  const firstRows = packed ? JSON.parse(readFileSync(join(dist, packManifest.faces), "utf8")).rows : null;
  const laterRows = packed ? JSON.parse(readFileSync(join(dist, packManifest.facesLater), "utf8")).rows : null;
  const whereOf = (id: string): string => (packed ? (id in firstRows ? `${packManifest.faces} (the button's share)` : id in laterRows ? `${packManifest.facesLater} (after the button)` : "in no pack") : `faces/${id}.json`);
  // What each file is: its bytes as git names them, and what it moves above the mouth.
  const facts: Record<string, any> = {};
  for (const id of ALL22) {
    const path = `public/faces/${id}.json`;
    const bytes = readFileSync(join(ROOT, path));
    const blob = createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
    let tracked: string | null = null;
    try { tracked = execFileSync("git", ["ls-tree", process.env.BACKED_COMMIT ?? "HEAD", "--", path], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split(/\s+/)[2] ?? null; } catch { tracked = null; }
    const f = got[manOf(id)]?.get(id) ?? null;
    const above: Record<string, number> = {};
    const track = createHash("sha256");
    if (f) for (let i = 0; i < f.frames; i++) { const v = valuesAt(f, i); for (const n of Object.keys(v).sort()) if (!isMouthShape(n, f.man, config) && !isEyeLook(n) && v[n] > 1e-9) { above[n] = Math.max(above[n] ?? 0, Math.round(v[n] * 1000) / 1000); track.update(`${i} ${n} ${v[n].toFixed(6)}\n`); } }
    const lists = ["FACE_ACTS", "ALL_ACTS"].filter((k) => Array.isArray(acts[k]) && acts[k].some((r: any) => r.id === id));
    facts[id] = { path, blob, trackedBlob: tracked, bytes: bytes.length, read: !!f, man: f?.man ?? null, silent: f?.silent ?? null, frames: f?.frames ?? null, seconds: f?.seconds ?? null, movesAboveTheMouth: above, aboveDigest: Object.keys(above).length ? track.digest("hex").slice(0, 16) : null, namedByLists: lists };
  }
  const drawn: Record<string, boolean> = Object.fromEntries(ALL22.map((id) => { const f = acts.actFileOf(id); return [id, !!f && got[manOf(id)].get(id) === f]; }));
  globalThis.fetch = realFetch;
  if (hadDocument) (globalThis as any).document = pageDocument; else delete (globalThis as any).document;
  if (packed) rmSync(dist, { recursive: true, force: true });
  const lineFile = (id: string | null | undefined) => { for (const man of MEN) { const p = got[man].get(id); if (p) return p; } return null; };
  const held: Record<string, any> = {};
  for (const id of ALL22) { const f = acts.actFileOf(id); if (f) held[id] = f; }
  const zeroOf = (id: string): any => {
    const f = held[id];
    const curves: Record<string, Uint8Array | number> = {};
    // Every curve of it held at nothing: the same file by id, man, frames and marks, moving no shape.
    for (const n in f.curves) curves[n] = 0;
    return { ...f, curves };
  };
  const zero: Record<string, any> = Object.fromEntries(Object.keys(held).map((id) => [id, zeroOf(id)]));
  const most: Record<string, Record<string, number>> = {};
  for (const id in held) { const m: Record<string, number> = (most[id] = {}); for (let f = 0; f < held[id].frames; f++) { const v = valuesAt(held[id], f); for (const n in v) m[n] = Math.max(m[n] ?? 0, v[n]); } }
  type Hold = { off?: string; zero?: string; none?: boolean };
  let holding = "?";
  const hold = (h: Hold): void => {
    const key = JSON.stringify(h);
    if (key === holding) return;
    holding = key;
    acts.forgetActFiles();
    if (h.none) return;
    for (const id in held) if (id !== h.off) acts.giveActFile(id === h.zero ? zero[id] : held[id]);
  };

  const SPAN = Math.round(acts.ACT_SECONDS * config.clock.tickHz);
  // ---- the selectors, each read the same way: what is on for a man at a tick, and what each id adds
  const onAt = (raw: any, man: Man, tick: number): { id: string; kind: Kind; out: Out }[] => {
    const world = faceRowWorld(raw, man);
    const list: { id: string; kind: Kind; out: Out }[] = [];
    const face: { id: string }[] = acts.faceActsAt(world, man, tick, config);
    const adds: Out = face.length ? acts.faceActAdds(world, man, tick, config) : null;
    for (const a of face) if (!list.some((x) => x.id === a.id)) list.push({ id: a.id, kind: "face", out: adds });
    const w: Out = witness.witnessAt(world, man, tick, config);
    const marker = world.men[man]?.witness?.id as string | undefined;
    const since = world.men[man]?.witness?.since as number | undefined;
    if (w || (marker && since != null && tick >= since && tick < since + SPAN)) list.push({ id: w?.id ?? marker!, kind: "witness", out: w });
    if (bodyActAt) { const b = bodyActAt(world, man, tick, config); for (const o of Array.isArray(b) ? b : [b]) if (o) list.push({ id: o.id, kind: "body", out: o }); }
    return list;
  };
  const face = (world: any, man: Man, tick: number) => {
    const w = faceRowWorld(world, man);
    return faceAt({ man, world: w, tick, config, performance: lineFile(w.men[man].lineId), lastPerformance: lineFile(w.men[man].lastLineId), stepped: false });
  };
  const diff = (a: any, b: any, man: Man): { above: number; mouth: number; top: number; name: string } => {
    let above = 0, mouth = 0, top = 0, name = "";
    for (const n of new Set([...Object.keys(a.shapes), ...Object.keys(b.shapes)])) {
      const d = Math.abs((a.shapes[n] ?? 0) - (b.shapes[n] ?? 0));
      if (d <= 1e-9) continue;
      if (isMouthShape(n, man, config)) mouth++;
      else if (!isEyeLook(n)) { above++; if (d > top) (top = d), (name = n); }
    }
    return { above, mouth, top, name };
  };

  type Stat = { kind: Kind; begunIn: Record<string, number>; ticks: number; soloTicks: number; onDiffers: number; offStillMoves: number; zeroNotOff: number; zeroDiffers: number; over: number; mouth: number; notAlone: number; faceDiffers: number; actNamed: number; actOther: number; actNone: number; actOffNamed: number; peak: number; shape: string; byHand: boolean };
  const played: Record<string, Stat> = {};
  const handMade: Record<string, Stat> = {};
  let stats = played;
  const stat = (id: string, kind: Kind): Stat => (stats[id] ??= { kind, begunIn: {}, ticks: 0, soloTicks: 0, onDiffers: 0, offStillMoves: 0, zeroNotOff: 0, zeroDiffers: 0, over: 0, mouth: 0, notAlone: 0, faceDiffers: 0, actNamed: 0, actOther: 0, actNone: 0, actOffNamed: 0, peak: 0, shape: "", byHand: false });
  const last: Record<string, number> = {};
  let aloneChecks = 0;
  const measure = (world: any, tick: number, run: string, byHand = false): void => {
    for (const man of MEN) {
      hold({});
      const on = onAt(world, man, tick);
      // Alone: an id of his that is not on, turned off, changes nothing (every 32nd tick, to keep the run short).
      if (tick % 32 === 0 && !byHand) {
        const all = face(world, man, tick);
        for (const id in held) if (held[id].man === man && !on.some((x) => x.id === id)) {
          hold({ off: id });
          aloneChecks++;
          const d = diff(all, face(world, man, tick), man);
          if (d.above || d.mouth || !same(onAt(world, man, tick).map((y) => y.out), on.map((y) => y.out))) stat(id, kindOf(id)).notAlone++;
        }
        hold({});
      }
      if (on.length === 0) continue;
      const all = face(world, man, tick);
      for (const x of on) {
        const st = stat(x.id, x.kind);
        if (byHand) st.byHand = true;
        if (last[`${run} ${x.id}`] !== tick - 1) st.begunIn[run] = (st.begunIn[run] ?? 0) + 1;
        last[`${run} ${x.id}`] = tick;
        st.ticks++;
        if (on.length === 1) st.soloTicks++;
        if (!held[x.id]) {
          // No file held: whatever moves here moves with no file.
          if (moved(x.out?.values)) st.offStillMoves++;
          continue;
        }
        const alone = x.kind !== "face" || on.filter((y) => y.kind === "face").length === 1;
        if (alone && x.out) for (const n in x.out.values) if (Math.abs(x.out.values[n]) > (most[x.id][n] ?? 0) + 1e-6) { st.over++; break; }
        hold({ off: x.id });
        const offOn = onAt(world, man, tick);
        const off = face(world, man, tick);
        const mine = offOn.find((y) => y.id === x.id);
        // With its file off, its selector must add nothing of its own. (Two of the seven on one tick share one
        // answer from faceActAdds, so there only a tick with one of them is read.)
        if (alone && moved(mine?.out?.values)) st.offStillMoves++;
        for (const y of on) if (y.id !== x.id && y.kind !== x.kind && !same(y.out, offOn.find((z) => z.id === y.id)?.out)) st.notAlone++;
        const d = diff(all, off, man);
        if (d.above || (x.kind === "body" && !same(x.out, mine?.out))) st.onDiffers++;
        // The face the page draws (faceAt, the men's own call): its shapes above the mouth with the file and
        // without, and the one id its `act` names (src/faces/face.ts: the seven, then a witness, then a body
        // act; the others' curves are still added). With the file off the face must not name it.
        if (d.above) st.faceDiffers++;
        if (all.act?.id === x.id) st.actNamed++;
        else if (all.act) st.actOther++;
        else if (x.out) st.actNone++;
        if (off.act?.id === x.id) st.actOffNamed++;
        if (x.kind !== "body" && d.mouth) st.mouth++;
        if (d.top > st.peak) (st.peak = d.top), (st.shape = d.name);
        hold({ zero: x.id });
        const z = face(world, man, tick);
        const zd = diff(z, off, man);
        // With its curves at nothing the face is the face with the file off, and its selector adds nothing.
        if (zd.above || zd.mouth || (alone && moved(onAt(world, man, tick).find((y) => y.id === x.id)?.out?.values))) st.zeroNotOff++;
        if (diff(all, z, man).above) st.zeroDiffers++;
      }
      hold({});
    }
  };

  await readTheList();
  const runs: Record<string, number> = {};
  const cueOfRun: Record<string, string> = {};
  const byHandAt: Record<string, number> = {}; // the tick of the first world at which a man's markers were set by hand
  for (const [wi, spec] of WORLDS.entries()) {
    const { preset, seed } = spec, switches = spec.switches ?? [], limit = spec.last ?? 400000;
    const name = `${preset} seed ${seed}${switches.length ? `, the made-up player stopped and started at ${JSON.stringify(switches)}` : ""}${spec.last ? `, to tick ${spec.last}` : ""}`;
    cueOfRun[name] = switches.length ? "natural, the player waited for" : "natural";
    const n = startNight({ preset, seed, mode: "capture" });
    const world = n.engine.world;
    world.hands.autoplay = true;
    let sw = 0;
    for (let i = 0; i < 400000 && !world.game.over && world.tick < limit; i++) {
      while (sw < switches.length && switches[sw]![0] === world.tick) world.hands.autoplay = switches[sw++]![1];
      n.engine.step(1);
      measure(world, world.tick, name);
      // The nine directions once each with the marker set BY HAND, on the first tick past 3000 at which the man
      // is idle with no line and nothing on: the night is not stepped while these are read, and is not changed.
      if (wi === 0 && world.tick > 3000) for (const man of ["Sal", "Donnie"] as const) {
        const m = world.men[man];
        if (byHandAt[man] != null || m.action !== "idle" || m.lineId || m.witness || onAt(world, man, world.tick).length) continue;
        byHandAt[man] = world.tick;
        stats = handMade;
        for (const id of WITNESS_IDS.filter((w) => manOf(w) === man)) {
          const made = { ...world, men: { ...world.men, [man]: { ...m, witness: { id, since: world.tick } } } };
          for (let t = world.tick; t < world.tick + SPAN; t++) measure(made, t, `by hand ${id}`, true);
        }
        stats = played;
      }
    }
    runs[name] = world.tick;
  }
  {
    const name = "night.later seed 1987, a die and a lighter thrown at Donnie";
    // The hands are this script's; the hit, and the gasp that answers it, are the game's. No event is put into
    // the world and no state of it is written (the lead's B9163).
    cueOfRun[name] = "a real hit made by scripted hands";
    const n = startNight({ preset: "night.later", seed: 1987 });
    const world = n.engine.world;
    const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
    n.setSource(hands);
    n.engine.step(30);
    const eyes = tablePort.layout(world).menEyes.Donnie;
    hands.add([{ do: "take", hand: "left", thing: "dice.0" }, { do: "take", hand: "right", thing: "lighter" }]);
    n.engine.step(200);
    hands.add([{ do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "toss", hand: "right", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }, { do: "rest", hand: "right" }]);
    for (let i = 0; i < 300; i++) { n.engine.step(1); measure(world, world.tick, name); }
    runs[name] = world.tick;
  }
  const byHand = WITNESS_IDS.filter((id) => !played[id]?.ticks && handMade[id]?.ticks);
  hold({});

  // ---- the answer, by id
  const cues: Record<string, string[]> = { natural: [], "natural, the player waited for": [], "a real hit made by scripted hands": [], "by hand": [], none: [] };
  const rows: string[] = ["id\tman\tkind\tcue\tbegun on plain nights\tbegun with the player waited for\tbegun under scripted hands\tloaded from\theld at the button\theld when the later share is refused\tthe drawer's own object\tfile held\tbegun\tticks on\talone on\tALL differs from OFF\tmoves with its file OFF\tZERO differs from OFF\tALL differs from ZERO\tover the file\tmouth\tnot alone\tpeak\tshape\tworld\tfile-backed\twhy not\tface differs above the mouth\tFace.act names it\tFace.act names another\tFace.act names none\tFace.act names it with its file OFF"];
  const answer: Record<string, any> = {};
  const notBacked: string[] = [];
  for (const id of ALL22) {
    const st = played[id]?.ticks ? played[id] : (handMade[id] ?? played[id]);
    const why: string[] = [];
    if (facts[id].trackedBlob !== null && facts[id].trackedBlob !== facts[id].blob) why.push("the file on disk is not the one tracked at the commit");
    if (facts[id].silent !== true) why.push("the file is not marked silent, or was not read");
    if (!Object.keys(facts[id].movesAboveTheMouth).length) why.push("the file moves nothing above the mouth");
    if (!facts[id].namedByLists.length) why.push("no list of src/faces/acts.ts names it (FACE_ACTS, ALL_ACTS)");
    if (!held[id]) why.push("the loader's file is not held by the registry");
    else if (!drawn[id]) why.push("the registry's file is not the object the man's own list holds");
    if (held[id] && whereOf(id) === "in no pack") why.push("it is in no pack");
    if (held[id] && packed && !(id in firstRows)) why.push("its row is not in the button's pack");
    if (held[id] && !route.button.held.includes(id)) why.push("it is not held at the button while the later share is held back");
    if (held[id] && !route.refused.held.includes(id)) why.push("it is not held at the button when the later share is refused");
    if (route.button.laterHeldBack === 0) why.push("the read at the button did not have the later share held back");
    if (route.refused.laterRefused === 0) why.push("the later share was not asked for, so it was not refused");
    if (tableWrong.includes(id)) why.push("ALL_ACTS does not name it with its man");
    if (!st || st.ticks === 0) why.push(kindOf(id) === "body" && !bodyActAt ? "no selector in the tree names it (no bodyActAt found)" : "its selector named it on no tick of any world");
    if (st && st.ticks > 0) {
      if (held[id] && st.onDiffers === 0) why.push("on no tick does ALL differ from OFF");
      if (held[id] && st.faceDiffers === 0) why.push("on no tick does the drawn face differ above the mouth between ALL and OFF");
      if (st.actNone > 0) why.push(`the face names no act on ${st.actNone} ticks its selector answered`);
      if (st.actOffNamed > 0) why.push(`the face names it on ${st.actOffNamed} ticks with its file OFF`);
      if (st.offStillMoves > 0) why.push(`it moves on ${st.offStillMoves} ticks with no file of its own held`);
      if (st.zeroNotOff > 0) why.push(`ZERO differs from OFF on ${st.zeroNotOff} ticks: something is added that is not the file's`);
      if (held[id] && st.zeroDiffers === 0) why.push("on no tick does ALL differ from ZERO");
      if (st.over > 0) why.push(`it adds more than its file holds on ${st.over} ticks`);
      if (st.mouth > 0) why.push(`the mouth differs on ${st.mouth} ticks`);
      if (st.notAlone > 0) why.push(`turning it off changed something else on ${st.notAlone} ticks`);
    }
    const begun = st ? Object.values(st.begunIn).reduce((a, b) => a + b, 0) : 0;
    const begunBy = (kind: string) => Object.entries(played[id]?.begunIn ?? {}).filter(([k]) => cueOfRun[k] === kind).reduce((a, [, b]) => a + b, 0);
    const natural = begunBy("natural"), idleBegun = begunBy("natural, the player waited for"), scripted = begunBy("a real hit made by scripted hands");
    // The kinds of cue, never mixed. The game's own: on a plain night; on a night the player sits out; under
    // hands this script moves (the hit is the game's). Not the game's: a marker this script sets. Only the
    // game's own cue can make a row eligible (the lead's B9155: no artificial marker).
    const cue = natural ? "natural" : idleBegun ? "natural, the player waited for" : scripted ? "a real hit made by scripted hands" : st?.ticks ? "by hand" : "none";
    const whereBegun = Object.entries(played[id]?.begunIn ?? {}).map(([k, v]) => `${k}: ${v}`);
    if (cue === "by hand") why.push("its cue was set by this script, not by the game");
    cues[cue].push(id);
    const ok = why.length === 0;
    if (!ok && ASKED.includes(id)) notBacked.push(id);
    answer[id] = { ...(st ?? {}), man: manOf(id), kind: st?.kind ?? kindOf(id), cue, begunOnPlainNights: natural, begunWithThePlayerWaitedFor: idleBegun, begunUnderScriptedHands: scripted, whereBegun, file: facts[id], loadedFrom: whereOf(id), theDrawersOwnObject: drawn[id], held: !!held[id], fileBacked: ok, whyNot: why, byHand: st?.byHand ?? false };
    rows.push([id, manOf(id), kindOf(id), cue, natural, idleBegun, scripted, whereOf(id), route.button.held.includes(id) ? "yes" : "no", route.refused.held.includes(id) ? "yes" : "no", drawn[id] ? "yes" : "no", held[id] ? "yes" : "no", begun, st?.ticks ?? 0, st?.soloTicks ?? 0, st?.onDiffers ?? 0, st?.offStillMoves ?? 0, st?.zeroNotOff ?? 0, st?.zeroDiffers ?? 0, st?.over ?? 0, st?.mouth ?? 0, st?.notAlone ?? 0, (st?.peak ?? 0).toFixed(4), st?.shape ?? "", st?.byHand ? "marker by hand" : st && st.ticks ? "played" : "", ok ? "yes" : "no", why.join("; "), st?.faceDiffers ?? 0, st?.actNamed ?? 0, st?.actOther ?? 0, st?.actNone ?? 0, st?.actOffNamed ?? 0].join("\t"));
  }
  writeFileSync(join(OUT, "backed22.tsv"), rows.join("\n") + "\n");
  const record = { commit: commitOf(), asked: ASKED, worlds: WORLDS, cueOfRun, route, cues, markersByHand: handMade, runs, byHandAt, bodyActAt: bodyFrom || null, allActs: table ? table.length : null, tableWrong, held: Object.keys(held), byHand, aloneChecks, notBacked, answer };
  writeFileSync(join(OUT, "backed22.json"), JSON.stringify(record, null, 1) + "\n");
  if (IS_CLI) console.log(rows.join("\n"));
  console.log(`[backed22] worlds ${JSON.stringify(runs)}`);
  console.log(`[backed22] ALL_ACTS: ${table ? `${table.length} rows, wrong ${tableWrong.length}` : "not in the tree"}; bodyActAt: ${bodyFrom || "not in the tree"}; files held ${Object.keys(held).length}: ${Object.keys(held).join(" ")}; alone checks ${aloneChecks}; read only with a marker set by hand (seed 2, ticks ${JSON.stringify(byHandAt)}): ${byHand.join(" ") || "none"}`);
  console.log(`[backed22] route ${ROUTE}: packer's mark ${route.packersMark}, needsPacks ${route.needsPacks}; at the button, the later share held back (${route.button.laterHeldBack} asks waiting): held ${route.button.held.length} of 22, packs asked ${route.button.packsAsked.length}; later share refused (${route.refused.laterRefused} asks): held ${route.refused.held.length}, after the next ask ${route.refused.heldAfterTheNextAsk.length}; whole: held ${route.whole.held.length}, requests ${route.whole.asked}, single face files ${route.whole.singleFaceFilesAsked}, packs ${route.whole.packsAsked.length}`);
  for (const c in cues) console.log(`[backed22] cue ${c}: ${cues[c].join(" ") || "none"}`);
  console.log(`[backed22] file-backed ${ALL22.filter((id) => answer[id].fileBacked).join(" ") || "none"}`);
  console.log(`[backed22] asked ${ASKED.length}; not file-backed of those asked ${notBacked.length}: ${notBacked.join(" ")}`);
  return record;
};
/** The whole proof, once: the record it also writes to the out folder. tests/faces.backed22.test.ts reads it. */
export const backed22 = main;
if (IS_CLI) main().then((r) => process.exit(r.notBacked.length ? 1 : 0));
