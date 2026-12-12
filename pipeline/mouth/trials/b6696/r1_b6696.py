#!/usr/bin/env python3
# r1_b6696.py (B6696 (3), R1), by file, no page, no draw; WORDS_b6696.md pushed first. The bytes at the six px in b6374's painted and plain stills.
import json, hashlib, numpy as np
from PIL import Image
def say(s): print("r1_b6696.py | " + s)
J = json.load(open("/dev/shm/mi/b6374/draw/print.json"))
CELLS = [("c2_seat_r20", 504, 545, 5), ("c3_seat_l20", 497, 527, 5), ("c3_seat_l20", 502, 562, 5), ("c3_seat_l20", 528, 556, 2), ("c3_seat_l20", 529, 526, 1), ("c4_draws_seat", 540, 566, 2)]
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()
gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
def lin(v): v = np.asarray(v, float) / 255; return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
cache = {}
def ld(f, want):
    if f not in cache:
        im = Image.open(f); got = sha(f); a = np.asarray(im); alpha = a[..., 3] if a.ndim == 3 and a.shape[2] == 4 else None
        cache[f] = (np.asarray(im.convert("RGB")).astype(int), im.mode, got == want, got[:16], alpha)
    return cache[f]
def interior(R):
    I = R.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): I &= np.roll(np.roll(R, dy, 0), dx, 1)
    return I
tally = {"own": 0, "mix": 0, "plain": 0, "under_half": 0}
for n, (key, x, y, P) in enumerate(CELLS, 1):
    c = [c for c in J["cells"] if c["key"] == key][0]; A, modeA, okA, shA, alA = ld(c["plain"], c["plainSha256"]); p = c["parts"][str(P)]; B, modeB, okB, shB, alB = ld(p["file"], p["sha256"])
    say(f"CELL {n}: {key} px ({x}, {y}), the painted part {p['name']}. plain {shA} ({'the print\'s sha256' if okA else 'NOT the print\'s sha256'}, {modeA}, {A.shape[1]} x {A.shape[0]}); painted {shB} ({'the print\'s sha256' if okB else 'NOT the print\'s sha256'}, {modeB})")
    rule = (gm(B) >= 40) & ~(gm(A) >= 40); differ = np.abs(A - B).max(axis=2) > 0; I = interior(rule); src = p["name"]; Bref, Iref = B, I
    if int(I.sum()) < 10:
        q = c["parts"]["5"]; B5 = ld(q["file"], q["sha256"])[0]; Iref = interior((gm(B5) >= 40) & ~(gm(A) >= 40)); Bref = B5; src = "lining (the cell's own part has %d such px)" % int(I.sum())
    iy, ix = np.where(Iref); vals = Bref[iy, ix]
    if len(vals) == 0: say("  no px with all 8 neighbours passing in either still: no colour to set beside"); continue
    med = np.median(vals, axis=0); u, cnt = np.unique(vals, axis=0, return_counts=True); top = sorted(zip(cnt.tolist(), u.tolist()), reverse=True)[:4]
    k = int(np.argmin((ix - x) ** 2 + (iy - y) ** 2)); loc = Bref[iy[k], ix[k]]; ld_ = float(np.hypot(ix[k] - x, iy[k] - y))
    say(f"  the paint's own colour, from the {src} still: {len(vals)} px with all 8 neighbours passing; middle value {med.astype(int).tolist()}; least {vals.min(0).tolist()}, greatest {vals.max(0).tolist()}; the most met {top}; the nearest such px ({int(ix[k])}, {int(iy[k])}), {ld_:.1f} px off, holds {loc.tolist()}")
    a = A[y, x]; b = B[y, x]; d = b - a; near_own = bool((np.abs(b - med) <= 8).all()) or bool((np.abs(b - loc) <= 8).all())
    kind = "the same bytes as the plain" if not d.any() else ("the paint's own colour" if near_own else "a mix")
    tally["plain" if not d.any() else ("own" if near_own else "mix")] += 1
    la, lb, lp = lin(a), lin(b), lin(med); den = float(((lp - la) ** 2).sum()); t = float(((lb - la) * (lp - la)).sum() / den) if den > 0 else float("nan"); res = float(np.abs(lb - (la + t * (lp - la))).max())
    if kind == "a mix" and t < 0.5: tally["under_half"] += 1
    say(f"  AT THE PX: plain {a.tolist()} (G-R {int(a[1] - a[0])}, G-B {int(a[1] - a[2])}); painted {b.tolist()} (G-R {int(b[1] - b[0])}, G-B {int(b[1] - b[2])}); painted less plain {d.tolist()}; passes the count rule {bool(rule[y, x])}; alpha plain {None if alA is None else int(alA[y, x])}, painted {None if alB is None else int(alB[y, x])}")
    say(f"  IT HOLDS: {kind}. The rough share of paint between the plain's bytes and the paint's middle value, the display curve undone, the grade NOT undone: {t:.3f} (times 4: {4 * t:.2f}); what the share leaves unsaid, greatest of 3: {res:.4f} of 1")
    others = []
    for kk in sorted(c["parts"]):
        if int(kk) == P or not c["parts"][kk].get("file"): continue
        o = ld(c["parts"][kk]["file"], c["parts"][kk]["sha256"])[0][y, x]; others.append(f"{c['parts'][kk]['name']} {'the plain\'s bytes' if not (o - a).any() else o.tolist()}")
    say("  the other parts' stills at the px: " + "; ".join(others))
    say("  the 5 x 5 px about it in the painted still (# passes the rule, + differs from the plain and does not pass, . the plain's bytes), and painted less plain in G:")
    for yy in range(y - 2, y + 3):
        say("    y %4d  " % yy + "".join("#" if rule[yy, xx] else ("+" if differ[yy, xx] else ".") for xx in range(x - 2, x + 3)) + "   " + " ".join("%4d" % int(B[yy, xx, 1] - A[yy, xx, 1]) for xx in range(x - 2, x + 3)))
    say(f"  in the 7 x 7 about it: {int(rule[y - 3:y + 4, x - 3:x + 4].sum())} px pass the rule, {int(differ[y - 3:y + 4, x - 3:x + 4].sum())} differ from the plain; in the whole still {int(rule.sum())} pass, {int(differ.sum())} differ")
say(f"THE TALLY of six px: the paint's own colour {tally['own']}; a mix {tally['mix']}; the plain's bytes {tally['plain']}; of the mixes, a rough share of paint under one half {tally['under_half']}")
say(f"FORECAST (r1) said: own colour 0, a mix 6, share under one half in at least 4. {'HELD' if tally['own'] == 0 and tally['mix'] == 6 and tally['under_half'] >= 4 else 'FELL'}")
