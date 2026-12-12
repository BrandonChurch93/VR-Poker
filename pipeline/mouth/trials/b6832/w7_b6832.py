#!/usr/bin/env python3
# w7_b6832.py (B6837 (1)): W7 by file from the stills on hand. No page, no draw, no lay. For each of the five px: the px and its 8 neighbours
# in the plain still and in the part's painted still. The count rule is read_b6374.py's, copied by content: a px is a part's where the
# painted still has G over R and over B by 40 or more and the plain still has not. It opens the stills for reading only.
import glob, hashlib, os
import numpy as np
from PIL import Image
def say(s): print("w7_b6832.py | " + s)
D2 = "/dev/shm/mi/b6803/draw2"; D20 = "/dev/shm/mi/b6777"
PN = {1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining"}
PXS = [("c2_seat_r20", 504, 545, 5, 46), ("c3_seat_l20", 497, 527, 5, 46), ("c3_seat_l20", 502, 562, 5, 46), ("c3_seat_l20", 528, 556, 2, 46), ("c1_seat", 472, 535, 5, 20)]
ld = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(int); gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]
luma = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]
def files(cell, fr):
    if fr == 46:
        base = f"{D2}/f46_{cell}"; return (base + ".png" if os.path.exists(base + ".png") else None), {k: f"{base}.part{k}.png" for k in PN if os.path.exists(f"{base}.part{k}.png")}
    pl = sorted(glob.glob(f"{D20}/**/f{fr}_{cell}.png", recursive=True)); out = {}
    for k in PN:
        g = sorted(glob.glob(f"{D20}/**/f{fr}_{cell}.part{k}.png", recursive=True))
        if g: out[k] = g[0]
    return (pl[0] if pl else None), out
tot = []
for cell, PX, PY, pc, fr in PXS:
    plain, parts = files(cell, fr)
    say(f"PX ({PX}, {PY}) at {cell.split('_')[0]}, frame {fr}, its part: {PN[pc]}")
    if plain is None or pc not in parts:
        say(f"  NOT FOUND on hand: plain still {plain}, the part's still {parts.get(pc)}; this px is NOT READ"); continue
    P = ld(plain); Q = ld(parts[pc]); H, Wd = P.shape[:2]
    say(f"  plain {plain} (sha {sha(plain)}), painted {parts[pc]} (sha {sha(parts[pc])}), {Wd} x {H}; parts' stills on hand for this cell: {sorted(parts)}")
    rule = (gm(Q) >= 40) & ~(gm(P) >= 40); dif = np.abs(P - Q).max(axis=2) > 0; anyrule = np.zeros((H, Wd), bool); anydif = np.zeros((H, Wd), bool)
    for k, fk in parts.items():
        Qk = ld(fk); anyrule |= (gm(Qk) >= 40) & ~(gm(P) >= 40); anydif |= np.abs(P - Qk).max(axis=2) > 0
    for yy in (PY - 1, PY, PY + 1):
        say("    " + " | ".join(f"({xx}, {yy}) plain {tuple(int(v) for v in P[yy, xx])} painted {tuple(int(v) for v in Q[yy, xx])} rule {'yes' if rule[yy, xx] else 'no'}" for xx in (PX - 1, PX, PX + 1)))
    nb = [(yy, xx) for yy in (PY - 1, PY, PY + 1) for xx in (PX - 1, PX, PX + 1) if (yy, xx) != (PY, PX)]
    c = lambda Mk: sum(int(Mk[yy, xx]) for yy, xx in nb)
    n_rule, n_any, n_dif, n_anydif = c(rule), c(anyrule), c(dif), c(anydif)
    say(f"  the px itself passes the rule: {'yes' if rule[PY, PX] else 'no'} (painted G over R and B by {int(gm(Q)[PY, PX])}; plain by {int(gm(P)[PY, PX])})")
    say(f"  of its 8 neighbours: pass the rule in the part's own still {n_rule}; pass it in any of the {len(parts)} parts' stills {n_any}; differ at all from the plain in the part's own still {n_dif}; in any part's still {n_anydif}")
    dlt = Q[PY, PX] - P[PY, PX]; qt = np.rint((3 * P[PY, PX] + np.array([0, 255, 0])) / 4).astype(int)
    say(f"  at the px, painted minus plain (r, g, b): {tuple(int(v) for v in dlt)}; a quarter of flat green over the plain, in the still's own bytes (STATED: not in linear light), would be {tuple(int(v) for v in qt)}; the painted px minus that: {tuple(int(v) for v in Q[PY, PX] - qt)}")
    N = np.array([P[yy, xx] for yy, xx in nb]); L = luma(N.astype(float)); lp = float(luma(P[PY, PX].astype(float)))
    say(f"  the plain still: the px {tuple(int(v) for v in P[PY, PX])}, luma {lp:.1f}; its 8 neighbours' mean {tuple(round(float(v), 1) for v in N.mean(axis=0))}, least {tuple(int(v) for v in N.min(axis=0))}, greatest {tuple(int(v) for v in N.max(axis=0))}, luma {float(L.min()):.1f} to {float(L.max()):.1f}; the px minus the mean {tuple(round(float(v), 1) for v in P[PY, PX] - N.mean(axis=0))}; the px's luma lies {'inside' if L.min() <= lp <= L.max() else 'OUTSIDE'} its neighbours' span")
    tot.append((PX, PY, bool(rule[PY, PX]), n_rule, n_any, n_dif, n_anydif))
say(f"OF {len(tot)} PX READ (of 5): the px passes the rule at {sum(t[2] for t in tot)}; with no neighbour passing the rule in the part's own still {sum(t[3] == 0 for t in tot)}; in any part's still {sum(t[4] == 0 for t in tot)}; "
    f"with no neighbour differing at all in the part's own still {sum(t[5] == 0 for t in tot)}; in any part's still {sum(t[6] == 0 for t in tot)}; neighbours differing in the part's own still, by px: {[t[5] for t in tot]}")
