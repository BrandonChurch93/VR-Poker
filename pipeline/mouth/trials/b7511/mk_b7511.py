#!/usr/bin/env python3
"""mk_b7511.py (B7511 (4); WORDS_b7511.md pushed first; pushed before it runs; run ONCE). Writes mdraw_b7511.mjs from b7493/mdraw_b7493.mjs by content:
its lines 4 to 103 and 137 to 155 as they stand (line 141's and 144's words kept); the head of 3 lines new; the tail (104 to 136) cut to ONE still, the control:
the listeners for the renderer and the program's read kept as they stand but for the two dead fields (keyHoldsB7493one, cacheKeyHoldsB7493one) dropped;
the mark's setter (setOne), still 2 and still 3 left out. No mark is set. It opens no page and starts nothing."""
import hashlib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'b7493', 'mdraw_b7493.mjs'); DST = os.path.join(HERE, 'mdraw_b7511.mjs')
b = open(SRC, 'rb').read(); s = hashlib.sha256(b).hexdigest()[:16]; L = b.decode().split('\n')
if L[-1] == '': L.pop()
print(f"the source: {SRC}, sha256 {s}, {len(L)} lines")
if s != '687362d1c64b2e13' or len(L) != 155: print("STOPPED: the source is not as pushed (687362d1c64b2e13, 155 lines)"); sys.exit(3)
if os.path.exists(DST): print("STOPPED: the drawer is written already"); sys.exit(6)
head = ["// mdraw_b7511.mjs (B7511 (3), (4); WORDS_b7511.md pushed first; written by mk_b7511.py from mdraw_b7493.mjs by content). ONE page of --tier film, ONE cell (the seat's own eye), ONE still:",
        "// the control. After it the head's drawn program is read (its number, whether it holds the block's mark, the number in the mix). No mark is set, no key changed, no material touched.",
        "// Lays nothing; writes in --out alone. The lines below this one are mdraw_b7493.mjs's own down to the listeners and the program's read; the tail is cut to one still."]
mid = L[3:103]; hook = L[104:110]; prog = L[110:123]; one = L[128:130]; end = L[136:155]
k1 = ' keyHoldsB7493one: /b7493one/.test(key),'; k2 = ' cacheKeyHoldsB7493one: /b7493one/.test(ck),'
n1 = sum(x.count(k1) for x in prog); n2 = sum(x.count(k2) for x in prog)
if n1 != 1 or n2 != 1: print(f"STOPPED: the two dead fields are not found once each ({n1}, {n2})"); sys.exit(4)
prog = [x.replace(k1, '').replace(k2, '') for x in prog]
ok = hook[0].lstrip().startswith('const save =') and hook[1].lstrip().startswith('rec.hook =') and prog[0].lstrip().startswith('const prog =') and one[0].lstrip().startswith('const one =') and L[123].lstrip().startswith('const setOne =') and end[0].lstrip().startswith('rec.atTheEnd')
if not ok: print("STOPPED: the lines are not where they were read"); sys.exit(4)
tail = ["  // ---- B7511: ONE cell, ONE still: the control; then the head's drawn program read ----"] + hook + prog + one + [
  "  const s1 = await one(\"1 the control\", `${TIER}_f46_c1_seat.plain.png`);",
  "  rec.same = { still1AsTheKeptFilmStillOfB7325: s1.slice(0, 16) === \"cf80c7d9a17622e5\" }; console.log(`[${el()} s] the bytes: ${JSON.stringify(rec.same)}`);"]
out = head + mid + tail + end
open(DST, 'w').write('\n'.join(out) + '\n')
print(f"written: {DST}, {len(out)} lines, sha256 {hashlib.sha256(open(DST, 'rb').read()).hexdigest()[:16]}")
print(f"lines of the source kept as they stand: {len(mid) + len(hook) + len(one) + len(end)}; kept but for a dead field dropped: {len(prog)} (2 of them changed); new: {len(head) + 3}; left out of the source: {155 - len(mid) - len(hook) - len(prog) - len(one) - len(end)}")
print(f"the letters b7493one left in the drawer: {sum(x.count('b7493one') for x in out)} (the mark's read alone: globalThis.__b7493one, never set here); setOne left: {sum(x.count('setOne') for x in out)}")
