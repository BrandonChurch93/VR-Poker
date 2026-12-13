#!/usr/bin/env python3
# mk_b7311.py (B7311 (3), (4); WORDS_b7311.md pushed first; pushed before it runs): writes fdraw_b7311.mjs from cdraw_b7296.mjs BY CONTENT: that drawer's
# own lines kept as they stand but its three head lines and its tail: TWO colours; after the plain still the bytes are set beside the control's and, on
# film, the drawer stops there if they differ (no colour drawn); the plain is not drawn again. It starts nothing.
import os, hashlib
T = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(T, '..', 'b7296', 'cdraw_b7296.mjs'); src = open(S).read(); L = src.split('\n')
assert hashlib.sha256(src.encode()).hexdigest()[:16] == '74c0240595f2a6a9', hashlib.sha256(src.encode()).hexdigest()[:16]
i1 = next(i for i, l in enumerate(L) if l.startswith('  // ---- B7296: ONE cell, five stills')); i2 = next(i for i, l in enumerate(L) if l.startswith('  rec.atTheEnd = await readAt();'))
assert L[i1 - 1].startswith('  const liftStill5 = ') and i2 == i1 + 9 and L[0].startswith('// cdraw_b7296.mjs') and L[3].startswith('// ldraw_b7251.mjs'), (i1, i2)  # set right after mk_1 fell on this clause (it had asked that line 4 be no comment; it is ldraw's own head line)
tail = r'''  // ---- B7311: ONE cell, three stills: the plain (the control), part 5 at two colours; frame 46 asked ONCE and directly; no plain again ----
  const COLOURS = [[63, 16, 16], [89, 22, 22]], CONTROL = { film: "cf80c7d9a17622e5", rough: "9da0ca59754e210a" }[TIER];
  const save = (name, url) => { const b = pngOf(url); writeFileSync(`${OUT}/${name}`, b); return sha256(b); };
  { const ts = Date.now(), pf = `${TIER}_f46_c1_seat.plain.png`;
    const ps = save(pf, await still(SEAT, 70, null)); console.log(`[${el()} s] c1_seat plain: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${ps.slice(0, 16)}; the control's ${CONTROL}: ${ps.slice(0, 16) === CONTROL}`);
    rec.control = { file: `${OUT}/${pf}`, sha256: ps, wanted: CONTROL, theControlsBytes: ps.slice(0, 16) === CONTROL };
    if (!rec.control.theControlsBytes) throw new Error(`STOPPED AFTER THE CONTROL: the plain still has ${ps.slice(0, 16)}, not ${CONTROL}; no colour is drawn`);
    for (const rgb of COLOURS) { const tl = Date.now(), lf = `${TIER}_f46_c1_seat.c${rgb.join("_")}.png`, lw = await liftStill5(SEAT, 70, rgb); if (!lw.url) throw new Error(`the still at ${rgb}: ${lw.error}; ${JSON.stringify(lw.attributes || null)}`);
      const ls = save(lf, lw.url); delete lw.url; console.log(`[${el()} s] c1_seat ${rgb.join(", ")}: ${((Date.now() - tl) / 1000).toFixed(1)} s; sha256 ${ls.slice(0, 16)}; points set ${lw.pointsSet}; set to ${JSON.stringify(lw.setTo)}; the colour back ${lw.theColourIsBack}; error ${lw.error || "none"}`);
      rec.cells.push({ key: `c1_seat ${rgb.join(" ")}`, frame: 46, what: "the seat's own eye (0, 1.20, 0.90), 70 degrees", eye: SEAT, fovDegrees: 70, metresToTheAim: dist(SEAT), plain: `${OUT}/${pf}`, plainSha256: ps, lift: `${OUT}/${lf}`, liftSha256: ls, liftTheSameBytesAsThePlain: ls === ps, liftRead: lw, weightsAfterTheLift: await readHead() }); } }'''.split('\n')
head = ['// fdraw_b7311.mjs (B7311 (3), (4); WORDS_b7311.md pushed first; written by mk_b7311.py from cdraw_b7296.mjs by content). ONE page, ONE cell (the seat\'s own eye),',
        '// three stills: the plain (the control; other bytes than the control\'s: the drawer stops there), part 5\'s points at 63, 16, 16 and at 89, 22, 22 (the page\'s own colour',
        '// array, for that still alone, put back and checked). No plain again. Lays nothing; writes in --out alone. The lines below are cdraw_b7296.mjs\'s own but for the tail.']
out = head + L[3:i1] + tail + L[i2:]; text = '\n'.join(out); assert text.count('liftStill5') == 2 and 'plain_again' not in text and 'CONTROL' in text and '36, 9, 9' not in text
O = os.path.join(T, 'fdraw_b7311.mjs'); assert not os.path.exists(O), 'the drawer is there already'
open(O, 'w').write(text); print(f"the source cdraw_b7296.mjs: {len(L)} lines, sha256 {hashlib.sha256(src.encode()).hexdigest()[:16]}; kept as they stand {i1 - 3 + len(L) - i2} lines; the head new, 3 lines; the tail new, {len(tail)} lines")
print(f"written: {O}, {len(out)} lines, sha256 {hashlib.sha256(text.encode()).hexdigest()[:16]}")
