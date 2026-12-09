#!/usr/bin/env python3
"""chin_turn.py <pair folder> <sigma mm> [<out folder> [record json]]

The chin's turn spread wider in the head's shape at rest (lead's B4663 (1), way (a) of chin_step_parts.1aee0784.x.print.txt):
the hard step under the lower lip stands on the stored normals' turn from looking down to looking up, which takes 8.00 mm
(film) and 6.50 mm (rough) in the laugh, 0.06 and 0.05 of W, where the copy's climb takes 0.0765 of W. A trial: print
first; with <out folder> the pair is written there and read back. Nothing here is placed.

WHAT IT CHANGES: the rest places of showing skin under the lower lip, forward and back alone (z; no point moves across
or up), and the stored normals of those points (and, on rough, their tangents) by the same turn their surface takes.
No shape's row, no triangle, no UV, no picture, no colour, no part changes; the file's bytes keep their count (places
and normals are float32 of fixed size and are written where they stood).
HOW: film's resting skin is read from the front as a height (z) in cells of CELL mm. Each cell has a length s:
"sigmaMm" times a share that is 0 down to "fromMm" under the lower lips' line, rises to 1 at "fullFromMm", stays 1 to
"fullToMm", falls to 0 at "toMm"; and across is 1 within "fullAcrossMm" of the lips' middle and falls to 0 at
"acrossMm". The new height of a cell is the height smoothed up and down its own column alone by a Gaussian of length s
(so a column's turn is spread along the column and the chin's roundness from side to side is left). A point of the
showing skin that stands on the front (within "onTheFrontWithinMm" of its own tier's height there) and in a cell with
s over 0 moves forward or back by the new height less the old at its place; rough's points take the SAME field, read
from film, so the two tiers move alike. The stored normal of a moved point (and of the points its triangles hold) is
turned by the turn that takes the surface's own normal before (triangles' areas summed over the points of one place)
to the surface's own normal after; a point that no triangle of skin alone holds, or whose triangles sum to
under 0.001 mm2, has no such normal and is left.
PRINTED: the numbers of the recipe; per tier the points moved, how far (median, greatest forward, greatest back and
where), the normals turned and by how much, how far the stored normals stood from the surface's own before (so the
turn is laid on what was there), the bytes and git blobs before and after, and that every shape's rows, the triangles,
and every place outside the moved points read back the same. The turn's length is read by chin_step_print.py on the
written pair, not here."""
import hashlib, json, os, struct, subprocess, sys, numpy as np
from scipy.ndimage import gaussian_filter1d
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
pair = sys.argv[1]; SIG = float(sys.argv[2]); out = sys.argv[3] if len(sys.argv) > 3 else None; CELL = 0.25
K = {"sigmaMm": SIG, "fromMm": 12.0, "fullFromMm": 18.0, "fullToMm": 40.0, "toMm": 50.0, "fullAcrossMm": 28.0, "acrossMm": 42.0, "onTheFrontWithinMm": 1.5, "cellMm": CELL}
print("the recipe: %s" % json.dumps(K))
ss = lambda t: (lambda u: u * u * (3 - 2 * u))(np.clip(t, 0, 1))
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def height(Q, ts, x0, y1, w, h):
    X = (Q[:, 0] - x0) / CELL; Y = (y1 - Q[:, 1]) / CELL; Z = Q[:, 2]; depth = np.full((h, w), -1e9)
    for a, b, c in ts:
        cx0 = max(int(np.floor(min(X[a], X[b], X[c]))), 0); cx1 = min(int(np.ceil(max(X[a], X[b], X[c]))), w - 1); cy0 = max(int(np.floor(min(Y[a], Y[b], Y[c]))), 0); cy1 = min(int(np.ceil(max(Y[a], Y[b], Y[c]))), h - 1)
        if cx0 > cx1 or cy0 > cy1: continue
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(cx0, cx1 + 1) + 0.5, np.arange(cy0, cy1 + 1) + 0.5)
        la = ((Y[b] - Y[c]) * (gx - X[c]) + (X[c] - X[b]) * (gy - Y[c])) / den; lb = ((Y[c] - Y[a]) * (gx - X[c]) + (X[a] - X[c]) * (gy - Y[c])) / den; lc = 1 - la - lb
        z = la * Z[a] + lb * Z[b] + lc * Z[c]; sub = depth[cy0:cy1 + 1, cx0:cx1 + 1]; m = (la >= -1e-9) & (lb >= -1e-9) & (lc >= -1e-9) & (z > sub); sub[m] = z[m]
    return depth
def sample(F, x, y, x0, y1):
    h, w = F.shape; cx = np.clip((x - x0) / CELL - 0.5, 0, w - 1.001); cy = np.clip((y1 - y) / CELL - 0.5, 0, h - 1.001); xi = cx.astype(int); yi = cy.astype(int); fx = cx - xi; fy = cy - yi
    return (F[yi, xi] * (1 - fx) + F[yi, xi + 1] * fx) * (1 - fy) + (F[yi + 1, xi] * (1 - fx) + F[yi + 1, xi + 1] * fx) * fy
def own_normals(Q, ts, grp):
    fn = np.cross(Q[ts[:, 1]] - Q[ts[:, 0]], Q[ts[:, 2]] - Q[ts[:, 0]]); o = np.zeros_like(Q)
    for k in range(3): np.add.at(o, grp[ts[:, k]], fn)
    return unit(o[grp]), np.linalg.norm(o[grp], axis=1) > 1e-9
def turn(a, b, v):
    k = np.cross(a, b); s = np.linalg.norm(k, axis=1, keepdims=True); c = (a * b).sum(1, keepdims=True); k = k / np.maximum(s, 1e-15)
    return v * c + np.cross(k, v) * s + k * (k * v).sum(1, keepdims=True) * (1 - c)
tiers = {}
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); raw = bytearray(open(f, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
    def where(name, G=G, pr=pr, b0=b0):
        ac = G["accessors"][pr["attributes"][name]]; bv = G["bufferViews"][ac["bufferView"]]; assert ac["componentType"] == 5126 and "sparse" not in ac and not bv.get("byteStride"), name
        return b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0), ac["count"], {"VEC3": 3, "VEC4": 4}[ac["type"]], ac
    pt = A.parts(g); part, tri = g["part"], g["tri"]; show = (part == 0) & ~pt["sb"]; ts = tri[show[tri].all(1)]; sk = tri[(part[tri] == 0).all(1)]
    tiers[tier] = dict(f=f, g=g, raw=raw, where=where, pt=pt, show=show, ts=ts, sk=sk, has_tan="TANGENT" in pr["attributes"])
# film's resting height, the lips' line, the field
gf = tiers["film"]; Q = gf["g"]["P"] * 1000; line = Q[gf["pt"]["line"]]; midx = (line[:, 0].min() + line[:, 0].max()) / 2; W = line[:, 0].max() - line[:, 0].min(); lo = Q[gf["pt"]["loLine"]]; lo = lo[np.argsort(lo[:, 0])]
x0, x1 = midx - K["acrossMm"] - 20, midx + K["acrossMm"] + 20; y1 = lo[:, 1].max() + 10; y0 = lo[:, 1].min() - K["toMm"] - 30; w = int((x1 - x0) / CELL); h = int((y1 - y0) / CELL)
front = lambda t: height(t["g"]["P"] * 1000, t["ts"][(t["g"]["P"][t["ts"]][:, :, 2].min(1) * 1000 > lo[:, 2].min() - 60)], x0, y1, w, h)
H = front(gf); ok = H > -1e8; Hf = H.copy()
for c in range(w):
    v = np.nonzero(ok[:, c])[0]
    if len(v) == 0: Hf[:, c] = np.nan; continue
    Hf[:, c] = np.interp(np.arange(h), v, H[v, c])
cols = np.nonzero(~np.isnan(Hf[0]))[0]
for c in np.nonzero(np.isnan(Hf[0]))[0]: Hf[:, c] = Hf[:, cols[np.abs(cols - c).argmin()]]
xs = x0 + (np.arange(w) + 0.5) * CELL; ys = y1 - (np.arange(h) + 0.5) * CELL; D = np.interp(xs, lo[:, 0], lo[:, 1])[None, :] - ys[:, None]
S = SIG * ss((D - K["fromMm"]) / (K["fullFromMm"] - K["fromMm"])) * (1 - ss((D - K["fullToMm"]) / (K["toMm"] - K["fullToMm"]))) * (1 - ss((np.abs(xs - midx) - K["fullAcrossMm"]) / (K["acrossMm"] - K["fullAcrossMm"])))[None, :]
NL = 24; lev = np.linspace(0, SIG, NL + 1); stack = np.stack([Hf] + [gaussian_filter1d(Hf, s / CELL, axis=0, mode="nearest") for s in lev[1:]]); u = S / SIG * NL; i0 = np.clip(u.astype(int), 0, NL - 1); fr = u - i0
New = np.take_along_axis(stack, i0[None], 0)[0] * (1 - fr) + np.take_along_axis(stack, (i0 + 1)[None], 0)[0] * fr; DZ = New - Hf; cells = (S > 0) & ok
print("film's resting W %.1f mm, the lips' middle at x %.1f; the field: %d cells with a length over 0 (%.0f mm2 from the front), the height's change there median %.3f mm, greatest forward %+.3f, greatest back %+.3f; cells under the line that hold no skin inside the field: %d" % (W, midx, cells.sum(), cells.sum() * CELL * CELL, np.median(np.abs(DZ[cells])), DZ[cells].max(), DZ[cells].min(), int(((S > 0) & ~ok).sum())))
mc = int((midx - x0) / CELL); print("the middle column, every 2 mm under the lips' line [mm, the length s, the height before, after, change]: " + "; ".join("[%.0f, %.2f, %.2f, %.2f, %+.2f]" % (D[r, mc], S[r, mc], Hf[r, mc], New[r, mc], DZ[r, mc]) for r in range(h) if 8 <= D[r, mc] <= 54 and abs(D[r, mc] / 2 - round(D[r, mc] / 2)) < CELL / 4 - 1e-9))
rec = {"what": "the trial pair of chin_turn.py: the chin's turn spread wider at rest (lead's B4663 (1), way (a)); nothing placed", "commit": subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip(), "changes": "zero +changes" if not subprocess.run(["git", "-C", HERE, "status", "--porcelain"], capture_output=True, text=True).stdout.strip() else "+changes", "headMirrored": False, "recipe": K, "pairBefore": pair, "tiers": {}}
blob = lambda p: subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip()
for tier, t in tiers.items():
    g, raw = t["g"], t["raw"]; P = g["P"] * 1000; grp = t["pt"]["grp"]; Ht = H if tier == "film" else front(t)
    inb = (P[:, 0] > x0 + 1) & (P[:, 0] < x1 - 1) & (P[:, 1] > y0 + 1) & (P[:, 1] < y1 - 1); s = np.where(inb, sample(S, P[:, 0], P[:, 1], x0, y1), 0); onf = np.abs(P[:, 2] - sample(np.where(Ht > -1e8, Ht, -1e9), P[:, 0], P[:, 1], x0, y1)) <= K["onTheFrontWithinMm"]
    cand = t["show"] & inb & (s > 0); mv = cand & onf; dz = np.where(mv, sample(DZ, P[:, 0], P[:, 1], x0, y1), 0.0)
    # the points of one place move alike
    for gid in np.unique(grp[mv]):
        mem = np.nonzero(grp == gid)[0]
        if len(mem) > 1: assert np.ptp(dz[mem]) < 1e-9 or not mv[mem].all(), "points of one place move apart"; dz[mem] = dz[mem][mv[mem]].mean(); mv[mem] = True
    po, n, wv, acp = t["where"]("POSITION"); Pf = np.frombuffer(bytes(raw), "<f4", n * 3, po).reshape(-1, 3).copy(); Pn = Pf.copy(); Pn[mv, 2] = (Pf[mv, 2].astype(float) + dz[mv] / 1000).astype("<f4"); moved = (Pn != Pf).any(1)
    assert (Pn.min(0) >= np.array(acp["min"], "<f4") - 0).all() and (Pn.max(0) <= np.array(acp["max"], "<f4") + 0).all(), "a place leaves the file's own bounds"
    a, va = own_normals(Pf.astype(float), t["sk"], grp); b, vb = own_normals(Pn.astype(float), t["sk"], grp); ang = np.degrees(np.arccos(np.clip((a * b).sum(1), -1, 1))); tn = (ang > 1e-4) & (g["part"] == 0) & va & vb
    no, n2, wv2, _ = t["where"]("NORMAL"); Nf = np.frombuffer(bytes(raw), "<f4", n2 * 3, no).reshape(-1, 3).copy(); Nn = Nf.copy(); Nn[tn] = unit(turn(a[tn], b[tn], Nf[tn].astype(float))).astype("<f4")
    off = np.degrees(np.arccos(np.clip((unit(Nf[moved].astype(float)) * a[moved]).sum(1), -1, 1))) if moved.any() else np.zeros(1)
    raw[po:po + n * 12] = Pn.tobytes(); raw[no:no + n2 * 12] = Nn.tobytes(); tans = 0
    if t["has_tan"]:
        to, n3, wv3, _ = t["where"]("TANGENT"); Tf = np.frombuffer(bytes(raw), "<f4", n3 * 4, to).reshape(-1, 4).copy(); Tn = Tf.copy(); tv = turn(a[tn], b[tn], Tf[tn, :3].astype(float)); nn = Nn[tn].astype(float); tv = unit(tv - nn * (tv * nn).sum(1, keepdims=True)); Tn[tn, :3] = tv.astype("<f4"); raw[to:to + n3 * 16] = Tn.tobytes(); tans = int((Tn != Tf).any(1).sum())
    d = np.interp(P[:, 0], lo[:, 0], lo[:, 1]) - P[:, 1]; fw = int(np.argmax(np.where(moved, dz, -9))); bk = int(np.argmin(np.where(moved, dz, 9)))
    print("\n%s: %d points of the showing skin stand in the field; %d of them not on the front (left as they are); %d points moved (with the points of one place), forward or back alone: median %.3f mm, greatest forward %+.3f mm (point %d, %.1f mm under the line, x %+.1f), greatest back %+.3f mm (point %d, %.1f mm under the line, x %+.1f); moved by 0.5 mm or more: %d" % (tier, cand.sum(), int((cand & ~onf).sum()), moved.sum(), np.median(np.abs(dz[moved])), dz[fw], fw, d[fw], P[fw, 0] - midx, dz[bk], bk, d[bk], P[bk, 0] - midx, int((np.abs(dz[moved]) >= 0.5).sum())))
    print("  the moved points lie from %.1f to %.1f mm under the lower lips' line and from %+.1f to %+.1f mm of the lips' middle; nearest to the line: point %d" % (d[moved].min(), d[moved].max(), (P[moved, 0] - midx).min(), (P[moved, 0] - midx).max(), int(np.nonzero(moved)[0][d[moved].argmin()])))
    print("  stored normals turned: %d points, median %.2f deg, greatest %.2f deg; before, the stored normals of the moved points stood from the surface's own by a median %.2f deg (greatest %.2f); tangents turned: %d" % (tn.sum(), np.median(ang[tn]), ang[tn].max(), np.median(off), off.max(), tans))
    r = {"bytesBeforeAndAfter": [os.path.getsize(t["f"]), len(raw)], "gitBlobBefore": blob(t["f"]), "pointsMoved": int(moved.sum()), "greatestForwardMm": float(dz[fw]), "greatestBackMm": float(dz[bk]), "normalsTurned": int(tn.sum()), "greatestTurnDeg": float(ang[tn].max()), "tangentsTurned": tans}
    if tier == "rough": print("  rough's points 1756, 1781, 1782 (the lower lip's edge at the form row's left quarter): moved %s" % [bool(moved[i]) for i in (1756, 1781, 1782)])
    if out:
        os.makedirs(out, exist_ok=True); dst = "%s/vince-head.%s.glb" % (out, tier); open(dst, "wb").write(bytes(raw)); g2 = LT.load(dst)
        same = {"everyShapesRows": all(np.array_equal(g2["T"][k], g["T"][k]) for k in g["T"]), "triangles": bool(np.array_equal(g2["tri"], g["tri"])), "parts": bool(np.array_equal(g2["part"], g["part"])), "placesOfTheOtherPoints": bool(np.array_equal(g2["P"][~moved], g["P"][~moved])), "acrossAndUpOfTheMoved": bool(np.array_equal(g2["P"][moved][:, :2], g["P"][moved][:, :2]))}
        r.update({"gitBlobAfter": blob(dst), "sha256After": hashlib.sha256(bytes(raw)).hexdigest(), "readBackTheSame": same}); print("  written %s: %d B before, %d B after; git blob %s before, %s after; read back the same: %s" % (dst, r["bytesBeforeAndAfter"][0], r["bytesBeforeAndAfter"][1], r["gitBlobBefore"], r["gitBlobAfter"], json.dumps(same)))
        assert len(raw) == os.path.getsize(t["f"]) and all(same.values())
    rec["tiers"][tier] = r
if out and len(sys.argv) > 4: json.dump(rec, open(sys.argv[4], "w"), indent=1)
