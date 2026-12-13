#!/usr/bin/env python3
# mk_b7296.py (B7296 (3); WORDS_b7296.md pushed first; pushed before it runs): writes cdraw_b7296.mjs from ldraw_b7251.mjs BY CONTENT: that drawer's
# own lines kept as they stand; in the lift's line the colour is GIVEN (three bytes; the array's fourth left 255) and not taken from part 4's first
# point; a new tail of ONE cell and five stills (the plain, three colours, the plain again). It starts nothing.
import os, hashlib
T = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(T, '..', 'b7251', 'ldraw_b7251.mjs'); src = open(S).read(); L = src.split('\n')
assert hashlib.sha256(src.encode()).hexdigest()[:16] == os.environ.get('WANT', hashlib.sha256(src.encode()).hexdigest()[:16])
i0 = next(i for i, l in enumerate(L) if l.startswith('  const liftStill5 = ')); i1 = next(i for i, l in enumerate(L) if l.startswith('  // ---- B7251: two cells')); i2 = next(i for i, l in enumerate(L) if l.startswith('  rec.atTheEnd = await readAt();'))
assert i0 + 1 == i1 and i2 > i1, (i0, i1, i2)
def swap(s, a, b): assert s.count(a) == 1, (a, s.count(a)); return s.replace(a, b)
lift = L[i0]
lift = swap(lift, 'const liftStill5 = (eye, fov) => page.evaluate(({ eye, aim, fov }) => {', 'const liftStill5 = (eye, fov, rgb) => page.evaluate(({ eye, aim, fov, rgb }) => {')
lift = swap(lift, 'if (from < 0) return { url: null, error: "no point of part 4" }; const to = Array.from(old.subarray(n * from, n * from + n));',
            'if (ca.array.constructor.name !== "Uint8Array" || !ca.normalized || (n !== 3 && n !== 4)) return { url: null, error: "the colour array is not Uint8, normalized, of 3 or 4 a point" }; const to = n === 4 ? [rgb[0], rgb[1], rgb[2], 255] : [rgb[0], rgb[1], rgb[2]];')
lift = swap(lift, '}, { eye, aim: rec.setup.aim, fov });', '}, { eye, aim: rec.setup.aim, fov, rgb });')
tail = r'''  // ---- B7296: ONE cell, five stills: the plain, three colours of part 5, the plain again; frame 46 asked ONCE and directly ----
  const COLOURS = [[36, 9, 9], [63, 16, 16], [89, 22, 22]];
  const save = (name, url) => { const b = pngOf(url); writeFileSync(`${OUT}/${name}`, b); return sha256(b); };
  { const ts = Date.now(), pf = `${TIER}_f46_c1_seat.plain.png`;
    const ps = save(pf, await still(SEAT, 70, null)); console.log(`[${el()} s] c1_seat plain: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${ps.slice(0, 16)}`);
    for (const rgb of COLOURS) { const tl = Date.now(), lf = `${TIER}_f46_c1_seat.c${rgb.join("_")}.png`, lw = await liftStill5(SEAT, 70, rgb); if (!lw.url) throw new Error(`the still at ${rgb}: ${lw.error}; ${JSON.stringify(lw.attributes || null)}`);
      const ls = save(lf, lw.url); delete lw.url; console.log(`[${el()} s] c1_seat ${rgb.join(", ")}: ${((Date.now() - tl) / 1000).toFixed(1)} s; sha256 ${ls.slice(0, 16)}; points set ${lw.pointsSet}; set to ${JSON.stringify(lw.setTo)}; the colour back ${lw.theColourIsBack}; error ${lw.error || "none"}`);
      rec.cells.push({ key: `c1_seat ${rgb.join(" ")}`, frame: 46, what: "the seat's own eye (0, 1.20, 0.90), 70 degrees", eye: SEAT, fovDegrees: 70, metresToTheAim: dist(SEAT), plain: `${OUT}/${pf}`, plainSha256: ps, lift: `${OUT}/${lf}`, liftSha256: ls, liftTheSameBytesAsThePlain: ls === ps, liftRead: lw, weightsAfterTheLift: await readHead() }); } }
  { const ag = save(`${TIER}_f46_c1_seat.plain_again.png`, await still(SEAT, 70, null)); rec.plainAgain = { cell: "c1_seat", sha256: ag, theSameBytesAsThePlain: ag === rec.cells[0].plainSha256 }; console.log(`[${el()} s] c1_seat plain again: its bytes are the plain's: ${rec.plainAgain.theSameBytesAsThePlain}`); }'''.split('\n')
head = ['// cdraw_b7296.mjs (B7296 (3); WORDS_b7296.md pushed first; written by mk_b7296.py from ldraw_b7251.mjs by content). ONE page, ONE cell (the seat\'s own eye),',
        '// five stills: the plain, part 5\'s points at 36, 9, 9, at 63, 16, 16, at 89, 22, 22 (the page\'s own colour array, for that still alone, put back and checked), the plain again.',
        '// Lays nothing; writes in --out alone. The lines below this one are ldraw_b7251.mjs\'s own but for the lift\'s line and the tail.']
out = head + L[:i0] + [lift] + tail + L[i2:]; text = '\n'.join(out); assert text.count('liftStill5') == 2 and 'c5_draws_close' not in text and 'COLOURS' in text
O = os.path.join(T, 'cdraw_b7296.mjs'); assert not os.path.exists(O), 'the drawer is there already'
open(O, 'w').write(text); print(f"the source ldraw_b7251.mjs: {len(L)} lines, sha256 {hashlib.sha256(src.encode()).hexdigest()[:16]}; kept as they stand {i0 + len(L) - i2} lines; the lift's line changed in 3 clauses; the tail new, {len(tail)} lines")
print(f"written: {O}, {len(out)} lines, sha256 {hashlib.sha256(text.encode()).hexdigest()[:16]}")
