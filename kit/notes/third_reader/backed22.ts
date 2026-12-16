// IS A ROW'S MOTION ITS FILE'S? EVERY ID ALONE, BY TURNING JUST THAT FILE OFF (the lead's B9137, Dec 16, 2026).
// The 22 rows of F1 with no recording. For each id, in the same world on the same tick, four reads:
//   ALL    every file the loader gave is held;
//   OFF    just this id's file is not held, every other is;
//   ZERO   this id's file is held with what it moves set to nothing (a copy in memory; no file is written);
//   NONE   no file is held.
// An id is FILE-BACKED only if all of these hold, by ticks:
//   held      the page's loader gave its file to the registry (src/faces/acts.ts giveActFile, actFileOf);
//   on        on some tick its selector names it and ALL differs from OFF where the file moves;
//   off       with its file OFF its selector adds nothing for it on any tick: a motion that plays on with no
//             file is code, not the file, and does not count (the nine directions of src/faces/witness.ts today);
//   file      ZERO equals OFF on every tick: what is added is the file's own values, not a number in the code;
//   within    nothing its selector adds is over the most the file holds for that shape;
//   alone     turning it OFF changes nothing on a tick it is not on, and no other id's selector output;
//   mouth     for a face row, ALL and OFF have the same mouth on every tick.
// Selectors read, where the tree has them (the lead's B9141): faceActsAt and faceActAdds (src/faces/acts.ts),
// witnessAt (src/faces/witness.ts), bodyActAt (src/faces/body-act.ts; not in the tree at 1052dd0cc7). Each is read
// for what it returns; the Face's own `act` is not asked for, since another act may hold it on the same tick.
// Worlds: night.first seeds 2 and 1987, night.later seed 1987 with a die and a lighter thrown at Donnie, and, for
// a direction of the witness no night began, its marker set BY HAND on a stopped night (printed as such: the cue
// itself is then not proved here). Reads only; nothing is called MET; a browser, pixels and a headset are UNKNOWN.
// Run from the repo root:   [BACKED_IDS=F1.10,F1.11] node_modules/.bin/tsx kit/notes/third_reader/backed22.ts [out folder]
// Exit 1 if an id asked for is not file-backed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(process.env.REPO ?? ".");
const OUT = resolve(process.argv[2] ?? join(ROOT, "out/third_reader/backed22"));
const ALL22 = ["F1.07", "F1.09", "F1.10", "F1.11", "F1.12", "F1.13", "F1.14", "F1.15", "F1.17", "F1.21", "F1.28", "F1.30", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.41", "F1.42", "F1.43", "F1.44", "F1.46"];
const ASKED = (process.env.BACKED_IDS ?? ALL22.join(",")).split(",").map((s) => s.trim()).filter(Boolean);
const WITNESS_IDS = ["F1.07", "F1.09", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.43", "F1.46"];
const BODY_MODULES = ["src/faces/body-act.ts", "src/faces/acts.ts", "src/faces/witness.ts"];
const FACE_IDS = ["F1.10", "F1.11", "F1.12", "F1.17", "F1.21", "F1.41", "F1.42"];
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
type Kind = "face" | "witness" | "body";
type Out = { id: string; values: Record<string, number> } | null;
const text = (p: string) => readFileSync(join(ROOT, p), "utf8");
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
  const { tablePort } = await at("src/hands/table-port.ts");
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

  // ---- the page's loader, single files (kit/notes/third_reader/acts7.ts reads the packs)
  const BASE = "http://backed22.invalid/";
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: any) => {
    const url = String(typeof input === "string" ? input : (input?.url ?? input));
    const path = url.startsWith(BASE) ? url.slice(BASE.length).replace(/[?#].*$/, "") : "";
    const file = path.startsWith("faces/") || path.startsWith("audio/") ? join(ROOT, "public", path) : null;
    if (!file || !existsSync(file)) return new Response("not found", { status: 404, headers: { "content-type": "text/plain" } });
    const body = readFileSync(file);
    return new Response(body, { status: 200, headers: { "content-type": "application/json", "content-length": String(body.length) } });
  }) as typeof fetch;
  packs.resetPackCaches();
  store.clearManifestCache();
  acts.forgetActFiles();
  store.deferFaces(true);
  const got: Record<string, any> = {};
  for (const man of MEN) {
    const idx = await store.loadFaceIndex(`${BASE}faces`);
    got[man] = await store.loadPerformances({ url: `${BASE}faces`, ids: idx ? Object.keys(idx.rows).filter((id: string) => idx.rows[id].man === man) : [] });
  }
  await store.beginDeferredFaces();
  globalThis.fetch = realFetch;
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

  type Stat = { kind: Kind; begunIn: Record<string, number>; ticks: number; soloTicks: number; onDiffers: number; offStillMoves: number; zeroNotOff: number; zeroDiffers: number; over: number; mouth: number; notAlone: number; peak: number; shape: string; byHand: boolean };
  const played: Record<string, Stat> = {};
  const handMade: Record<string, Stat> = {};
  let stats = played;
  const stat = (id: string, kind: Kind): Stat => (stats[id] ??= { kind, begunIn: {}, ticks: 0, soloTicks: 0, onDiffers: 0, offStillMoves: 0, zeroNotOff: 0, zeroDiffers: 0, over: 0, mouth: 0, notAlone: 0, peak: 0, shape: "", byHand: false });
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
        if (x.kind !== "body" && d.mouth) st.mouth++;
        if (d.top > st.peak) (st.peak = d.top), (st.shape = d.name);
        hold({ zero: x.id });
        const z = face(world, man, tick);
        const zd = diff(z, off, man);
        if (zd.above || zd.mouth) st.zeroNotOff++;
        if (diff(all, z, man).above) st.zeroDiffers++;
      }
      hold({});
    }
  };

  await readTheList();
  const runs: Record<string, number> = {};
  const byHandAt: Record<string, number> = {}; // the tick of seed 2 at which a man's markers were set by hand
  for (const seed of [2, 1987]) {
    const name = `night.first seed ${seed}`;
    const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = n.engine.world;
    for (let i = 0; i < 400000 && !world.game.over; i++) {
      n.engine.step(1);
      measure(world, world.tick, name);
      // The nine directions once each with the marker set BY HAND, on the first tick past 3000 at which the man
      // is idle with no line and nothing on: the night is not stepped while these are read, and is not changed.
      if (seed === 2 && world.tick > 3000) for (const man of ["Sal", "Donnie"] as const) {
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
  const rows: string[] = ["id\tman\tkind\tfile held\tbegun\tticks on\talone on\tALL differs from OFF\tmoves with its file OFF\tZERO differs from OFF\tALL differs from ZERO\tover the file\tmouth\tnot alone\tpeak\tshape\tworld\tfile-backed\twhy not"];
  const answer: Record<string, any> = {};
  const notBacked: string[] = [];
  for (const id of ALL22) {
    const st = played[id]?.ticks ? played[id] : (handMade[id] ?? played[id]);
    const why: string[] = [];
    if (!held[id]) why.push("the loader's file is not held by the registry");
    if (tableWrong.includes(id)) why.push("ALL_ACTS does not name it with its man");
    if (!st || st.ticks === 0) why.push(kindOf(id) === "body" && !bodyActAt ? "no selector in the tree names it (no bodyActAt found)" : "its selector named it on no tick of any world");
    if (st && st.ticks > 0) {
      if (held[id] && st.onDiffers === 0) why.push("on no tick does ALL differ from OFF");
      if (st.offStillMoves > 0) why.push(`it moves on ${st.offStillMoves} ticks with no file of its own held`);
      if (st.zeroNotOff > 0) why.push(`ZERO differs from OFF on ${st.zeroNotOff} ticks: something is added that is not the file's`);
      if (held[id] && st.zeroDiffers === 0) why.push("on no tick does ALL differ from ZERO");
      if (st.over > 0) why.push(`it adds more than its file holds on ${st.over} ticks`);
      if (st.mouth > 0) why.push(`the mouth differs on ${st.mouth} ticks`);
      if (st.notAlone > 0) why.push(`turning it off changed something else on ${st.notAlone} ticks`);
    }
    const ok = why.length === 0;
    if (!ok && ASKED.includes(id)) notBacked.push(id);
    const begun = st ? Object.values(st.begunIn).reduce((a, b) => a + b, 0) : 0;
    answer[id] = { man: manOf(id), kind: kindOf(id), held: !!held[id], fileBacked: ok, whyNot: why, byHand: st?.byHand ?? false, ...(st ?? {}) };
    rows.push([id, manOf(id), kindOf(id), held[id] ? "yes" : "no", begun, st?.ticks ?? 0, st?.soloTicks ?? 0, st?.onDiffers ?? 0, st?.offStillMoves ?? 0, st?.zeroNotOff ?? 0, st?.zeroDiffers ?? 0, st?.over ?? 0, st?.mouth ?? 0, st?.notAlone ?? 0, (st?.peak ?? 0).toFixed(4), st?.shape ?? "", st?.byHand ? "marker by hand" : st && st.ticks ? "played" : "", ok ? "yes" : "no", why.join("; ")].join("\t"));
  }
  writeFileSync(join(OUT, "backed22.tsv"), rows.join("\n") + "\n");
  writeFileSync(join(OUT, "backed22.json"), JSON.stringify({ asked: ASKED, runs, byHandAt, bodyActAt: bodyFrom || null, allActs: table ? table.length : null, tableWrong, held: Object.keys(held), byHand, aloneChecks, notBacked, answer }, null, 1) + "\n");
  console.log(rows.join("\n"));
  console.log(`[backed22] worlds ${JSON.stringify(runs)}`);
  console.log(`[backed22] ALL_ACTS: ${table ? `${table.length} rows, wrong ${tableWrong.length}` : "not in the tree"}; bodyActAt: ${bodyFrom || "not in the tree"}; files held ${Object.keys(held).length}: ${Object.keys(held).join(" ")}; alone checks ${aloneChecks}; read only with a marker set by hand (seed 2, ticks ${JSON.stringify(byHandAt)}): ${byHand.join(" ") || "none"}`);
  console.log(`[backed22] file-backed ${ALL22.filter((id) => answer[id].fileBacked).join(" ") || "none"}`);
  console.log(`[backed22] asked ${ASKED.length}; not file-backed of those asked ${notBacked.length}: ${notBacked.join(" ")}`);
  process.exit(notBacked.length ? 1 : 0);
};
main();
