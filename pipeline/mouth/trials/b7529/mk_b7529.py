#!/usr/bin/env python3
"""mk_b7529.py (B7529 (5); WORDS2_b7529.md pushed first; pushed before it runs; run ONCE). Writes fdraw_b7529.mjs from b7419/sdraw_b7419.mjs by content, with the program's read of
b7511/mdraw_b7511.mjs put in: sdraw's lines 4 on as they stand down to its stills; the still "frame 46 asked again" left out (three stills: as it stands, the shadow, back);
mdraw_b7511's listeners and program's read as they stand; the cell's line given the program's print. The head is whatever --head names (the chain names film's). Opens no page; starts nothing."""
import hashlib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'b7419', 'sdraw_b7419.mjs'); MSRC = os.path.join(HERE, '..', 'b7511', 'mdraw_b7511.mjs'); DST = os.path.join(HERE, 'fdraw_b7529.mjs')
def lines(p):
    b = open(p, 'rb').read(); L = b.decode().split('\n')
    if L[-1] == '': L.pop()
    return hashlib.sha256(b).hexdigest()[:16], L
s, L = lines(SRC); ms, M = lines(MSRC)
print(f"the source: sdraw_b7419.mjs, sha256 {s}, {len(L)} lines; the program's read from: mdraw_b7511.mjs, sha256 {ms}, {len(M)} lines")
if ms != 'bc6a12702a53f8a1': print("STOPPED: mdraw_b7511.mjs is not as pushed (bc6a12702a53f8a1)"); sys.exit(3)
if os.path.exists(DST): print("STOPPED: the drawer is written already"); sys.exit(6)
def at(X, start, what):
    hit = [i for i, x in enumerate(X) if x.startswith(start)]
    if len(hit) != 1: print(f"STOPPED: {what}: the line that starts '{start}' is found {len(hit)} times"); sys.exit(4)
    return hit[0]
i_save = at(L, '  const save =', 'sdraw'); i_one = at(L, '  const one =', 'sdraw'); i_on = at(L, '  rec.shadowOn =', 'sdraw'); i_off = at(L, '  rec.shadowOff =', 'sdraw'); i_end = at(L, '  rec.atTheEnd', 'sdraw')
h = at(M, '  rec.hook =', 'mdraw'); p = at(M, '  const prog =', 'mdraw'); o = at(M, '  const one =', 'mdraw')
if not (L[i_save - 1].lstrip().startswith('// ---- B7419') and i_save < i_one < i_on < i_off < i_end and h < p < o): print("STOPPED: the lines are not in the order they were read"); sys.exit(4)
head = ["// fdraw_b7529.mjs (B7529 (5); WORDS2_b7529.md pushed first; written by mk_b7529.py from sdraw_b7419.mjs by content, with mdraw_b7511.mjs's read of the head's program). ONE page of --tier rough,",
        "// ONE cell (the seat's own eye), three stills: as it stands; the shadow (the mark __b7419cast set, every head and eyeball mesh made to cast, frame 46 asked again); back (all put back, frame 46 asked again).",
        "// The head is the one --head names, given by route as bytes: the chain names FILM's head. Lays nothing; writes in --out alone. The lines below this one are sdraw_b7419.mjs's own down to the stills."]
new_one = ["  const one = async (key, file) => { const ts = Date.now(), s = save(file, await still(SEAT, 70, null)), l = await lights(), p = await prog(key); console.log(`[${el()} s] ${key}: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${s.slice(0, 16)}; ${JSON.stringify(l)}; the program: ${JSON.stringify(p)}`);",
           "    rec.cells.push({ key, frame: 46, what: \"the seat's own eye (0, 1.20, 0.90), 70 degrees\", eye: SEAT, fovDegrees: 70, file: `${OUT}/${file}`, sha256: s, after: l, program: p, weights: await readHead(), at: await readAt() }); return s; };"]
stills = ["  const s1 = await one(\"1 as it stands\", `${TIER}_f46_c1_seat.plain.png`);", L[i_on],
          "  const s2 = await one(\"2 the shadow\", `${TIER}_f46_c1_seat.shadow.png`);", L[i_off],
          "  const s3 = await one(\"3 back\", `${TIER}_f46_c1_seat.plain_again.png`);",
          "  rec.same = { still2AsStill1: s2 === s1, still3AsStill1: s3 === s1 }; console.log(`[${el()} s] the bytes: ${JSON.stringify(rec.same)}`);"]
out = head + L[3:i_save - 1] + ["  // ---- B7529: ONE cell, three stills: as it stands, the shadow, back; the head's program read after each ----"] + L[i_save:i_one] + M[h:p] + M[p:o] + new_one + stills + L[i_end:]
open(DST, 'w').write('\n'.join(out) + '\n')
print(f"written: fdraw_b7529.mjs, {len(out)} lines, sha256 {hashlib.sha256(open(DST, 'rb').read()).hexdigest()[:16]}")
print(f"of sdraw_b7419.mjs kept as they stand: {len(L[3:i_save - 1]) + len(L[i_save:i_one]) + 2 + len(L[i_end:])} lines; of mdraw_b7511.mjs kept as they stand: {len(M[h:o])}; new: {len(head) + 1 + len(new_one) + 4}; left out of sdraw: its head of 3, its one-line comment, its cell's 2 lines, its stills' {i_end - i_one - 2 - 2} lines")
print(f"the words 'asked again' as a still's name left: {sum(x.count('2 frame 46 asked again') for x in out)}; stills named: {sum(x.count('await one(') for x in out)}")
