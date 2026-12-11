#!/usr/bin/env node
// takeread_b6315.mjs (B6315 (2); WORDS_b6315.md pushed first): ONE read of the tip's page, print only. The take of a preset on a line by the page's own
// calls (makeTake, loadTake, frame), as proof.mjs --take does; then the page's word on the preset, Sal's action and the head's weights at that frame.
// Nothing of a drawer's hand: no tick set, no action set, no look, no camera, no weight held, no paint. No picture is read out of the page or written.
// Sound: an ask for a voice json is answered with the root clone's file of that name only where its git blob name is the tip's own for that path
// (--tipmap, lines "<blob> <path>"); else it goes on to the page's own server. The head: --head by route.
// frame(n) is called TWICE with a wait between, and the head read after each: if the page loads the line's sound only when a draw first asks for it,
// the first read would be without the sound. Both reads are printed and whether they are the same. (The second call is not in the words; said in the result.)
//   node pipeline/mouth/takeread_b6315.mjs --head <file.glb> --preset night.first --line F1.03 --frame 124 --tipmap <file> --rootpublic <dir> --out <dir>
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
if (!flag("head") || !flag("preset") || !flag("line") || !flag("tipmap") || !flag("rootpublic") || !flag("out")) { console.error("usage: --head <file.glb> --preset <name> --line <id> --frame <n> --tipmap <file> --rootpublic <dir> --out <dir>"); process.exit(2); }
const HEAD = resolve(flag("head")), PRESET = flag("preset"), LINE = flag("line"), FRAME = Number(flag("frame", "124")), OUT = resolve(flag("out")), ROOTPUBLIC = resolve(flag("rootpublic")), TIER = flag("tier", "rough"), SIZE = Number(flag("size", "1080"));
mkdirSync(OUT, { recursive: true });
const MAN = "Sal";
const tipMap = Object.fromEntries(readFileSync(flag("tipmap"), "utf8").split("\n").filter(Boolean).map((l) => { const [blob, ...p] = l.trim().split(/\s+/); return [p.join(" "), blob]; }));
const blobName = (b) => createHash("sha1").update(Buffer.concat([Buffer.from(`blob ${b.length}\0`), b])).digest("hex");
const body = readFileSync(HEAD), sha = createHash("sha256").update(body).digest("hex");
const print = { asked: { preset: PRESET, line: LINE, frame: FRAME, tier: TIER, seed: 1987, width: SIZE, height: SIZE, head: { file: HEAD, bytes: body.length, sha256: sha }, tipMapPaths: Object.keys(tipMap).length } };
const notes = [], all = [], sound = []; let headAsks = 0; const headPaths = []; let code = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const { page, close } = await openPage({ width: SIZE, height: SIZE, tier: TIER, seed: 1987, query: { preset: PRESET } });
try {
  page.on("console", (m) => { all.push(`${m.type()}: ${m.text().slice(0, 300)}`); if (m.type() === "warning" || m.type() === "error") notes.push(`${m.type()}: ${m.text().slice(0, 300)}`); });
  await page.route("**/audio/*/voice/*.json", (route) => {
    const path = new URL(route.request().url()).pathname, file = `${ROOTPUBLIC}${path}`, want = tipMap[`public${path}`] ?? null;
    if (want && existsSync(file)) { const b = readFileSync(file), have = blobName(b);
      if (have === want) { sound.push({ path, answered: "the root clone's file, the tip's blob", blob: have.slice(0, 8), bytes: b.length }); return route.fulfill({ status: 200, contentType: "application/json", body: b }); }
      sound.push({ path, answered: "the page's own server (the root clone's file is not the tip's blob)", tip: want.slice(0, 8), root: have.slice(0, 8) }); return route.continue(); }
    sound.push({ path, answered: `the page's own server (${want ? "no such file in the root clone" : "no such path in the tip's tree"})` }); return route.continue();
  });
  await page.route(`**/${MAN.toLowerCase()}-head.${TIER === "rough" ? "rough" : "film"}.glb*`, (route) => { headAsks += 1; headPaths.push(new URL(route.request().url()).pathname); return route.fulfill({ status: 200, contentType: "model/gltf-binary", body }); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  print.pageBefore = await page.evaluate(() => { const i = window.vrPoker.info(), w = window.vrPoker.state(); return { address: location.search, infoPreset: i.preset, worldPreset: w.preset, seed: i.seed, mode: i.mode, tier: i.tier, tick: w.tick, nightPresets: i.presets.filter((p) => p.startsWith("night.")) }; });
  print.notesBeforeTheTake = [...notes];
  print.take = await page.evaluate(async ({ preset, line, man }) => {
    const t = await window.vrPoker.makeTake({ preset, line }); const l = await window.vrPoker.loadTake(t.text);
    const out = { sha256: t.sha256, ticks: t.ticks, bytes: t.bytes, loaded: l };
    try { const k = JSON.parse(t.text); out.keys = Object.keys(k); out.preset = k.preset; out.seed = k.seed; out.startTick = k.startTick; out.line = k.line; out.autoplay = k.autoplay; out.standIns = k.standIns; out.sliceNames = k.slices ? Object.keys(k.slices) : null;
      const rows = k.slices?.men ?? null;
      if (rows) { const table = []; let last = null;
        for (let tick = 0; tick <= 300; tick += 2) { let part = null; for (const [at, p] of rows) { if (at <= tick) part = p; else break; }
          const m = part && part[man]; const row = m ? { action: m.action, actionSince: m.actionSince, actionUntil: m.actionUntil, lineId: m.lineId ?? null, lineSince: m.lineSince, lineUntil: m.lineUntil } : { error: `no ${man} in the men's part` };
          const s = JSON.stringify(row); if (s !== last) { table.push({ fromTick: tick, frame: tick / 2, ...row }); last = s; } }
        out.salByFrameTick0to300 = table; out.menRows = rows.length; }
    } catch (e) { out.textError = String(e).slice(0, 200); }
    return out; }, { preset: PRESET, line: LINE, man: MAN });
  const readAll = () => page.evaluate((man) => {
    const i = window.vrPoker.info(), w = window.vrPoker.state(), m = w.men?.[man];
    const out = { infoPreset: i.preset, infoTake: i.take ?? null, mode: i.mode, worldPreset: w.preset, worldTick: w.tick,
      sal: m ? { action: m.action, variant: m.variant, actionSince: m.actionSince, actionUntil: m.actionUntil, lineId: m.lineId ?? null, lastLineId: m.lastLineId ?? null, lineSince: m.lineSince, lineUntil: m.lineUntil, temper: m.temper } : null,
      speaking: (w.talk?.speaking ?? []).map((s) => ({ lineId: s.lineId, speaker: s.speaker, what: s.what, startTick: s.startTick, endTick: s.endTick, cutTick: s.cutTick })) };
    let root = window.vrPokerWorld?.lights?.group; if (!root) { out.head = { error: "the page holds no vrPokerWorld.lights.group" }; return out; }
    while (root.parent) root = root.parent;
    const mount = root.getObjectByName("sal_head_mount"); if (!mount) { out.head = { error: "no sal_head_mount in the scene" }; return out; }
    let head = null, heads = 0; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 20) { head = o; heads += 1; } });
    if (!head) { out.head = { error: "no head mesh with shapes under sal_head_mount" }; return out; }
    const wts = {}; for (const [k, ix] of Object.entries(head.morphTargetDictionary)) { const v = head.morphTargetInfluences[ix]; if (Math.abs(v) > 1e-6) wts[k] = Number(v.toFixed(4)); }
    out.head = { mesh: head.name, headMeshesUnderTheMount: heads, shapes: Object.keys(head.morphTargetDictionary).length, holdsLowerRowShape: "sal_laughLowerRow" in head.morphTargetDictionary, holdsUpperLipShape: "sal_laughUpperLip" in head.morphTargetDictionary, weightsNotZero: Object.keys(wts).length, weights: wts };
    return out; }, MAN);
  print.soundAsksBeforeTheFrame = sound.length;
  print.frameFirst = await page.evaluate((f) => window.vrPoker.frame(f), FRAME);
  print.readFirst = await readAll();
  await wait(2500);
  print.soundAsksBeforeTheSecondCall = sound.length;
  print.frameSecond = await page.evaluate((f) => window.vrPoker.frame(f), FRAME);
  print.readSecond = await readAll();
  print.theTwoReadsTheSame = JSON.stringify(print.readFirst) === JSON.stringify(print.readSecond);
  print.headAsks = headAsks; print.headPaths = headPaths; print.sound = sound; print.notes = notes; print.consoleOnThePreset = all.filter((t) => /preset|not usable/i.test(t));
} catch (e) { code = 7; print.error = String(e && e.stack ? e.stack : e).slice(0, 1200); } finally { await close(); }
writeFileSync(`${OUT}/takeread.json`, JSON.stringify(print, null, 1) + "\n");
if (print.error) console.log(`THE READ FAILED: ${print.error}`);
console.log(`asked: preset ${PRESET}, line ${LINE}, frame ${FRAME}, tier ${TIER}, seed 1987, ${SIZE} x ${SIZE}; the head by route ${HEAD} (${body.length} B, sha256 ${sha})`);
console.log(`the page before the take: ${JSON.stringify(print.pageBefore)}`);
console.log(`the page's notes before the take (${(print.notesBeforeTheTake || []).length}): ${JSON.stringify((print.notesBeforeTheTake || []).slice(0, 8))}`);
const tk = print.take || {};
console.log(`the take: sha256 ${tk.sha256}, ticks ${tk.ticks}, bytes ${tk.bytes}, loaded ${JSON.stringify(tk.loaded)}; its text says preset ${tk.preset}, seed ${tk.seed}, startTick ${tk.startTick}, line ${tk.line}, autoplay ${tk.autoplay}; stand-ins ${JSON.stringify(tk.standIns)}${tk.textError ? `; TEXT NOT READ: ${tk.textError}` : ""}`);
console.log(`Sal by the take's own text, ticks 0 to 300 by twos, a row where he changes (${(tk.salByFrameTick0to300 || []).length} rows of ${tk.menRows} men's rows):`);
for (const r of tk.salByFrameTick0to300 || []) console.log(`  ${JSON.stringify(r)}`);
for (const [n, f, r] of [["first", print.frameFirst, print.readFirst], ["second", print.frameSecond, print.readSecond]]) {
  if (!r) continue;
  console.log(`frame ${FRAME}, the ${n} call: given ${JSON.stringify(f)}; info preset ${r.infoPreset}, world preset ${r.worldPreset}, mode ${r.mode}, world tick ${r.worldTick}`);
  console.log(`  Sal: ${JSON.stringify(r.sal)}`);
  console.log(`  speaking: ${JSON.stringify(r.speaking)}`);
  console.log(`  the head: ${JSON.stringify(r.head)}`);
}
console.log(`the two reads the same: ${print.theTwoReadsTheSame}; sound asks before the frame ${print.soundAsksBeforeTheFrame}, before the second call ${print.soundAsksBeforeTheSecondCall}, at the end ${sound.length}`);
const got = {}; for (const s of sound) got[s.answered] = (got[s.answered] || 0) + 1;
console.log(`sound asks by answer: ${JSON.stringify(got)}; of ${LINE}: ${JSON.stringify(sound.filter((s) => s.path.includes(`/${LINE}.json`)))}`);
console.log(`asks: the head file ${headAsks} (${[...new Set(headPaths)].join(", ")})`);
console.log(`the page's notes (warnings and errors, ${notes.length}): ${JSON.stringify(notes.slice(0, 10))}`);
console.log(`the console's lines that hold "preset" or "not usable" (${(print.consoleOnThePreset || []).length}): ${JSON.stringify((print.consoleOnThePreset || []).slice(0, 6))}`);
console.log(`the print: ${OUT}/takeread.json`);
process.exit(code);
