#!/usr/bin/env python3
"""chin_line_print.py <pair x> <the chin's trial pair> <lit folder of pair x> <lit folder of the trial> <folder with
page_weights.mjs's laugh.film.json and laugh.rough.json>

A print, no picture, nothing written (lead's B4738 (3)): the thin pale line both readers of m368 found in the close
cells of the chin's trial alone, on both tiers: where it lies against the edge of the field in which chin_turn.py moved
points and turned stored normals, and which points, rows and texels it lies on.

THE STILLS: the lit folders are lip_crest_lit.sh's (<folder>/lit/vince_<tier>_cam_laugh.png and <folder>/paint/...), the
laugh's still from the close eye, 1280 by 720. Lum = 0.2126 R + 0.7152 G + 0.0722 B.
THE LINE, by the lead's bar ("no rise and fall of 10 Lum or more within 5 px under the lip"): a px of showing skin (the
paint's grey as lip_crest_lit.py reads it) under the mouth (x 400 to 880, y 540 to 700) is a LINE px when, down its own column, its Lum stands 10 or
more over a px above it and 10 or more over a px under it, the two no more than 5 px apart. Counted on pair x and on the
trial; the trial's that have no line px of pair x within 2 px are NEW; the new ones in joined groups (8 neighbours), the
groups of 6 px or more printed with their box, in the still's px and in the close cell's (the still's less 400, 330).
THE MESH UNDER IT: the trial's file laid with the weights the page laid at the still, set in the page's place, seen by
the still's eye (at_still.py); its showing skin's triangles drawn into a buffer of triangle numbers, nearest first. The
buffer is checked against the paint: the share of the paint's skin px in the box that the buffer also holds as skin.
For the new line px: the triangles under them and their points; for each point how far chin_turn.py moved it (z, mm)
and by how many degrees its stored normal was turned (both read from the two files, not from the recipe), how far it
stands under the lower lips' line at rest (mm) and from the lips' middle across (mm); the px by the kind of triangle
(all three points turned / some turned and some not: the field's edge / none turned), and by the spread of the turn
inside the triangle (greatest less least, degrees). The same shares for ALL skin px of the box that lie in the field,
so that the line's shares can be read against what chance would give.
THE EDGE OF THE FIELD: the turned points that share a triangle with a point not turned (the edge's points); for every
new line px the distance in px to the nearest edge's point as the still shows it, and the same for all skin px in the
box that lie within 40 px of an edge's point.
THE TEXELS: each new line px's place in the file's pictures (UV by the triangle's weights): the box of texels in the
colour picture and in the normals' picture; and the triangles under the line that stand on a seam of the UV.
THE STRIP: down the column of the largest group's middle, Lum of pair x and of the trial, 10 px over to 10 px under;
the triangle under each px; how far the stored normal looks up there in both files; the colour picture's and the
normals' picture's texel under each px (so that a line that stands in a picture, in the stored normals or in neither
can be told apart).
"""
import io, json, os, struct, sys, numpy as np
from PIL import Image
from scipy import ndimage
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
px_, pt_, litx, litt, dumps = sys.argv[1:6]; W, H, BOX = 1280, 720, (400, 540, 880, 700); CELL0 = (400, 330)
lum = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(float) @ np.array([0.2126, 0.7152, 0.0722])
PICS = {}
def extra(f):
    raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; mesh = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]; pr = mesh["primitives"][0]
    def acc(i):
        ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = {"VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; assert ac["componentType"] == 5126 and not bv.get("byteStride")
        return np.frombuffer(raw, "<f4", ac["count"] * w, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, w).astype(float)
    mat = G["materials"][pr["material"]]; size = {}
    for name, t in (("colour", mat["pbrMetallicRoughness"].get("baseColorTexture")), ("normals", mat.get("normalTexture"))):
        if t: im = G["images"][G["textures"][t["index"]]["source"]]; bv = G["bufferViews"][im["bufferView"]]; o = b0 + bv.get("byteOffset", 0); pic = Image.open(io.BytesIO(raw[o:o + bv["byteLength"]])).convert("RGB"); size[name] = pic.size; PICS[(f, name)] = np.asarray(pic).astype(float)
    return acc(pr["attributes"]["NORMAL"]), acc(pr["attributes"]["TEXCOORD_0"]), size
def ridge(L, mask):
    out = np.zeros(L.shape, bool)
    for up in range(1, 5):
        for dn in range(1, 6 - up):
            a = np.full(L.shape, np.inf); a[up:] = L[:-up]; b = np.full(L.shape, np.inf); b[:-dn] = L[dn:]; out |= (L - a >= 10) & (L - b >= 10)
    box = np.zeros(L.shape, bool); box[BOX[1]:BOX[3], BOX[0]:BOX[2]] = True; return out & mask & box
for tier in ("film", "rough"):
    print("== %s ==" % tier); gx, gt = LT.load("%s/vince-head.%s.glb" % (px_, tier)), LT.load("%s/vince-head.%s.glb" % (pt_, tier)); Nx, UVx, _ = extra("%s/vince-head.%s.glb" % (px_, tier)); Nt, UV, size = extra("%s/vince-head.%s.glb" % (pt_, tier))
    Lx, Lt = lum("%s/lit/vince_%s_cam_laugh.png" % (litx, tier)), lum("%s/lit/vince_%s_cam_laugh.png" % (litt, tier)); paint = np.asarray(Image.open("%s/paint/vince_%s_cam_laugh.png" % (litt, tier)).convert("RGB")).astype(int); r_, g_, b_ = paint[:, :, 0], paint[:, :, 1], paint[:, :, 2]; skin = (abs(r_ - g_) < 44) & (abs(g_ - b_) < 16) & (r_ > 150) & (r_ < 236) & (g_ < 215)
    rx, rt = ridge(Lx, skin), ridge(Lt, skin); new = rt & ~ndimage.binary_dilation(rx, np.ones((5, 5), bool)); lab, n = ndimage.label(new, np.ones((3, 3), int)); sizes = ndimage.sum(new, lab, range(1, n + 1)) if n else []
    groups = sorted([(int(s), i + 1) for i, s in enumerate(sizes) if s >= 6], reverse=True); keep = np.isin(lab, [i for _, i in groups])
    print("line px (rise and fall of 10 Lum or more within 5 px) on showing skin in the box x %d-%d y %d-%d: pair x %d, the trial %d; the trial's with none of pair x's within 2 px (NEW): %d, in %d groups, %d of them of 6 px or more holding %d px" % (BOX[0], BOX[2], BOX[1], BOX[3], rx.sum(), rt.sum(), new.sum(), n, len(groups), keep.sum()))
    for s, i in groups[:12]:
        ys, xs = np.nonzero(lab == i); print("   group of %d px: still x %d-%d y %d-%d; the close cell's x %d-%d y %d-%d; greatest Lum of the trial there %.0f, pair x's at the same px %.0f" % (s, xs.min(), xs.max(), ys.min(), ys.max(), xs.min() - CELL0[0], xs.max() - CELL0[0], ys.min() - CELL0[1], ys.max() - CELL0[1], Lt[lab == i].max(), Lx[lab == i][np.argmax(Lt[lab == i])]))
    # the mesh under the still
    d = json.load(open("%s/laugh.%s.json" % (dumps, tier))); pt = A.parts(gt); part, tri = gt["part"], gt["tri"]; show = (part == 0) & ~pt["sb"]; S = A.proj(A.lay(gt, d["shapes"]), d["world"], d["cam"], W, H)
    ts = np.nonzero(show[tri].all(1))[0]; X, Y, Z = S[:, 0], S[:, 1], S[:, 2]; ids = np.full((H, W), -1, int); depth = np.full((H, W), np.inf); bary = np.zeros((H, W, 3))
    for t in ts:
        a, b, c = tri[t]; x0 = max(int(np.floor(min(X[a], X[b], X[c]))), BOX[0] - 60); x1 = min(int(np.ceil(max(X[a], X[b], X[c]))), BOX[2] + 60); y0 = max(int(np.floor(min(Y[a], Y[b], Y[c]))), BOX[1] - 60); y1 = min(int(np.ceil(max(Y[a], Y[b], Y[c]))), BOX[3] + 19)
        if x1 < x0 or y1 < y0: continue
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: continue
        gy, gx_ = np.mgrid[y0:y1 + 1, x0:x1 + 1]; cx, cy = gx_ + 0.5, gy + 0.5; la = ((Y[b] - Y[c]) * (cx - X[c]) + (X[c] - X[b]) * (cy - Y[c])) / den; lb = ((Y[c] - Y[a]) * (cx - X[c]) + (X[a] - X[c]) * (cy - Y[c])) / den; lc = 1 - la - lb
        z = la * Z[a] + lb * Z[b] + lc * Z[c]; sub = depth[y0:y1 + 1, x0:x1 + 1]; m = (la >= -1e-9) & (lb >= -1e-9) & (lc >= -1e-9) & (z < sub); sub[m] = z[m]; ids[y0:y1 + 1, x0:x1 + 1][m] = t; bary[y0:y1 + 1, x0:x1 + 1][m] = np.stack([la, lb, lc], -1)[m]
    box = np.zeros((H, W), bool); box[BOX[1]:BOX[3], BOX[0]:BOX[2]] = True; ps = skin & box; print("the buffer against the paint: of the paint's %d skin px in the box the buffer holds %d as skin (%.3f); of the buffer's %d skin px in the box the paint holds %d" % (ps.sum(), (ps & (ids >= 0)).sum(), (ps & (ids >= 0)).sum() / max(ps.sum(), 1), ((ids >= 0) & box).sum(), (ps & (ids >= 0)).sum()))
    # the field, read from the two files
    dz = (gt["P"][:, 2] - gx["P"][:, 2]) * 1000; moved = np.abs(gt["P"] - gx["P"]).max(1) > 0; turn = np.degrees(np.arccos(np.clip((Nx * Nt).sum(1) / np.maximum(np.linalg.norm(Nx, axis=1) * np.linalg.norm(Nt, axis=1), 1e-12), -1, 1))); turned = np.abs(Nx - Nt).max(1) > 0
    Q = gx["P"] * 1000; line = Q[pt["line"]]; midx = (line[:, 0].min() + line[:, 0].max()) / 2; lo = Q[pt["loLine"]]; lo = lo[np.argsort(lo[:, 0])]; under = np.interp(Q[:, 0], lo[:, 0], lo[:, 1]) - Q[:, 1]; across = Q[:, 0] - midx
    T3 = turned[tri]; kind = np.where(T3.all(1), 2, np.where(T3.any(1), 1, 0)); spread = turn[tri].max(1) - turn[tri].min(1); M3 = moved[tri]; kindm = np.where(M3.all(1), 2, np.where(M3.any(1), 1, 0))
    print("the field as the two files hold it: points moved %d (z from %.3f to %.3f mm), stored normals turned %d (up to %.2f degrees); moved points stand %.1f to %.1f mm under the lower lips' line at rest and %.1f to %.1f mm across from the middle; turned ones %.1f to %.1f mm under" % (moved.sum(), dz[moved].min(), dz[moved].max(), turned.sum(), turn.max(), under[moved].min(), under[moved].max(), across[moved].min(), across[moved].max(), under[turned].min(), under[turned].max()))
    ep = np.zeros(len(part), bool); ep[np.unique(tri[ts][kind[ts] == 1])] = True; ep &= turned; ex, ey = X[ep], Y[ep]; print("the field's edge: %d triangles of showing skin hold turned and unturned points; %d turned points on them (the edge's points), in the still x %.0f-%.0f y %.0f-%.0f" % ((kind[ts] == 1).sum(), ep.sum(), ex.min(), ex.max(), ey.min(), ey.max()))
    from scipy.spatial import cKDTree
    kd = cKDTree(np.stack([ex, ey], 1)); yy, xx = np.nonzero(ps & (ids >= 0)); dist = kd.query(np.stack([xx + 0.5, yy + 0.5], 1))[0]; dmap = np.full((H, W), np.inf); dmap[yy, xx] = dist
    def shares(mask, name):
        m = mask & (ids >= 0); t = ids[m]; n_ = max(int(m.sum()), 1)
        if not m.sum(): print("   %s: no px on the buffer's skin" % name); return
        print("   %s: %d px on %d triangles; by the turn of the triangle's points: all three %.3f, some and not others (the edge) %.3f, none %.3f; by the move: all three %.3f, some %.3f, none %.3f; the turn's spread inside the triangle, degrees: median %.2f, greatest %.2f; px to the nearest edge's point: median %.1f, least %.1f, greatest %.1f, within 3 px %.3f" % (name, m.sum(), len(np.unique(t)), (kind[t] == 2).sum() / n_, (kind[t] == 1).sum() / n_, (kind[t] == 0).sum() / n_, (kindm[t] == 2).sum() / n_, (kindm[t] == 1).sum() / n_, (kindm[t] == 0).sum() / n_, np.median(spread[t]), spread[t].max(), np.median(dmap[m]), dmap[m].min(), dmap[m].max(), (dmap[m] <= 3).mean()))
    shares(keep, "the NEW line px in groups of 6 or more"); shares(new, "all NEW line px"); near = ps & (dmap <= 40); shares(near, "ALL skin px of the box within 40 px of an edge's point (what chance gives)"); shares(ps & np.isin(ids, np.nonzero(kind > 0)[0]), "ALL skin px of the box on a triangle with a turned point")
    for s, i in groups[:6]:
        m = (lab == i) & (ids >= 0)
        if not m.sum(): print("   group of %d px: not on the buffer's skin" % s); continue
        t = np.unique(ids[m]); pts = np.unique(tri[t]); wts = bary[m]; tt = ids[m]; uv = (wts[:, :, None] * UV[tri[tt]]).sum(1)
        seam = 0
        for q in t:
            for k in range(3):
                e0, e1 = tri[q][k], tri[q][(k + 1) % 3]; nb = np.nonzero(((pt["grp"][tri] == pt["grp"][e0]).any(1)) & ((pt["grp"][tri] == pt["grp"][e1]).any(1)))[0]
                if any(o != q and not ({e0, e1} <= set(tri[o].tolist())) for o in nb): seam += 1; break
        ys, xs = np.nonzero(lab == i); print("   group of %d px at still x %d-%d y %d-%d: %d triangles %s; %d points; their move z mm %.3f to %.3f; their turn degrees %.2f to %.2f (%d of them turned, %d moved); mm under the lower lips' line at rest %.1f to %.1f (median %.1f); mm across from the middle %.1f to %.1f; triangles on a seam of the UV %d" % (s, xs.min(), xs.max(), ys.min(), ys.max(), len(t), t.tolist()[:24], len(pts), dz[pts].min(), dz[pts].max(), turn[pts].min(), turn[pts].max(), turned[pts].sum(), moved[pts].sum(), under[pts].min(), under[pts].max(), np.median(under[pts]), across[pts].min(), across[pts].max(), seam))
        print("      points [number: move z mm, turn degrees, mm under the line]: %s" % "; ".join("%d: %.3f, %.2f, %.1f" % (p, dz[p], turn[p], under[p]) for p in pts[:40]))
        print("      texels: %s" % "; ".join("%s picture %d by %d: u %.0f-%.0f, v %.0f-%.0f" % (k, sz[0], sz[1], uv[:, 0].min() * sz[0], uv[:, 0].max() * sz[0], uv[:, 1].min() * sz[1], uv[:, 1].max() * sz[1]) for k, sz in size.items()))
    if groups:
        ys, xs = np.nonzero(lab == groups[0][1]); cx = int(np.median(xs)); cy = int(np.median(ys[xs == cx])) if (xs == cx).any() else int(np.median(ys))
        print("   the strip down column x %d (the largest group's middle), y %d to %d: Lum of pair x: %s" % (cx, cy - 10, cy + 10, " ".join("%.0f" % v for v in Lx[cy - 10:cy + 11, cx]))); print("      Lum of the trial: %s" % " ".join("%.0f" % v for v in Lt[cy - 10:cy + 11, cx]))
        print("      the triangle under each px of that strip, the trial [triangle: kind 2 all turned, 1 edge, 0 none]: %s" % " ".join("%d:%d" % (ids[y, cx], kind[ids[y, cx]]) if ids[y, cx] >= 0 else "-" for y in range(cy - 10, cy + 11)))
        fx, ft = "%s/vince-head.%s.glb" % (px_, tier), "%s/vince-head.%s.glb" % (pt_, tier); rows = [(y, ids[y, cx], bary[y, cx]) for y in range(cy - 10, cy + 11) if ids[y, cx] >= 0]; unit = lambda v: v / max(np.linalg.norm(v), 1e-12)
        tilt = lambda N: " ".join("%.1f" % np.degrees(np.arcsin(np.clip(unit(w @ N[tri[t]])[1], -1, 1))) for y, t, w in rows); tex = [(w @ UV[tri[t]]) for y, t, w in rows]
        print("      how far the stored normal looks up (degrees over level, in the head's own space, laid by the triangle's weights; pair x's normals on the trial's triangles): pair x: %s" % tilt(Nx)); print("      the trial: %s" % tilt(Nt))
        for name in size:
            Pt, Px = PICS[(ft, name)], PICS[(fx, name)]; hh, ww = Pt.shape[:2]; at = [(min(int(v * hh), hh - 1), min(int(u * ww), ww - 1)) for u, v in tex]
            if name == "colour": print("      the colour picture under each px of the strip (texel's Lum; the two files' pictures alike there: %s): %s" % (all(np.array_equal(Pt[r, c], Px[r, c]) for r, c in at), " ".join("%.0f" % (Pt[r, c] @ np.array([0.2126, 0.7152, 0.0722])) for r, c in at)))
            else: print("      the normals' picture under each px of the strip (texel's red, green; alike in the two files there: %s): %s" % (all(np.array_equal(Pt[r, c], Px[r, c]) for r, c in at), " ".join("%.0f,%.0f" % (Pt[r, c][0], Pt[r, c][1]) for r, c in at)))
        print("      the texel under each px of the strip (u, v): %s" % " ".join("%d,%d" % (c, r) for r, c in at))
