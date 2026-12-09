#!/usr/bin/env python3
"""scratch print: where rough's lower lip stands against film's at the left quarter of the laugh's opening, by the
files' points alone (no still drawn, nothing written).
   python3 -B scratch/lowlip_quarter_print.py <pair folder> <json with "world": the page's place of the head> <cam "fx,fy,fz,ax,ay,az,fov"> <the form row's record>          (run from pipeline/heads/vince/tripo)
The opening's form row (opening_form_row.py, lead's B4122 (2)) reads on the placed pair an outline of 62 px over 73 px
on film and 58 to 60 over 78 on rough (left quarter over middle 0.85 and 0.77; the copy 0.91); outline_points.py found
rough's lowest row 4 px over film's at the left quarter. This print asks where in the file that stands.
HOW: each tier is laid with the faces' own laugh (src/faces/live.ts LAUGH_MIX_BY_MAN.Vince of the merge 6ec74b97, hold
and pulse summed; the row's still is the page's at line C6.21, face laugh, and that the page lays just these weights
there is not read here: the still's own rows printed beside this print's are the check) and looked at twice: from the still's eye (at_still.proj, 1280 by 720, in px; the head's place is a dump's and is
STATED by it) and from straight ahead (in mm). The showing skin
(part 0 without extras.skinBehindTheLips; of it what stands no more than BACK mm behind the lips' line's hindmost
point, so the back of the head is not in it) is laid in cells of CELL mm (CELL px from the still's eye); the opening is the piece of cells no showing
skin covers that holds the place between the lips' two lines at the middle. Per column: its top (the upper lip's lower
edge), its lowest cell (the lower lip's upper edge) and the height between. The row's left quarter is 0.20 to 0.26 of
the DARK's width, which no print without a draw can tell; so from the still's eye this reads in the still's own columns
where the row's record says it read each tier (inThePictureItWasReadOn, with the cut's x of 400), and the record's top
and lowest rows are printed beside what this reads there, as a check of the print against the drawn still. From straight
ahead it reads at the same shares of the opening's width as those columns are from the still's eye. Medians; and at
each tenth of the opening's own width (lip's corner to corner, wider than the dark). Then, for rough's lower edge at the left quarter: the points of the showing skin that hold it
(the points of the triangles that stand right at the edge, one cell beyond it, in each of those columns; where two
triangles lie over each other there, the one nearest the eye), each with its way from rest by shape (mm up; under 0.15 mm left out),
and beside it the same shapes' way at film's point nearest to it at rest. Last, along the side of rough's triangle that
holds the lower edge there (between its two points furthest apart in x): rough's edge less film's edge column by column
(both in the still's own columns; from straight ahead in the file's own x), its median, its greatest and where."""
import json, subprocess, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
pair = sys.argv[1]; SPEC = json.load(open(sys.argv[2])); CAM = sys.argv[3]; REC = json.load(open(sys.argv[4])); CUT = (400, 330); MERGE = "6ec74b974c6ceaba3aa2c74bb70cccab3ba83b76"; CELL = 0.1; BACK = 30.0
src = subprocess.check_output(["git", "-C", HERE, "show", MERGE + ":src/faces/live.ts"]).decode(); blk = src[src.index("LAUGH_MIX_BY_MAN"):]; blk = blk[blk.index("  Vince: {"):]; blk = blk[:blk.index("\n  },") + 5]
LAUGH = {}
for ln in blk.split("\n"):
    ln = ln.split("//")[0].strip().rstrip(",")
    if ":" in ln and not ln.endswith("{"):
        k, v = ln.split(":"); LAUGH[k.strip()] = LAUGH.get(k.strip(), 0) + float(v)
LAUGH = {k: v for k, v in LAUGH.items() if v}
print("the faces' own laugh: %s" % json.dumps(LAUGH)); print("the head's place (the dump's \"world\", read from the page by page_weights.mjs; tick %s, line %s): %s" % (SPEC.get("state", {}).get("tick"), SPEC.get("state", {}).get("lineId"), json.dumps(SPEC["world"]))); print("cells of %.2f mm or px; the form row's record: %s (commit %s, %s)" % (CELL, sys.argv[4].split("/")[-1], REC["commit"], REC["changes"]))
def cover(Q, tri, x0, y0, nx, ny, CELL):
    M = np.zeros((ny, nx), bool)
    for a, b, c in Q[tri][:, :, :2]:
        lo = np.floor((np.minimum(np.minimum(a, b), c) - (x0, y0)) / CELL).astype(int); hi = np.ceil((np.maximum(np.maximum(a, b), c) - (x0, y0)) / CELL).astype(int)
        if hi[0] < 0 or hi[1] < 0 or lo[0] >= nx or lo[1] >= ny: continue
        lo = np.maximum(lo, 0); hi = np.minimum(hi, (nx - 1, ny - 1)); xs = x0 + (np.arange(lo[0], hi[0] + 1) + 0.5) * CELL; ys = y0 + (np.arange(lo[1], hi[1] + 1) + 0.5) * CELL; X, Y = np.meshgrid(xs, ys)
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-12: continue
        u = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d; v = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d
        M[lo[1]:hi[1] + 1, lo[0]:hi[0] + 1] |= (u >= -1e-9) & (v >= -1e-9) & (u + v <= 1 + 1e-9)
    return M
SH = {}
def read(view):
    out = {}; U = "mm" if view == "ahead" else "px"; C = CELL
    print("\n==== %s ====" % ("FROM STRAIGHT AHEAD, in mm of the head's file (rows: mm up in the file, + is up)" if view == "ahead" else "FROM THE STILL'S EYE (%s; the head's place of the dump %s), in px of 1280 by 720 (rows are written with a minus so that + is up)" % (CAM, sys.argv[2].split("/")[-1])))
    for tier in ("film", "rough"):
        g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); Qm = A.lay(g, LAUGH); R = g["P"] * 1000; part, tri = g["part"], g["tri"]
        if view == "ahead": Q = Qm * 1000
        else: p = A.proj(Qm, SPEC["world"], CAM); Q = np.stack([p[:, 0], -p[:, 1], -p[:, 2] * 1000], 1)
        show = (part == 0) & ~pt["sb"]; ts = tri[show[tri].all(1)]; L = Q[pt["line"]]; up = Q[pt["upLine"]]; lo = Q[pt["loLine"]]; pad = 8 if view == "ahead" else 14
        x0, x1 = L[:, 0].min() - pad, L[:, 0].max() + pad; y0, y1 = L[:, 1].min() - 3 * pad, L[:, 1].max() + 3 * pad; nx = int((x1 - x0) / C); ny = int((y1 - y0) / C)
        keep = (Q[ts][:, :, 0].max(1) > x0) & (Q[ts][:, :, 0].min(1) < x1) & (Q[ts][:, :, 1].max(1) > y0) & (Q[ts][:, :, 1].min(1) < y1) & (Q[ts][:, :, 2].min(1) > L[:, 2].min() - BACK); M = cover(Q, ts[keep], x0, y0, nx, ny, C)
        xm = (L[:, 0].min() + L[:, 0].max()) / 2; um = up[np.argmin(abs(up[:, 0] - xm))]; lm = lo[np.argmin(abs(lo[:, 0] - xm))]; seed = (int(((um[1] + lm[1]) / 2 - y0) / C), int((xm - x0) / C))
        free = ~M; piece = np.zeros_like(free); st = [seed]; assert free[seed], "the middle between the lines is covered"
        piece[seed] = True
        while st:
            r, c = st.pop()
            for rr, cc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= rr < ny and 0 <= cc < nx and free[rr, cc] and not piece[rr, cc]: piece[rr, cc] = True; st.append((rr, cc))
        cols = np.nonzero(piece.any(0))[0]; assert not piece[0].any() and not piece[-1].any() and not piece[:, 0].any() and not piece[:, -1].any(), "the opening runs out of the box"
        xs = x0 + (cols + 0.5) * C; top = np.array([y0 + (np.nonzero(piece[:, c])[0].max() + 1) * C for c in cols]); low = np.array([y0 + np.nonzero(piece[:, c])[0].min() * C for c in cols]); H = top - low
        wd = xs[-1] - xs[0] + C; sh = (xs - xs[0]) / (xs[-1] - xs[0]); rec = REC["tiers"][tier]["theOutline"]["inThePictureItWasReadOn"]
        if view == "eye":
            for k in ("leftQuarter", "middle"): SH[(tier, k)] = [float(np.interp(rec[k]["columns"][n] + CUT[0] + n, xs, sh)) for n in (0, 1)]
        qs, ms = SH[(tier, "leftQuarter")], SH[(tier, "middle")]; q = (sh >= qs[0]) & (sh <= qs[1]); m = (sh >= ms[0]) & (sh <= ms[1])
        print("\n%s: the opening: %.1f %s wide (x %.1f to %.1f), %.1f %s2; tallest %.2f %s at %.3f of the width" % (tier, wd, U, xs[0], xs[-1], piece.sum() * C * C, U, H.max(), U, sh[H.argmax()]))
        for nm, k, sel, ss in (("the row's left quarter", "leftQuarter", q, qs), ("the row's middle", "middle", m, ms)):
            print("  %s (x %.1f to %.1f, %.3f to %.3f of the opening's width): top %.2f, lowest %.2f, height %.2f %s%s" % (nm, xs[sel][0], xs[sel][-1], ss[0], ss[1], np.median(top[sel]), np.median(low[sel]), np.median(H[sel]), U, "" if view == "ahead" else "; the row's drawn still there: top %.1f, lowest %.1f, height %.1f px (this print less the still: top %+.1f, lowest %+.1f)" % (-(rec[k]["topRow"] + CUT[1]), -(rec[k]["lowestRow"] + CUT[1] + 1), rec[k]["lowestRow"] - rec[k]["topRow"] + 1, np.median(top[sel]) + rec[k]["topRow"] + CUT[1], np.median(low[sel]) + rec[k]["lowestRow"] + CUT[1] + 1)))
        print("  left quarter over middle %.3f" % (np.median(H[q]) / np.median(H[m])))
        ten = [(float(np.median(top[abs(sh - t) <= 0.03])), float(np.median(low[abs(sh - t) <= 0.03]))) for t in np.arange(1, 10) / 10]
        print("  at each tenth of the width, top / lowest / height %s (up is +): " % U + "; ".join("%.1f / %.1f / %.1f" % (a, b, a - b) for a, b in ten))
        out[tier] = dict(tk=ts[keep], C=C, g=g, pt=pt, Q=Q, Qm=Qm * 1000, R=R, show=show, xs=xs, sh=sh, top=top, low=low, H=H, q=q, m=m, ten=ten, wd=wd)
    f, r = out["film"], out["rough"]
    print("\nrough against film (rough less film, %s; + is up), each tier where the row read it:" % U)
    print("  the left quarter: top %+.2f, lowest %+.2f, height %+.2f" % (np.median(r["top"][r["q"]]) - np.median(f["top"][f["q"]]), np.median(r["low"][r["q"]]) - np.median(f["low"][f["q"]]), np.median(r["H"][r["q"]]) - np.median(f["H"][f["q"]])))
    print("  the middle: top %+.2f, lowest %+.2f, height %+.2f" % (np.median(r["top"][r["m"]]) - np.median(f["top"][f["m"]]), np.median(r["low"][r["m"]]) - np.median(f["low"][f["m"]]), np.median(r["H"][r["m"]]) - np.median(f["H"][f["m"]])))
    print("  at each tenth of each tier's own opening, top / lowest / height: " + "; ".join("%+.1f / %+.1f / %+.1f" % (a[0] - b[0], a[1] - b[1], (a[0] - a[1]) - (b[0] - b[1])) for a, b in zip(r["ten"], f["ten"])))
    print("  the width: film %.1f, rough %.1f %s" % (f["wd"], r["wd"], U))
    def holders(o, edge):
        Q, tk, C = o["Q"], o["tk"], o["C"]; e = np.median(o[edge][o["q"]]); A2, B2, C2 = Q[tk[:, 0]], Q[tk[:, 1]], Q[tk[:, 2]]; d = (B2[:, 0] - A2[:, 0]) * (C2[:, 1] - A2[:, 1]) - (C2[:, 0] - A2[:, 0]) * (B2[:, 1] - A2[:, 1]); ok = abs(d) > 1e-12; cnt = {}
        for x, y in zip(o["xs"][o["q"]], o[edge][o["q"]] + (C / 2 if edge == "top" else -C / 2)):
            u = ((x - A2[:, 0]) * (C2[:, 1] - A2[:, 1]) - (C2[:, 0] - A2[:, 0]) * (y - A2[:, 1])) / np.where(ok, d, 1); v = ((B2[:, 0] - A2[:, 0]) * (y - A2[:, 1]) - (x - A2[:, 0]) * (B2[:, 1] - A2[:, 1])) / np.where(ok, d, 1)
            hit = np.nonzero(ok & (u >= -1e-9) & (v >= -1e-9) & (u + v <= 1 + 1e-9))[0]
            if len(hit) == 0: continue
            dep = (1 - u[hit] - v[hit]) * A2[hit, 2] + u[hit] * B2[hit, 2] + v[hit] * C2[hit, 2]; t = int(hit[dep.argmax()]); cnt[t] = cnt.get(t, 0) + 1
        return cnt, e
    way = lambda o, i: {k: float(w * o["g"]["T"][k][i, 1] * 1000) for k, w in LAUGH.items() if k in o["g"]["T"]}
    for edge, nm in (("low", "the lower lip's upper edge"), ("top", "the upper lip's lower edge")):
        cnt, e = holders(r, edge); fl = np.nonzero(f["show"])[0]; n = int(r["q"].sum())
        print("\nrough, %s at the row's left quarter (%.2f %s): the triangles that stand at the edge in its %d columns, and their points:" % (nm, e, U, n))
        for t, k in sorted(cnt.items(), key=lambda kv: -kv[1]): print("  triangle of points %s: at the edge in %d of the %d columns" % (", ".join(str(int(i)) for i in r["tk"][t]), k, n))
        ids = []
        for t, k in sorted(cnt.items(), key=lambda kv: -kv[1]):
            for i in r["tk"][t]:
                if int(i) not in ids: ids.append(int(i))
        if edge == "low" and cnt:
            t = max(cnt, key=cnt.get); tp = sorted((int(i) for i in r["tk"][t]), key=lambda i: r["Q"][i, 0]); a, b = tp[0], tp[-1]; sel = (r["xs"] >= r["Q"][a, 0]) & (r["xs"] <= r["Q"][b, 0]); fx = np.interp(r["xs"][sel], f["xs"], f["low"]); dd = r["low"][sel] - fx
            print("  along the side of points %d and %d (%.1f %s of x, %.1f %s long; in the file %.2f mm long): rough's lower edge less film's: median %+.2f, greatest %+.2f %s at x %.1f (%.2f of the side's way from point %d), least %+.2f; columns where rough's edge stands over film's by more than %s: %d of %d" % (a, b, r["Q"][b, 0] - r["Q"][a, 0], U, float(np.linalg.norm(r["Q"][b, :2] - r["Q"][a, :2])), U, float(np.linalg.norm(r["Qm"][b] - r["Qm"][a])), np.median(dd), dd.max(), U, r["xs"][sel][dd.argmax()], (r["xs"][sel][dd.argmax()] - r["Q"][a, 0]) / (r["Q"][b, 0] - r["Q"][a, 0]), a, dd.min(), "1 mm" if view == "ahead" else "3 px", int((dd > (1 if view == "ahead" else 3)).sum()), len(dd)))
        for i in ids[:8]:
            j = fl[np.argmin(np.linalg.norm(f["R"][fl] - r["R"][i], axis=1))]; wr, wf = way(r, i), way(f, j); gi = r["pt"]["grp"][i]
            by = "; ".join("%s %+.2f (film %+.2f)" % (k, wr[k], wf.get(k, 0)) for k in wr if abs(wr[k]) >= 0.15 or abs(wf.get(k, 0)) >= 0.15)
            print("  point %d%s: %+.2f %s from the edge; in the laugh (%.1f, %.1f, %.1f) mm; at rest (%.1f, %.1f, %.1f); from rest %+.2f up, %+.2f forward, %+.2f to the picture's right" % (i, " (on the lower line)" if r["pt"]["loLine"][gi] else (" (on the upper line)" if r["pt"]["upLine"][gi] else ""), r["Q"][i, 1] - e, U, r["Qm"][i, 0], r["Qm"][i, 1], r["Qm"][i, 2], r["R"][i, 0], r["R"][i, 1], r["R"][i, 2], r["Qm"][i, 1] - r["R"][i, 1], r["Qm"][i, 2] - r["R"][i, 2], r["Qm"][i, 0] - r["R"][i, 0]))
            print("    film's point nearest it at rest: %d, %.2f mm off; in the laugh (%.1f, %.1f, %.1f); from rest %+.2f up, %+.2f forward, %+.2f right; rough less film in the laugh %+.2f mm up, %+.2f forward%s" % (j, np.linalg.norm(f["R"][j] - r["R"][i]), f["Qm"][j, 0], f["Qm"][j, 1], f["Qm"][j, 2], f["Qm"][j, 1] - f["R"][j, 1], f["Qm"][j, 2] - f["R"][j, 2], f["Qm"][j, 0] - f["R"][j, 0], r["Qm"][i, 1] - f["Qm"][j, 1], r["Qm"][i, 2] - f["Qm"][j, 2], "" if view == "ahead" else "; %+.2f px up in the still" % (r["Q"][i, 1] - f["Q"][j, 1])))
            print("    by shape, mm up: %s" % by)
read("eye"); read("ahead")
