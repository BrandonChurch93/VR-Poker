// The second measured choice of kit/14-FACES.md, section 7, "Which mouth", and the review sheets.
// This file reports numbers. It does not pick by taste: the rule of section 7 picks.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { decodeCurve } from "./lib/format.mjs";
import { HEADS, ROOT } from "./faces.mjs";

const WORK = "out/work/faces/choice";

function theLine(all, args) {
  if (args.row) return all.rows.find((r) => r.id === args.row);
  // the first voiced Sal line of the early pieces that has a lip closure and a lip-to-teeth sound in it
  const pieces = JSON.parse(fs.readFileSync(path.join(ROOT, all.config.talk.reviewSet), "utf8")).pieces.filter((p) => all.config.faces.earlyPieces.includes(p.key));
  for (const key of all.config.faces.earlyPieces) for (const id of (pieces.find((p) => p.key === key) || { ids: [] }).ids) {
    const row = all.rows.find((r) => r.id === id);
    if (row && row.speaker === "Sal" && row.kind === "line" && all.manifest.items[id] && /[mbp]/i.test(row.spoken) && /[fv]/i.test(row.spoken)) return row;
  }
  return null;
}

export async function choice(all, args, h) {
  const row = theLine(all, args);
  if (!row) throw new Error("no voiced Sal line of the early pieces was found; kit/14, section 7: the letters route is then used on silent timing and the choice is run again when a voiced line exists");
  const voice = h.voiceOf(all, row);
  if (!voice) throw new Error(`row ${row.id} has no voice`);
  const c = all.config.faces.checks, routes = all.config.faces.curveSources.candidates.map((x) => x.id);
  const table = [], full = {};
  let heads = null;
  for (const route of routes) {
    const dir = `${WORK}/${route}`;
    const model = route === "letters" ? null : h.modelCurves(all, row, voice);
    const made = h.makeRow(all, row, { route, model, voice });
    fs.mkdirSync(h.at(dir), { recursive: true });
    fs.writeFileSync(h.at(dir, `${row.id}.json`), made.text);
    const s = h.scoreRows(all, [row], { dir });
    const r = s.rows[0];
    heads = s.heads;
    const pass = { closures: r.closures.reached / r.closures.wanted >= c.closuresHitShareMin, lipToTeeth: r.lipToTeeth.reached / r.lipToTeeth.wanted >= c.lipToTeethHitShareMin, jaw: r.jaw.correlation >= c.jawLoudnessCorrelationMin, range: !r.pastTop };
    table.push({ route, timing: r.timing, timingChecked: r.timingChecked, closures: `${r.closures.reached} of ${r.closures.wanted}`, closuresShare: Math.round((r.closures.reached / r.closures.wanted) * 1000) / 1000, widestClosureMm: Math.max(...r.closures.list.map((x) => x.mm)), closuresIfLookedEarlier: `${r.closures.reachedIfLookedEarlier} of ${r.closures.wanted}`, lipToTeeth: `${r.lipToTeeth.reached} of ${r.lipToTeeth.wanted}`, lipToTeethShare: Math.round((r.lipToTeeth.reached / r.lipToTeeth.wanted) * 1000) / 1000, lipToTeethWithLipsShut: r.lipToTeeth.lipsAlsoShut, jawCorrelation: r.jaw.correlation, jawBestWithinAStep: r.jaw.bestWithinAStep, jawBestLagFrames: r.jaw.atLagFrames, jawBestWithin20Frames: r.jaw.bestWithin20Frames, jawBestWithin20LagFrames: r.jaw.at20LagFrames, chinDropMaxMm: r.jaw.chinDropMaxMm, lipGapMaxMm: r.lipGapMaxMm, topValue: r.topValue, pass, passesAll: Object.values(pass).every(Boolean), bytes: made.text.length });
    full[route] = { closures: r.closures.list, lipToTeeth: r.lipToTeeth.list, warnings: made.record.warnings };
  }
  const passing = table.filter((t) => t.passesAll).map((t) => t.route);
  const final = table.every((t) => t.timingChecked);
  const rule = passing.length === 0 ? "None passes the checks: by kit/14, section 7, the letters route is kept and worked on." : passing.length === 1 ? `Only ${passing[0]} passes every check.` : `${passing.join(", ")} pass every check; the checks do not part them. kit/14, section 7: fresh reviewers judge next (the sheets), then the winner makes every line.`;
  const soundRef = all.soundFrom ? `${all.soundFrom} at ${execFileSync("git", ["-C", all.soundRoot, "rev-parse", "--short", "HEAD"]).toString().trim()}` : "this checkout";
  const command = `npm run faces -- choice${args.row ? ` --row ${args.row}` : ""}${all.soundFrom ? ` --sound-from ${all.soundFrom}` : ""}${all.lookFrom ? ` --look-from ${all.lookFrom}` : ""}`;
  const record = {
    note: "MEASURED by the command below: the three candidates of faces.curveSources.candidates on one voiced Sal line, on Sal's head, scored on the mesh with no camera by faces.checks. No number here was judged by eye or ear. A score on timing that did not pass the check of kit/addenda/009, section 4, is not final.",
    command, row: row.id, spoken: row.spoken, piece: "an early piece (faces.earlyPieces)",
    timing: { from: table[0].timing, checked: table[0].timingChecked, readFrom: soundRef, state: voice.timing ? voice.timing.state : null, by: voice.timing ? voice.timing.by : null },
    final, head: heads.Sal, headFrom: all.lookFrom ? `${all.lookFrom} at ${execFileSync("git", ["-C", path.resolve(ROOT, all.lookFrom), "rev-parse", "--short", "HEAD"]).toString().trim()}` : "this checkout", checks: { closedGapShareOfOpen: c.closedGapShareOfOpen, closuresHitShareMin: c.closuresHitShareMin, lipToTeethHitShareMin: c.lipToTeethHitShareMin, jawLoudnessCorrelationMin: c.jawLoudnessCorrelationMin, maxShapeValue: c.maxShapeValue },
    howRead: {
      closure: "reached when the smallest gap between the lips at the middle of the mouth, inside the sound's own span widened by one step each side, is at or under closedGapShareOfOpen of the open gap (the gap with viseme_aa at 1)",
      lipToTeeth: "read on the mesh by HEIGHT ONLY: reached when, in the same kind of span, the top of the lower lip stands at or over the edge of the upper teeth by the same tolerance. It does not prove the lip touches the teeth; the point-to-point distance at each sound is in detail (pointDistanceMm) and the head's own numbers at rest and on viseme_FF are in head.lipToTeethPointToPointMm. Whether the head's F shape touches the teeth is the head's check. The owner's own reading: the kit gives no measure for it. On this head the lower lip is at the teeth's edge at rest too, so this measure mostly proves the jaw and lip were not dropped away on an F or a V",
      jaw: "the correlation, frame by frame over the whole line, of how far the chin point drops on the mesh with the loudness of the sound (40 ms windows); also the best one within a step either way",
      range: "the largest value of any curve in the file against maxShapeValue",
      sounds: "which sounds a line has and when: the pinned dictionary and the row's word timing, the same for all three candidates. The first sound of a word after a quiet starts mouthLead.seconds before the tool's time. For knowing only, each closure is also looked for in a span that starts mouthLead.seconds earlier (closuresIfLookedEarlier): a mouth made from the sound alone may shut the lips before the dictionary's time. That count is not the check",
      mouthLead: "nobody in the build has heard the line or watched the mouth move. kit/14, section 7 has the lead judged on Sal by reviewers who can watch with sound",
    },
    mouthLead: { seconds: all.data.style.mouthLead.seconds, quietSeconds: all.data.style.mouthLead.quietSeconds, reason: all.data.style.mouthLead.note },
    table, ruleOfSection7: rule, passing, detail: full,
  };
  const yes = (b) => (b ? "pass" : "FAIL");
  const md = [
    `| route | closures reached (min ${c.closuresHitShareMin}) | widest closure, mm (tolerance ${heads.Sal.openGapMm ? Math.round(heads.Sal.openGapMm * c.closedGapShareOfOpen * 100) / 100 : "?"}) | closures if looked for ${all.data.style.mouthLead.seconds} s earlier too (for knowing) | lip-to-teeth reached, by height on the mesh (min ${c.lipToTeethHitShareMin}) | of those with lips also shut | jaw against loudness (min ${c.jawLoudnessCorrelationMin}) | best within a step (lag, frames) | best within 20 frames (lag) | largest chin drop, mm | largest lip gap, mm | top value (max ${c.maxShapeValue}) | every check |`,
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...table.map((t) => `| ${t.route} | ${t.closures} = ${t.closuresShare} ${yes(t.pass.closures)} | ${t.widestClosureMm} | ${t.closuresIfLookedEarlier} | ${t.lipToTeeth} = ${t.lipToTeethShare} ${yes(t.pass.lipToTeeth)} | ${t.lipToTeethWithLipsShut} | ${t.jawCorrelation} ${yes(t.pass.jaw)} | ${t.jawBestWithinAStep} (${t.jawBestLagFrames}) | ${t.jawBestWithin20Frames} (${t.jawBestWithin20LagFrames}) | ${t.chinDropMaxMm} | ${t.lipGapMaxMm} | ${t.topValue} ${yes(t.pass.range)} | ${yes(t.passesAll)} |`),
  ].join("\n");
  record.tableAsText = md.split("\n");
  fs.mkdirSync(h.at("pipeline/faces/records"), { recursive: true });
  fs.writeFileSync(h.at("pipeline/faces/records/choice.json"), JSON.stringify(record, null, 1) + "\n");
  console.log(`Which mouth, MEASURED on row ${row.id} ("${row.spoken}"), Sal's head ${heads.Sal.file} (sha ${heads.Sal.sha}), open gap ${heads.Sal.openGapMm} mm.`);
  console.log(`Timing: ${record.timing.from}${record.timing.checked ? ` (passed the check; ${record.timing.state}, ${record.timing.by})` : " (NOT checked: this score is not final)"}, read from ${soundRef}.`);
  console.log(`The mouth leads the tool's start of a word after a quiet by ${all.data.style.mouthLead.seconds} s (style.json, mouthLead; nobody in the build has heard it).`);
  console.log(`Command: ${command}\n`);
  console.log(md);
  console.log(`\n${rule}`);
}

/** A sheet of stills of the head saying a line: one still a sound, the word and the sound under it. */
export async function sheet(all, args, h) {
  const row = all.rows.find((r) => r.id === args.row);
  if (!row) throw new Error("sheet: say the row: --row <id>");
  const headFile = (all.heads || HEADS)[row.speaker];
  if (!headFile || !fs.existsSync(h.at(headFile))) throw new Error(`sheet: no head for ${row.speaker} on this machine`);
  const blender = h.at(".tools/blender/blender");
  if (!fs.existsSync(blender)) throw new Error("sheet: Blender is not at .tools/blender/blender (the head's owner's command fetches it)");
  const routes = args.route ? [args.route] : all.config.faces.curveSources.candidates.map((x) => x.id);
  const letters = h.makeRow(all, row, { route: "letters" });
  const words = letters.record.words, hz = letters.file.hz, last = letters.file.frames - 1;
  // the same moments for every route: the middle of each sound, and the first and last frame
  const moments = [{ frame: 0, label: "(start)" }, ...letters.record.sounds.map((s) => ({ frame: Math.max(0, Math.min(last, Math.round(((s.start + s.end) / 2) * hz))), label: `${words[s.word].word}  [${s.sound.replace(/[0-9]/g, "")}]` })), { frame: last, label: "(end)" }];
  const size = Number(args.size || 320), cols = Number(args.cols || 7);
  for (const route of routes) {
    const fileAt = h.at(args.dir || `${WORK}/${route}`, `${row.id}.json`);
    if (!fs.existsSync(fileAt)) throw new Error(`sheet: ${path.relative(ROOT, fileAt)} is not there; run "npm run faces -- choice" first`);
    const file = JSON.parse(fs.readFileSync(fileAt, "utf8"));
    const curves = Object.entries(file.curves).map(([n, v]) => [n, decodeCurve(v, file.frames)]);
    const dir = h.at(`out/work/faces/sheets/${row.id}/${route}`);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const stills = moments.map((m, i) => ({ file: path.join(dir, `raw${String(i).padStart(3, "0")}.png`), shapes: Object.fromEntries(curves.map(([n, c]) => [n, c[m.frame]]).filter(([, v]) => v !== 0)) }));
    fs.writeFileSync(path.join(dir, "job.json"), JSON.stringify({ glb: h.at(headFile), size, samples: Number(args.samples || 16), stills }));
    execFileSync(blender, ["-b", "--python", h.at("pipeline/faces/sheet_frames.py"), "--", path.join(dir, "job.json")], { stdio: ["ignore", "ignore", "inherit"] });
    const font = ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/lato/Lato-Medium.ttf"].find((f) => fs.existsSync(f));
    moments.forEach((m, i) => {
      const one = path.join(dir, `t${i}a.txt`), two = path.join(dir, `t${i}b.txt`);
      fs.writeFileSync(one, m.label); fs.writeFileSync(two, `${(m.frame / hz).toFixed(2)} s, frame ${m.frame}`);
      const draw = (file, y) => `drawtext=${font ? `fontfile=${font}:` : ""}textfile=${file}:x=6:y=${y}:fontsize=16:fontcolor=black`;
      execFileSync("ffmpeg", ["-v", "error", "-y", "-i", stills[i].file, "-vf", `pad=${size}:${size + 46}:0:0:white,${draw(one, size + 4)},${draw(two, size + 24)}`, path.join(dir, `s${String(i).padStart(3, "0")}.png`)]);
    });
    const rowsOf = Math.ceil(moments.length / cols);
    // --to <folder>: where the sheet goes (a .jpg, small enough to commit beside the choice's record)
    const out = h.at(args.to || `out/work/faces/sheets/${row.id}`, `${row.id}.${route}.sheet.jpg`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "1", "-i", path.join(dir, "s%03d.png"), "-vf", `tile=${cols}x${rowsOf}:padding=4:margin=4:color=white`, "-frames:v", "1", "-q:v", "3", out]);
    console.log(`faces: sheet of ${moments.length} stills, route ${route}, timing ${file.timing.from}: ${path.relative(ROOT, out)}  (stills only: the motion was not watched)`);
  }
}
