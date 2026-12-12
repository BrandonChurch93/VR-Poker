#!/usr/bin/env python3
# mk_b7152.py (B7152 (4); WORDS_b7152.md pushed first): a maker. BY CONTENT it writes beside itself ldraw_b7152.mjs from b7138/kdraw_b7138.mjs
# (its lines 697 and 716 changed, three head lines set in) and chain_b7152.sh from b7138/chain_b7138.sh (names, folders, head words).
# It starts no page and reads no number.
# Its first run (out/mk_1.out) ended at its own assert, exit 1, nothing written: it asked that the word "halving" not stand in the old drawer, and
# it stands there (in other reads' words; not as a key under `outs`). The word is taken out of the assert. Nothing else changed.
# Its second run (out/mk_2.out) ended the same way at "d7": the old drawer's name dd7 holds it. That word is taken out too. Nothing else changed.
import hashlib, os
here = os.path.dirname(os.path.abspath(__file__)); sha = lambda s: hashlib.sha256(s.encode("utf-8")).hexdigest()[:16]; OLD = os.path.join(here, "..", "b7138")
def rep(s, a, b, k):
    assert s.count(a) == k, (a, s.count(a), k); return s.replace(a, b)
src = open(os.path.join(OLD, "kdraw_b7138.mjs"), encoding="utf-8").read(); L = src.split("\n")
for w in ("s4of", "ask7", "allFive", "base4"): assert w not in src, w
BIS = ('{ const s4of = (o) => (o && o.depth && o.depth.bySample ? o.depth.bySample[3].metresBeforeTheEye[4] : null), base4 = s4of(dr.out), rounds = []; '
    'const five = await page.evaluate(() => { const g = window.__b6374.head.geometry, ix = g.index, key = Object.keys(g.attributes).find((n) => /^_?part$/i.test(n)), pa = g.attributes[key], got = []; if (!ix || !pa) return null; '
    'for (let t = 0; 3 * t + 2 < ix.count; t++) if (Math.round(pa.getX(ix.getX(3 * t))) === 5 && Math.round(pa.getX(ix.getX(3 * t + 1))) === 5 && Math.round(pa.getX(ix.getX(3 * t + 2))) === 5) got.push(t); return got; }); '
    'const ask7 = async (lst, what) => { const t7 = Date.now(), d7 = await depthread(C.eye, C.fov, P.px, lst).catch((e) => ({ url: null, out: { error: `the read still\'s ask failed: ${String(e && e.stack ? e.stack : e).slice(0, 600)}` } })), v = s4of(d7.out), '
    'r = { what, count: lst.length, first: lst[0], last: lst[lst.length - 1], leftOut: d7.out.leftOut, kept: d7.out.kept, samples: d7.out.depth && d7.out.depth.bySample ? d7.out.depth.bySample.map((s) => s.metresBeforeTheEye[4]) : null, sample4: v, moved: v !== null && base4 !== null && v !== base4, '
    'theListWasSet: d7.out.theListWasSet, theListIsBack: d7.out.theListIsBack, seconds: (Date.now() - t7) / 1000, error: d7.out.error || d7.out.restoreError || null }; '
    'rounds.push(r); console.log(`[${el()} s] the halving, read ${rounds.length}: ${JSON.stringify(r)}`); return { r, d7 }; }; '
    'let cand = five || [], gone = [], named = null, alone = null, allFive = null, stop = null; if (base4 === null || cand.length < 2) stop = `no base (${base4}) or no part 5 (${cand.length})`; '
    'while (!stop && cand.length > 1 && (Date.now() - t0) / 1000 < 318) { const half = cand.slice(0, cand.length >> 1), { r } = await ask7(gone.concat(half), `the ${gone.length} set aside and the first ${half.length} of ${cand.length} candidates left out`); '
    'if (r.error || r.sample4 === null) { stop = `a read failed: ${r.error}`; break; } if (r.moved) cand = half; else { gone = gone.concat(half); cand = cand.slice(cand.length >> 1); } } '
    'if (!stop && cand.length > 1) stop = `the clock passed 318 s with ${cand.length} candidates left`; '
    'if (!stop) { named = cand[0]; const { r, d7 } = await ask7([named], `face ${named} alone left out`); alone = r; '
    'if (d7.url) { const b = pngOf(d7.url), file = `${base}.notri${named}.png`; writeFileSync(file, b); outs.push({ what: `triangle ${named} alone left out of the head\'s list (the depth read\'s own still)`, part: null, tri: named, file, sha256: sha256(b), theSameBytesAsThePlain: sha256(b) === ps }); } '
    'if (!r.moved && (Date.now() - t0) / 1000 < 322) allFive = (await ask7(five, `all ${five.length} triangles of part 5 left out`)).r; } '
    'outs.push({ what: "the halving over part 5\'s triangles: at each read the set aside and the first half of the candidates are left out; sample 4 moves, the writer is in that half; it does not, the half is set aside", part: null, tri: null, file: null, '
    'halving: { base4, trianglesOfPart5: five ? five.length : null, rounds, candidatesLeft: cand.length <= 8 ? cand : cand.length, setAside: gone.length, named, alone, allFive, stop }, listRead: await listOf7() }); '
    'console.log(`[${el()} s] the halving: named ${named}; alone moved ${alone ? alone.moved : null}; stop ${stop}`); }')
edits = [
    (697, "tris: [], reads: [[9586, 9690], []],", "tris: [], reads: [[]],"),
    (716, " const tw = Date.now(), wr = await watch(C.eye, C.fov, P.px).catch(", " " + BIS + " const tw = Date.now(), wr = await watch(C.eye, C.fov, P.px).catch("),
]
for no, a, b in edits:
    i = no - 1; assert L[i].count(a) == 1, (no, a, L[i].count(a)); L[i] = L[i].replace(a, b)
changed = [i + 1 for i, (a, b) in enumerate(zip(src.split("\n"), L)) if a != b]; assert changed == [697, 716], changed
HEAD = """// ldraw_b7152.mjs (B7152 (4); WORDS_b7152.md pushed first): kdraw_b7138.mjs, its lines as they stood, written by mk_b7152.py, with this alone:
//   the plan's first depth read is with none left out (the base); then the halving over part 5's triangles (the set aside and the first half of the
//   candidates left out at each read; one face alone at the last, its still kept); the list read back after. 2 of its lines changed: 697, 716."""
out = "\n".join([L[0]] + HEAD.split("\n") + L[1:]); open(os.path.join(here, "ldraw_b7152.mjs"), "w", encoding="utf-8").write(out)
print(f"ldraw_b7152.mjs: {out.count(chr(10)) + 1} lines ({len(L)} of kdraw_b7138.mjs, sha256 {sha(src)}; its lines changed {changed}, 3 head lines more), sha256 {sha(out)}")
ch = open(os.path.join(OLD, "chain_b7138.sh"), encoding="utf-8").read(); n0 = ch.count("\n")
ch = rep(ch, "pipeline/mouth/trials/b7138 pipeline/mouth/trials/b7118", "pipeline/mouth/trials/b7152 pipeline/mouth/trials/b7138 pipeline/mouth/trials/b7118", 1)
ch = rep(ch, "S=/dev/shm/mi/b7138;", "S=/dev/shm/mi/b7152;", 1); ch = rep(ch, "T=$W/pipeline/mouth/trials/b7138;", "T=$W/pipeline/mouth/trials/b7152;", 1); ch = rep(ch, "D=$T/kdraw_b7138.mjs", "D=$T/ldraw_b7152.mjs", 1)
ch = rep(ch, "# chain_b7138.sh <ps|check|draw> (WORDS_b7138.md pushed first;", "# chain_b7152.sh <ps|check|draw> (WORDS_b7152.md pushed first; B7152 (4): chain_b7138.sh by content, written by mk_b7152.py: names, folders; the plan is frame 20, c1, px (472, 535), the depth read with none out, then the halving over part 5's triangles (11 reads by forecast), the list read back; forecast 315 to 350 s; before it the words of chain_b7138.sh stand:", 1)
ch = ch.replace("kdraw_b7138.mjs", "ldraw_b7152.mjs").replace("$T/chain_b7138.sh", "$T/chain_b7152.sh").replace("/dev/shm/mi/b7138/stage_d_", "/dev/shm/mi/b7152/stage_d_")
assert ch.count("\n") == n0 and "/dev/shm/mi/b7138" not in ch and "kdraw_b7138.mjs" not in ch and ch.count("$T/chain_b7152.sh") >= 2 and "BOUND=360" in ch and "O=$S/draw;" in ch
open(os.path.join(here, "chain_b7152.sh"), "w", encoding="utf-8").write(ch); print(f"chain_b7152.sh: {n0} lines, sha256 {sha(ch)}; the places where b7138 is still named: {ch.count('b7138')}")
