#!/usr/bin/env python3
# mk_b7251.py (B7251 (3); WORDS_b7251.md pushed first): writes ldraw_b7251.mjs from idraw_b7118.mjs BY CONTENT: that drawer's own lines for the
# page, the head, the read of the frame, the setup and aim, the plain still and the lift still, kept as they stand; three clauses changed (the tier
# from --tier, the head's route by the tier, the frames flag not wanted); the walk of frames, the plan and every read hook left out; a new tail of
# two cells and five stills. It starts nothing.
import sys, os, hashlib
T = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(T, '..', 'b7118', 'idraw_b7118.mjs'); L = open(S).read().split('\n'); ln = lambda a, b: L[a - 1:b]
def must(n, s): assert s in L[n - 1], (n, s, L[n - 1][:120])
must(117, 'import { createHash }'); must(120, 'pathToFileURL'); must(122, 'const argv'); must(124, '"frames"]'); must(129, 'TIER = "rough"'); must(150, '"**/vince-head.rough.glb*"'); must(166, 'holdsJawOpen) throw')
must(189, 'const readAt'); must(191, 'MAN);'); must(194, 'rec.setup = await'); must(222, 'the setup failed'); must(223, 'const still ='); must(228, 'const dist ='); must(690, 'const liftStill5 ='); must(741, '} catch (e) { code = 7;'); must(742, 'finally {')
head = ln(117, 166); head[124 - 117] = head[124 - 117].replace(', "pagelib", "frames"]', ', "pagelib", "tier"]'); head[129 - 117] = head[129 - 117].replace('TIER = "rough"', 'TIER = flag("tier")')
head[150 - 117] = head[150 - 117].replace('"**/vince-head.rough.glb*"', '`**/vince-head.${TIER}.glb*`'); head[126 - 117] = head[126 - 117].replace('const FRAMES = flag("frames").split(",").map(Number), ', 'const ')
assert 'flag("frames")' not in '\n'.join(head) and 'flag("tier")' in '\n'.join(head) and '${TIER}.glb' in '\n'.join(head)
lift = L[689]; cut = lift.index(' const PLAN = ['); lift = lift[:cut]; assert lift.rstrip().endswith('}, { eye, aim: rec.setup.aim, fov });')
tail = r'''  // ---- B7251: two cells, five stills; frame 46 asked ONCE and directly (no walk) ----
  const CELLS2 = [
    { key: "c1_seat", eye: SEAT, fov: 70, what: "the seat's own eye (0, 1.20, 0.90), 70 degrees" },
    { key: "c5_draws_close", eye: EYE, fov: closeFov, what: "the draws' eye (0, 1.25, 0.898), close 13.313 degrees" },
  ];
  const save = (name, url) => { const b = pngOf(url); writeFileSync(`${OUT}/${name}`, b); return sha256(b); };
  for (const C of CELLS2) { const ts = Date.now(), pf = `${TIER}_f46_${C.key}.plain.png`, lf = `${TIER}_f46_${C.key}.lift5.png`;
    const ps = save(pf, await still(C.eye, C.fov, null)); console.log(`[${el()} s] ${C.key} plain: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${ps.slice(0, 16)}`);
    const tl = Date.now(), lw = await liftStill5(C.eye, C.fov); if (!lw.url) throw new Error(`the lift still at ${C.key}: ${lw.error}; ${JSON.stringify(lw.attributes || null)}`);
    const ls = save(lf, lw.url); delete lw.url; console.log(`[${el()} s] ${C.key} lift: ${((Date.now() - tl) / 1000).toFixed(1)} s; sha256 ${ls.slice(0, 16)}; points set ${lw.pointsSet}; set to ${JSON.stringify(lw.setTo)}; the colour back ${lw.theColourIsBack}; error ${lw.error || "none"}`);
    rec.cells.push({ key: C.key, frame: 46, what: C.what, eye: C.eye, fovDegrees: Number(C.fov.toFixed(3)), metresToTheAim: dist(C.eye), plain: `${OUT}/${pf}`, plainSha256: ps, lift: `${OUT}/${lf}`, liftSha256: ls, liftTheSameBytesAsThePlain: ls === ps, liftRead: lw, weightsAfterTheLift: await readHead() }); }
  { const ag = save(`${TIER}_f46_c1_seat.plain_again.png`, await still(SEAT, 70, null)); rec.plainAgain = { cell: "c1_seat", sha256: ag, theSameBytesAsThePlain: ag === rec.cells[0].plainSha256 }; console.log(`[${el()} s] c1_seat plain again: its bytes are the plain's: ${rec.plainAgain.theSameBytesAsThePlain}`); }
  rec.atTheEnd = await readAt();
} catch (e) { code = 7; rec.error = String(e && e.stack ? e.stack : e).slice(0, 1500); }
finally { if (opened) { try { await opened.close(); } catch (e) { rec.closeError = String(e).slice(0, 200); } } }
rec.headAsks = heads; rec.sound = sound; rec.notes = notes; rec.seconds = Math.round((Date.now() - t0) / 1000);
rec.checks = { headAsks: heads.length, headSha256: rec.asked.headGiven.sha256.slice(0, 16), cells: rec.cells.length, coloursBack: rec.cells.every((c) => c.liftRead.theColourIsBack === true), plainAgainTheSame: rec.plainAgain ? rec.plainAgain.theSameBytesAsThePlain : null,
  soundAsks: sound.length, soundWithTheTipsBytes: sound.filter((s) => s.answered.startsWith("the tip's")).length, notesThatAreErrors: notes.filter((n) => n.startsWith("error")).length };
writeFileSync(`${OUT}/print_${TIER}.json`, JSON.stringify(rec, null, 1) + "\n");
if (rec.error) console.log(`THE PAGE FAILED: ${rec.error}`);
console.log(`== the lift's drawer, ${TIER}: ${rec.seconds} s; cells ${rec.cells.length}; the head given by route ${JSON.stringify(rec.asked.headGiven)}`);
console.log(`  the take: ${JSON.stringify(rec.take)}`);
console.log(`  the head: ${JSON.stringify(rec.head)}`);
console.log(`  frame given ${JSON.stringify(rec.frame)}; at the frame: ${JSON.stringify(rec.at)}; jawOpen ${rec.jawAt46}; at the end: ${JSON.stringify(rec.atTheEnd)}`);
console.log(`  the aim: ${JSON.stringify(rec.setup && rec.setup.aim)}; rows a part: ${JSON.stringify(rec.setup && rec.setup.rowsAPart)}`);
console.log(`  the cells: ${JSON.stringify(rec.cells.map((c) => ({ key: c.key, plain: c.plainSha256.slice(0, 16), lift: c.liftSha256.slice(0, 16), same: c.liftTheSameBytesAsThePlain, pointsSet: c.liftRead.pointsSet, setTo: c.liftRead.setTo, coloursOfPart5: c.liftRead.coloursOfPart5, back: c.liftRead.theColourIsBack })))}`);
console.log(`  checks: ${JSON.stringify(rec.checks)}`);
console.log(`  sound asks not answered with the tip's bytes: ${JSON.stringify(sound.filter((s) => !s.answered.startsWith("the tip's")).map((s) => s.path))}`);
console.log(`  the page's notes (${notes.length}): ${JSON.stringify(notes.slice(0, 8))}`);
console.log(`the print: ${OUT}/print_${TIER}.json`);
process.exit(code);
'''
mid = ['  // ---- B7251: frame 46 asked directly ----', '  rec.frame = await page.evaluate((f) => window.vrPoker.frame(f), 46);'] + ln(189, 191) + [
    '  rec.at = await readAt();',
    '  rec.jawAt46 = await page.evaluate(() => { const h = window.__b6374.head; return Number(h.morphTargetInfluences[h.morphTargetDictionary.jawOpen].toFixed(5)); });',
    '  console.log(`[${el()} s] frame 46 asked directly: ${JSON.stringify(rec.frame)}; action ${rec.at.action}, tick ${rec.at.worldTick}, tier ${rec.at.tier}; jawOpen ${rec.jawAt46} (the walk of b7118: 0.35537)`);',
    '  if (rec.at.action !== "laugh" || rec.at.worldTick !== 92) throw new Error(`at frame 46 by the direct ask the action is ${rec.at.action} at tick ${rec.at.worldTick}; not the laugh at tick 92; nothing is drawn`);',
    '  if (rec.at.tier !== TIER) throw new Error(`the page says tier ${rec.at.tier}; ${TIER} was asked; nothing is drawn`);']
top = ['// ldraw_b7251.mjs (B7251 (3); WORDS_b7251.md pushed first; written by mk_b7251.py from idraw_b7118.mjs by content). ONE page of --tier (rough or film),',
       '// Vince, night.first, C6.21, seed 1987, 1080 x 1080; frame 46 asked ONCE and directly; two cells (the seat\'s own eye at 70 degrees; the draws\' eye close,',
       '// 13.313 degrees); five stills: c1 plain, c1 lift, c5 plain, c5 lift, c1 plain again. The lift is b7118\'s own text: part 5\'s points take the colour of',
       '// part 4\'s first point in the page\'s own colour array for that still alone; the colour put back and checked. Lays nothing; writes in --out alone.',
       '//   node ldraw_b7251.mjs --pagelib <page.mjs> --tier <rough|film> --preset night.first --line C6.21 --head <file> --tipmap <file> --rootpublic <dir> --sound <dir> --out <dir>']
out = '\n'.join(top + head + mid + ln(194, 228) + [lift]) + '\n' + tail; D = os.path.join(T, 'ldraw_b7251.mjs'); open(D, 'w').write(out)
print(f"written: ldraw_b7251.mjs, {len(out.splitlines())} lines, {len(out)} B, sha256 {hashlib.sha256(out.encode()).hexdigest()[:16]}; from idraw_b7118.mjs sha256 {hashlib.sha256(open(S, 'rb').read()).hexdigest()[:16]}: lines 117 to 166, 189 to 191, 194 to 228, 690 (to its lift's end)")
