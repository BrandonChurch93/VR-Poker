#!/usr/bin/env python3
# mk_b7325.py (B7325 (2); WORDS_b7325.md pushed first; pushed before it runs): writes BY CONTENT (a) pdraw_b7325.mjs from fdraw_b7311.mjs: that drawer's
# own lines kept but its three head lines, the PARTS line (eight parts, not five) and the tail (the plain control, then ONE still with all eight flat
# pieces shown, each in its own colour; no stop on the control's bytes); (b) chain_b7325.sh from chain_b7311.sh: its lines kept but for the names. It starts nothing.
import os, hashlib
T = os.path.dirname(os.path.abspath(__file__)); h = lambda s: hashlib.sha256(s.encode()).hexdigest()[:16]
def swap(s, a, b, n=1): assert s.count(a) == n, (a, s.count(a)); return s.replace(a, b)
src = open(os.path.join(T, '..', 'b7311', 'fdraw_b7311.mjs')).read(); L = src.split('\n'); assert h(src) == '917242a00824a1e1', h(src)
ip = next(i for i, l in enumerate(L) if l.startswith('const PARTS = ')); i1 = next(i for i, l in enumerate(L) if l.startswith('  // ---- B7311: ONE cell')); i2 = next(i for i, l in enumerate(L) if l.startswith('  rec.atTheEnd = await readAt();'))
assert L[ip] == 'const PARTS = [[1, "upper teeth"], [2, "lower teeth"], [3, "tongue"], [4, "gums"], [5, "lining"]];' and L[0].startswith('// fdraw_b7311.mjs') and L[3].startswith('// ldraw_b7251.mjs') and 3 < ip < i1 < i2, (ip, i1, i2)
parts = 'const PARTS = [[0, "skin"], [1, "upper teeth"], [2, "lower teeth"], [3, "tongue"], [4, "gums"], [5, "lining"], [6, "hair"], [7, "brow"]];  // B7325: eight flat pieces, not five'
tail = r'''  // ---- B7325: ONE cell, two stills: the plain (the control), then all eight flat pieces shown at once, each in its own colour; frame 46 asked ONCE ----
  const FLAT = { 0: 0xff0000, 1: 0x00ff00, 2: 0x0000ff, 3: 0xff00ff, 4: 0xffff00, 5: 0x00ffff, 6: 0xffffff, 7: 0xff8000 }, CONTROL = { film: "cf80c7d9a17622e5", rough: "9da0ca59754e210a" }[TIER];
  const save = (name, url) => { const b = pngOf(url); writeFileSync(`${OUT}/${name}`, b); return sha256(b); };
  const paintAll = (eye, fov) => page.evaluate(({ eye, aim, fov, flat }) => { const k = window.__b6374, old = {}, shown = {}; let url = null, error = null;
    try { for (const [p, o] of Object.entries(k.over)) { o.morphTargetInfluences = k.head.morphTargetInfluences; old[p] = o.material.color.clone(); if (flat[p] !== undefined) { o.material.color.setHex(flat[p]); o.visible = true; shown[p] = o.material.color.getHexString(); } }
      window.vrPoker.setCamera(eye, aim, fov); url = window.vrPoker.still("eyes"); } catch (e) { error = String(e && e.stack ? e.stack : e).slice(0, 400); }
    finally { for (const [p, o] of Object.entries(k.over)) { o.visible = false; if (old[p]) o.material.color.copy(old[p]); } }
    return { url, error, pieces: Object.keys(k.over).length, shown, hiddenAndColoursBack: Object.entries(k.over).every(([p, o]) => !o.visible && old[p] && o.material.color.equals(old[p])), coloursAfter: Object.fromEntries(Object.entries(k.over).map(([p, o]) => [p, o.material.color.getHexString()])) }; }, { eye, aim: rec.setup.aim, fov, flat: FLAT });
  { const ts = Date.now(), pf = `${TIER}_f46_c1_seat.plain.png`;
    const ps = save(pf, await still(SEAT, 70, null)); console.log(`[${el()} s] c1_seat plain: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${ps.slice(0, 16)}; the control's ${CONTROL}: ${ps.slice(0, 16) === CONTROL} (no stop either way)`);
    rec.control = { file: `${OUT}/${pf}`, sha256: ps, wanted: CONTROL, theControlsBytes: ps.slice(0, 16) === CONTROL };
    const tl = Date.now(), qf = `${TIER}_f46_c1_seat.parts.png`, pw = await paintAll(SEAT, 70); if (!pw.url) throw new Error(`the painted still: ${pw.error}`);
    const qs = save(qf, pw.url); delete pw.url; console.log(`[${el()} s] c1_seat all parts flat: ${((Date.now() - tl) / 1000).toFixed(1)} s; sha256 ${qs.slice(0, 16)}; pieces ${pw.pieces}; shown ${JSON.stringify(pw.shown)}; hidden and colours back ${pw.hiddenAndColoursBack}; error ${pw.error || "none"}; triangles painted ${JSON.stringify(rec.setup.painted)}`);
    rec.painted = { file: `${OUT}/${qf}`, sha256: qs, read: pw, weightsAfter: await readHead() }; }'''.split('\n')
head = ['// pdraw_b7325.mjs (B7325 (2); WORDS_b7325.md pushed first; written by mk_b7325.py from fdraw_b7311.mjs by content). ONE page, ONE cell (the seat\'s own eye), two stills:',
        '// the plain (the control), then ONE still with the eight flat pieces (parts 0 to 7) shown at once, each in its own flat colour; pieces hidden and colours put back, and checked.',
        '// No point colour touched. Lays nothing; writes in --out alone. The lines below are fdraw_b7311.mjs\'s own but for the PARTS line and the tail.']
out = head + L[3:ip] + [parts] + L[ip + 1:i1] + tail + L[i2:]; text = '\n'.join(out); assert text.count('paintAll') == 2 and text.count('const PARTS = ') == 1 and 'COLOURS' not in text and 'STOPPED AFTER THE CONTROL' not in text
O = os.path.join(T, 'pdraw_b7325.mjs'); C = os.path.join(T, 'chain_b7325.sh'); assert not os.path.exists(O) and not os.path.exists(C), 'a file is there already'
s = open(os.path.join(T, '..', 'b7311', 'chain_b7311.sh')).read(); hs = h(s)
s = swap(s, "# chain_b7311.sh <check|tip|draw|back> (B7311 (3), (4); WORDS_b7311.md pushed first; chain_b7296.sh's lines but for the film page).", "# chain_b7325.sh <check|tip|draw|back> (B7325 (2); WORDS_b7325.md pushed first; written by mk_b7325.py from chain_b7311.sh by content: its lines but for the names).")
s = swap(s, "in /dev/shm/mi/b7311/stage_<stage>.out.", "in /dev/shm/mi/b7325/stage_<stage>.out.")
s = swap(s, "ONE film page, fdraw_b7311.mjs, three stills,", "ONE film page, pdraw_b7325.mjs, two stills,")
s = swap(s, "S=/dev/shm/mi/b7311;", "S=/dev/shm/mi/b7325;")
s = swap(s, "T=$W/pipeline/mouth/trials/b7311; D=$T/fdraw_b7311.mjs", "T=$W/pipeline/mouth/trials/b7325; D=$T/pdraw_b7325.mjs")
s = swap(s, "status --short pipeline/mouth/trials/b7311 ", "status --short pipeline/mouth/trials/b7325 pipeline/mouth/trials/b7311 ")
s = swap(s, 'bash -n "$T/chain_b7311.sh"', 'bash -n "$T/chain_b7325.sh"')
s = swap(s, "(sha256 $(sha $T/chain_b7311.sh | cut -c1-16))", "(sha256 $(sha $T/chain_b7325.sh | cut -c1-16))")
assert s.count('b7311') == 2 and 'onepage film $HF 29570caa9cfa7558 330;' in s, s.count('b7311')
open(O, 'w').write(text); open(C, 'w').write(s)
print(f"the source fdraw_b7311.mjs: {len(L)} lines, sha256 {h(src)}; kept as they stand {ip - 3 + i1 - ip - 1 + len(L) - i2} lines; the head new, 3 lines; the PARTS line new; the tail new, {len(tail)} lines")
print(f"written: {O}, {len(out)} lines, sha256 {h(text)}")
print(f"the source chain_b7311.sh: sha256 {hs}; 8 clauses changed; written: {C}, sha256 {h(s)}")
