#!/usr/bin/env python3
"""light100.py (WORDS_c2.md, pushed before this tool): the LIGHT groups left at the laugh's peak close on VT100f: triangles, the faces' directions against the
surround's, depth, and nearness to another part. No build, no draw, no bar."""
import sys, os, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/pale_laugh.py").read(); keep = sys.argv; exec(src[:src.index("def read(")]); sys.argv = keep
FILES["film"] = "/dev/shm/mi/vt100/VT100f/vince-head.film.glb"; a = Lay("film", "laugh"); a.F = np.asarray(Image.open(f"{LIT}/v100B_f13/vince_film_cam_laugh.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]; a.L = a.F @ WL
mark = p3mark(a.sh, a.L); lab, n = ndi.label(mark, structure=E8); sz = np.bincount(lab.ravel())[1:]; G0 = lab == 1 + int(sz.argmax()); mean = a.F[G0].mean(0); l2, _ = ndi.label((np.abs(a.F - mean).max(2) <= 30) | G0, structure=E8); ids = np.unique(l2[G0]); run = np.isin(l2, ids[ids > 0]); rd = ndi.binary_dilation(run, structure=E8)
linm = a.sh[:, :, 6] == 16; FL = flat(a); LS = lin(a.F) / np.maximum(FL / 255.0, 1e-6); nrm = np.cross(a.Pw[a.T[:, 1]] - a.Pw[a.T[:, 0]], a.Pw[a.T[:, 2]] - a.Pw[a.T[:, 0]]); nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
zc = a.zf.reshape(a.zf.shape[0] // S, S, a.zf.shape[1] // S, S).mean((1, 3)) if a.zf.shape == a.K.shape else None; dist, (iy, ix) = ndi.distance_transform_edt(linm, return_indices=True)
print(f"light100.py (WORDS_c2.md): VT100f 0dc70cf6, its draw v100B_f13, the laugh's peak close; pale px {int(mark.sum())}; the stick: group {int(G0.sum())} px mean {rgb(mean)}, run {int(run.sum())} px, left out with the px beside")
lab, ng = ndi.label(mark & ~rd, structure=E8); sz = np.bincount(lab.ravel())[1:]; print(f"1. pale px off the stick: {int((mark & ~rd).sum())} in {ng} groups; the greatest {int(sz.max())} px")
def wmean(tr, cnt): v = (nrm[tr] * cnt[:, None]).sum(0) / cnt.sum(); return v
for k in np.argsort(-sz) + 1:
    m = lab == k
    if m.sum() < 3: continue
    sur = ndi.binary_dilation(m, structure=E8, iterations=20) & linm & ~mark; rf = np.median(FL[m] @ WL) / np.median(FL[sur] @ WL); rs = np.median(LS[m] @ WL) / np.median(LS[sur] @ WL); kind_ = "PAINT" if rf >= 1.5 else "LIGHT"
    print(f"   {int(m.sum())} px at {where(m)}: the still's mean {rgb(a.F[m].mean(0))} (luminance middle {np.median(a.L[m]):.1f} against the surround's {np.median(a.L[sur]):.1f}, {np.median(a.L[m]) / np.median(a.L[sur]):.2f} times); flat {rf:.2f} times; the light's share {rs:.2f} times: {kind_}")
    if m.sum() < 5 or kind_ != "LIGHT": continue
    Mc = np.repeat(np.repeat(m, S, 0), S, 1); Sc = np.repeat(np.repeat(sur, S, 0), S, 1); tr, cnt = np.unique(a.tid[Mc], return_counts=True); st, sc = np.unique(a.tid[Sc], return_counts=True); gm, sm = wmean(tr, cnt), wmean(st, sc)
    ang = math.degrees(math.acos(np.clip(gm @ sm / (np.linalg.norm(gm) * np.linalg.norm(sm)), -1, 1)))
    for t, c in sorted(zip(tr, cnt), key=lambda q: -q[1]):
        rows = a.T[t]; print(f"      triangle {t} ({KN[a.kind[t]]}): {c} cells ({c / 16:.1f} px) of its {int((a.tid == t).sum())} seen; rows {rows.tolist()}; stored {', '.join(rgb(a.C[i]) for i in rows)}; at rest (middle) " + ", ".join(f"{q:.1f}" for q in a.R[rows].mean(0)) + f" mm; its face points " + ", ".join(f"{q:+.2f}" for q in nrm[t]) + f"; facing the eye {a.face[t]:.2f}")
    top = sorted(zip(st, sc), key=lambda q: -q[1])[:3]
    print(f"      the group's faces' mean direction (x, y up, z) " + ", ".join(f"{q:+.2f}" for q in gm) + f", facing the eye {(a.face[tr] * cnt).sum() / cnt.sum():.2f}; the surround's ({int(sur.sum())} px, {len(st)} triangles; the three greatest: " + "; ".join(f"{t} {c / 16:.0f} px points " + ", ".join(f"{q:+.2f}" for q in nrm[t]) for t, c in top) + ") " + ", ".join(f"{q:+.2f}" for q in sm) + f", facing the eye {(a.face[st] * sc).sum() / sc.sum():.2f}; the angle between the two mean directions {ang:.0f} degrees")
    shared = len(set(tr.tolist()) & set(st.tolist())); onown = int(np.isin(a.tid[Sc], tr).sum())
    print(f"      triangles of the group that also hold surround cells: {shared} of {len(tr)}; surround cells on the group's triangles {onown / 16:.1f} px of {int(sur.sum())}" + (f"; depth from the eye: the group {np.median(zc[m]):.1f} mm, the surround {np.median(zc[sur]):.1f} mm" if zc is not None else ""))
    dd = dist[m]; ny, nx = iy[m], ix[m]; near = np.bincount(a.sh[ny, nx][:, :6].argmax(1) if True else 0, minlength=8); nk = [f"{KN[q]} {near[q]}" for q in range(8) if near[q]]
    print(f"      px to the nearest px that is not all lining: least {dd.min():.1f}, middle {np.median(dd):.1f}, greatest {dd.max():.1f}; that px's greatest part other than lining: " + ", ".join(nk) + f"; of the group's px within 2 px of it {int((dd <= 2).sum())}")
    cause = "THE SHAPE (the faces point another way)" if ang >= 20 else ("THE STILL'S BLUR OF A PART BESIDE (likelier; not shown)" if np.median(dd) <= 2 else "UNKNOWN by these cuts"); print(f"      by the cuts of WORDS_c2.md (angle 20 degrees or more; else middle distance 2 px or under): {cause}")
print("the lamp's place is not read here: 'facing the lamp' is not printed")
# ADDED after the first run (light100.first.out), one addition, pushed before the rerun; nothing above is changed. Why: (i) the first print's depth line says "mm" on
# a number that is in metres (1.2 and 1.2): a wrong label, owned; the depth is printed here in mm. (ii) "the still's blur of a part beside" was called by nearness
# alone; here each such group's colour is read as the surround's lining mixed with the nearest part's own colour: if the three channels give one share, a mix fits.
print("==== ADDED: depth in mm, and each LIGHT group of 3 px or more as a mix of its surround and the part beside")
own = {k: np.median(a.F[a.sh[:, :, k] == 16], 0) for k in range(7) if (a.sh[:, :, k] == 16).sum() >= 30}; print("   the parts' own px, middle colour: " + "; ".join(f"{KN[k]} {rgb(q)}" for k, q in own.items()))
for k in np.argsort(-sz) + 1:
    m = lab == k
    if m.sum() < 3: continue
    sur = ndi.binary_dilation(m, structure=E8, iterations=20) & linm & ~mark; base = np.median(a.F[sur], 0); p = a.F[m].mean(0); ny, nx = iy[m], ix[m]; nk = int(np.bincount(a.sh[ny, nx][:, :6].argmax(1), minlength=8).argmax()); edge = a.F[ny, nx].mean(0)
    s = f"   {int(m.sum())} px at {where(m)}: mean {rgb(p)}, the surround's middle {rgb(base)}; the nearest not-all-lining px (mostly {KN[nk]}) read {rgb(edge)}"
    for nm, q in ((f"{KN[nk]}'s own colour", own.get(nk)), ("those nearest px' colour", edge)):
        if q is None: continue
        fr = (p - base) / np.where(np.abs(q - base) < 1, np.nan, q - base); s += f"; as a mix with {nm}: shares " + ", ".join(f"{x:.2f}" for x in fr) + f" (spread {np.nanmax(fr) - np.nanmin(fr):.2f})"
    if zc is not None: s += f"; depth from the eye: the group {np.median(zc[m]) * 1000:.1f} mm, the surround {np.median(zc[sur]) * 1000:.1f} mm"
    print(s)
