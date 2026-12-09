#!/usr/bin/env python3
# headsame.py: B5457 (2), ONE read, no build: is the head under the carried files (film e681627e, rough ad91a0d7) an older head than the placed one
# (film blob ce2108cb, rough b8de1b3f), or the same head in another order. By rest place: how many of the placed head's skin rows have a carried skin
# row within 0.01 mm, and the greatest distance of the rest; beside it the same for hair and brow, the stored colour, the normals and every shape of the
# rows that pair, and where the rows that do not pair lie. The placed pair's files are the copies in /dev/shm/mi/v79/in (their git blob ids are printed).
import sys, subprocess, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
NAMES = {0: "skin", 6: "hair", 7: "brow"}
def prim(g): return g["json"]["meshes"][g["head"]["node"]["mesh"]]["primitives"][0]
def col(g):
    c = g["acc"](prim(g)["attributes"]["COLOR_0"])[:, :3].astype(float); return c * (255 if c.max() <= 1.0 else 255 / 65535 if c.max() > 255 else 1)
for tier in ("film", "rough"):
    fp, fc = f"/dev/shm/mi/v79/in/vince-head.{tier}.glb", f"/dev/shm/mi/v79/VT90Rp/vince-head.{tier}.glb"
    print(f"== {tier}: the placed file, git blob {subprocess.run(['git', 'hash-object', fp], capture_output=True, text=True).stdout.strip()}; the carried file, sha256 {subprocess.run(['sha256sum', fc], capture_output=True, text=True).stdout[:16]}")
    gp, gc = M.load(fp), M.load(fc); hp, hc = gp["head"], gc["head"]; Pp, Pc = hp["P"] * 1000, hc["P"] * 1000; pp, pc = hp["part"], hc["part"]; Cp, Cc = col(gp), col(gc)
    Np, Nc = gp["acc"](prim(gp)["attributes"]["NORMAL"]).astype(float), gc["acc"](prim(gc)["attributes"]["NORMAL"]).astype(float)
    print(f"   rows: placed {len(pp)} ({', '.join(f'{NAMES.get(int(k), int(k))} {int((pp == k).sum())}' for k in np.unique(pp))}); carried {len(pc)} ({', '.join(f'{NAMES.get(int(k), int(k))} {int((pc == k).sum())}' for k in np.unique(pc))})")
    for k in (0, 6, 7):
        ip, ic = np.where(pp == k)[0], np.where(pc == k)[0]; d, j = cKDTree(Pc[ic]).query(Pp[ip]); near = d <= 0.01; d2, _ = cKDTree(Pp[ip]).query(Pc[ic])
        line = f"   {NAMES[k]}: of the placed head's {len(ip)} rows, {int(near.sum())} have a carried {NAMES[k]} row within 0.01 mm (within 0.0001 mm: {int((d <= 1e-4).sum())}); the rest {int((~near).sum())}" + (f", the greatest distance {d[~near].max():.3f} mm, the least {d[~near].min():.3f} mm" if (~near).any() else "") + f". Of the carried head's {len(ic)} rows, {int((d2 <= 0.01).sum())} have a placed row within 0.01 mm" + (f"; the rest {int((d2 > 0.01).sum())}, greatest {d2[d2 > 0.01].max():.3f} mm" if (d2 > 0.01).any() else "")
        print(line)
        # the pairs: where several carried rows stand at one place (doubled points), the one whose colour, normal and shapes are nearest is taken
        tp, tc = prim(gp).get("targets", []), prim(gc).get("targets", []); np_, nc_ = gp["json"]["meshes"][hp["node"]["mesh"]]["extras"]["targetNames"], gc["json"]["meshes"][hc["node"]["mesh"]]["extras"]["targetNames"]; both = [nm for nm in np_ if nm in nc_]
        Sp = np.stack([gp["acc"](tp[np_.index(nm)]["POSITION"]).astype(float) for nm in both], 1) * 1000; Sc = np.stack([gc["acc"](tc[nc_.index(nm)]["POSITION"]).astype(float) for nm in both], 1) * 1000
        dk, jk = cKDTree(Pc[ic]).query(Pp[ip], k=8, distance_upper_bound=0.01); a = ip[near]; cand = jk[near]; okc = np.isfinite(dk[near]); candr = ic[np.minimum(cand, len(ic) - 1)]
        dsh = np.abs(Sp[a][:, None] - Sc[candr]).max((2, 3)); dcl = np.abs(Cp[a][:, None] - Cc[candr]).max(2); dnr = np.abs(Np[a][:, None] - Nc[candr]).max(2); cost = np.where(okc, dsh * 1000 + dcl + dnr * 100, np.inf); best = cost.argmin(1); r_ = np.arange(len(a)); b = candr[r_, best]
        dsh, dcl, dnr = dsh[r_, best], dcl[r_, best], dnr[r_, best]; wi = int(dsh.argmax()); ws = int(np.abs(Sp[a[wi]] - Sc[b[wi]]).max(1).argmax())
        print(f"      the pairs ({len(a)}; rows with more than one carried row at their place {int((okc.sum(1) > 1).sum())}): onto {len(np.unique(b))} different carried rows; the same row number in both files {int((a == b).sum())}; stored colour differs by a level or more on {int((dcl >= 1).sum())}; the normal differs by 0.001 or more on {int((dnr >= 1e-3).sum())}; shapes held by both {len(both)} of {len(np_)} placed and {len(nc_)} carried; a shape differs by 0.001 mm or more on {int((dsh >= 1e-3).sum())} pairs, the greatest {dsh.max():.4f} mm" + (f" ({both[ws]})" if dsh.max() >= 1e-3 else ""))
        if (dcl >= 1).any(): q = a[dcl >= 1]; qb = b[dcl >= 1]; print(f"         the pairs whose stored colour differs: rest x {Pp[q, 0].min():+.1f}..{Pp[q, 0].max():+.1f}, y {Pp[q, 1].min():+.1f}..{Pp[q, 1].max():+.1f}, z {Pp[q, 2].min():+.1f}..{Pp[q, 2].max():+.1f} mm; placed colour middle ({', '.join(str(int(v)) for v in np.median(Cp[q], 0))}), carried ({', '.join(str(int(v)) for v in np.median(Cc[qb], 0))}); greatest difference {dcl.max():.0f} levels")
        if (dsh >= 1e-3).any(): q = a[dsh >= 1e-3]; print(f"         the pairs with a shape that differs: rest x {Pp[q, 0].min():+.1f}..{Pp[q, 0].max():+.1f}, y {Pp[q, 1].min():+.1f}..{Pp[q, 1].max():+.1f}, z {Pp[q, 2].min():+.1f}..{Pp[q, 2].max():+.1f} mm")
        if k == 0 and (~near).any():
            un = ip[~near]; T = hp["T"]; used_sk = np.unique(T[(pp[T] == 0).all(1)]); mxl = T[(pp[T] == 0).any(1) & (pp[T] == 5).any(1)]; loop = np.unique(mxl[pp[mxl] == 0]); mxo = T[(pp[T] == 0).any(1) & (np.isin(pp[T], (1, 2, 3, 4, 5))).any(1)]; hung = np.unique(mxo[pp[mxo] == 0])
            print(f"      the placed skin rows with no carried row at their place ({len(un)}): rest x {Pp[un, 0].min():+.1f}..{Pp[un, 0].max():+.1f}, y {Pp[un, 1].min():+.1f}..{Pp[un, 1].max():+.1f}, z {Pp[un, 2].min():+.1f}..{Pp[un, 2].max():+.1f} mm; in a triangle of skin alone {int(np.isin(un, used_sk).sum())}; in a triangle with a row of the placed mouth's inside {int(np.isin(un, hung).sum())}; on the placed loop {int(np.isin(un, loop).sum())}; in no triangle {int((~np.isin(un, np.unique(T))).sum())}")
