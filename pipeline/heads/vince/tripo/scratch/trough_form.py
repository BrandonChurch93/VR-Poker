#!/usr/bin/env python3
"""trough_form.py <pair folder> <share> <side easing mm> <evening passes> [<out folder> [record json]]

The trough under each lower lid made shallower in the head's shape at rest (lead's B4793 (6), B4859: ONE trial at a
share of 0.50, its bars first). A trial: print first; with <out folder> the pair is written there and read back.
Nothing here is placed.

THE RULE is trough_print.py's own "shallower trough", word for word (its columns, its chord, its depth, its 0.5 mm
within the foremost skin): every point of the showing skin in the trough moves forward (z alone) by the share times
its own depth under its own column's chord, on each tier by that tier's own form; the share is eased to nothing over
the outer <side easing mm> of the columns at both sides (trough_print.py printed with 4).
EVENING (0 passes: the rule word for word): the rule reads each point under its own column's chord, so two points side
by side can take moves that differ by more than the form between them did. A pass sets the move of every moved point
to half its own and half the mean of the moves of the skin points it shares a triangle's side with (points of one
place as one; a point the rule does not move counts as 0 and stays unmoved). Printed: THE MOVE'S STEEPNESS, the move's
change over each such side, as degrees (the change over the side's length seen from the front): median, 95th of 100,
greatest.
WHAT IT CHANGES: those points' rest places, forward alone, and the stored normals of those points and of the points
their triangles hold (and, on rough, their tangents) by the same turn their surface takes (chin_turn.py's way). No
shape's row, no triangle, no UV, no picture, no colour, no part changes; the file's bytes keep their count.
PRINTED per tier and eye: points moved, the greatest and median move; the trough's deepest depth before and after
(the chord read anew on the moved form) over all columns and over the columns with the whole share; THE SIDE WALLS:
the greatest sideways slope of the form (degrees, from z between neighbouring columns 1 mm apart, in the trough's
rows) before and after, over the eased columns at each side; the looks of the two bands the light named; the lids' own
points moved; the normals turned. With <out folder>: bytes and blobs before and after and what reads back the same."""
import hashlib, json, os, struct, subprocess, sys, numpy as np
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
pair = sys.argv[1]; SHARE = float(sys.argv[2]); EASE = float(sys.argv[3]); PASSES = int(sys.argv[4]); out = sys.argv[5] if len(sys.argv) > 5 else None
BANDS = (("under the lower lid, y -22.5 to -12.2", -22.5, -12.2), ("the cheekbone's ridge, y -36.8 to -29.0", -36.8, -29.0)); YS = np.arange(-4.0, -50.01, -0.5); DS = np.arange(-12, 20.01, 1.0)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def hull(y, z):
    keep = []
    for i in range(len(y)):
        while len(keep) >= 2:
            a, b = keep[-2], keep[-1]
            if (z[b] - z[a]) * (y[i] - y[a]) - (z[i] - z[a]) * (y[b] - y[a]) >= 0: keep.pop()
            else: break
        keep.append(i)
    return np.interp(-y, -y[keep], z[keep])
def own_normals(Q, ts, grp):
    fn = np.cross(Q[ts[:, 1]] - Q[ts[:, 0]], Q[ts[:, 2]] - Q[ts[:, 0]]); o = np.zeros_like(Q)
    for k in range(3): np.add.at(o, grp[ts[:, k]], fn)
    return unit(o[grp]), np.linalg.norm(o[grp], axis=1) > 1e-9
def turn(a, b, v):
    k = np.cross(a, b); s = np.linalg.norm(k, axis=1, keepdims=True); c = (a * b).sum(1, keepdims=True); k = k / np.maximum(s, 1e-15)
    return v * c + np.cross(k, v) * s + k * (k * v).sum(1, keepdims=True) * (1 - c)
def reader(P, part, tri):
    ti = np.nonzero((part[tri] == 0).all(1))[0]; Aa, B, C = P[tri[ti, 0]], P[tri[ti, 1]], P[tri[ti, 2]]; fr = np.cross(B - Aa, C - Aa)[:, 2] > 0; ti, Aa, B, C = ti[fr], Aa[fr], B[fr], C[fr]
    den = (B[:, 1] - C[:, 1]) * (Aa[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (Aa[:, 1] - C[:, 1]); ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1); lo = np.minimum(np.minimum(Aa, B), C); hi = np.maximum(np.maximum(Aa, B), C)
    def column(x):
        c = np.nonzero(ok & (lo[:, 0] <= x) & (hi[:, 0] >= x) & (hi[:, 1] >= YS.min()) & (lo[:, 1] <= YS.max()))[0]; z = np.full(len(YS), np.nan)
        for j, y in enumerate(YS):
            la = ((B[c, 1] - C[c, 1]) * (x - C[c, 0]) + (C[c, 0] - B[c, 0]) * (y - C[c, 1])) / den[c]; lb = ((C[c, 1] - Aa[c, 1]) * (x - C[c, 0]) + (Aa[c, 0] - C[c, 0]) * (y - C[c, 1])) / den[c]; lc = 1 - la - lb; m = (la >= 0) & (lb >= 0) & (lc >= 0)
            if m.any(): z[j] = (la[m] * Aa[c[m], 2] + lb[m] * B[c[m], 2] + lc[m] * C[c[m], 2]).max()
        return z
    frontp = np.zeros(len(P), bool); frontp[np.unique(tri[ti])] = True; return column, frontp
def chord(z, ex_z):
    good = ~np.isnan(z) & (z > ex_z); up = good & (YS <= -4) & (YS >= -20); dn = good & (YS <= -34) & (YS >= -50)
    if not up.any() or not dn.any(): return np.full(len(YS), np.nan), None
    a = np.nonzero(up)[0][np.argmax(z[up])]; b = np.nonzero(dn)[0][np.argmax(z[dn])]; s = np.arange(a, b + 1); s = s[good[s]]; o = np.full(len(YS), np.nan); o[s] = hull(YS[s], z[s]); return o, (a, b)
look = lambda z, m: np.degrees(np.arctan(np.gradient(z, YS)))[m] * -1
def grid(P, part, tri, e, side):
    column, frontp = reader(P, part, tri); xs = e[0] + DS * side; Z = np.array([column(x) for x in xs]); CH = np.array([chord(z, e[2])[0] for z in Z]); return column, frontp, xs, Z, CH - Z
def walls(Z, D0, cols):
    """The greatest sideways slope, degrees, between neighbouring columns among cols, in the rows where the trough stood."""
    best = 0.0
    for k in cols:
        if k + 1 >= len(Z): continue
        m = (np.nan_to_num(D0[k]) > 0.5) & (np.nan_to_num(D0[k + 1]) > 0.5) & ~np.isnan(Z[k]) & ~np.isnan(Z[k + 1])
        if m.any(): best = max(best, float(np.degrees(np.arctan(np.abs(Z[k + 1][m] - Z[k][m]))).max()))
    return best
rec = {"what": "the trial pair of trough_form.py: the trough under each lower lid made shallower at rest; nothing placed", "commit": subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip(), "changes": "zero +changes" if not subprocess.run(["git", "-C", HERE, "status", "--porcelain"], capture_output=True, text=True).stdout.strip() else "+changes", "headMirrored": False, "share": SHARE, "sideEasingMm": EASE, "eveningPasses": PASSES, "pairBefore": pair, "tiers": {}}
blob = lambda p: subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip()
print("trough_form.py at %s, %s, headMirrored false; the pair read: %s; share %.2f, the side easing %.1f mm, evening passes %d" % (rec["commit"], rec["changes"], pair, SHARE, EASE, PASSES))
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); raw = bytearray(open(f, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]; eyes = {n["name"]: np.array(n["translation"]) * 1000 for n in G["nodes"] if n.get("name", "").startswith("eyeball_")}
    def where(name):
        ac = G["accessors"][pr["attributes"][name]]; bv = G["bufferViews"][ac["bufferView"]]; assert ac["componentType"] == 5126 and "sparse" not in ac and not bv.get("byteStride"), name
        return b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0), ac["count"], ac
    P, part, tri, T = g["P"] * 1000, g["part"], g["tri"], g["T"]; grp = A.parts(g)["grp"]; sk = tri[(part[tri] == 0).all(1)]; dz = np.zeros(len(P)); r = {"eyes": {}}
    E = np.unique(np.sort(np.concatenate([grp[sk[:, [0, 1]]], grp[sk[:, [1, 2]]], grp[sk[:, [2, 0]]]]), axis=1), axis=0); E = E[E[:, 0] != E[:, 1]]; EL = np.maximum(np.linalg.norm(P[E[:, 0], :2] - P[E[:, 1], :2], axis=1), 1e-6)
    def steep(v):
        d = np.abs(v[E[:, 0]] - v[E[:, 1]]); m = (v[E[:, 0]] > 0) | (v[E[:, 1]] > 0); a_ = np.degrees(np.arctan(d[m] / EL[m])); return [round(float(np.median(a_)), 1), round(float(np.percentile(a_, 95)), 1), round(float(a_.max()), 1)] if m.any() else [0, 0, 0]
    def even(v):
        v = v.copy(); on = v > 0; rep = np.zeros(len(P)); cnt = np.zeros(len(P)); np.add.at(rep, grp, v); np.add.at(cnt, grp, 1); gv = rep / np.maximum(cnt, 1)
        for _ in range(PASSES):
            s_ = np.zeros(len(P)); c_ = np.zeros(len(P)); np.add.at(s_, E[:, 0], gv[E[:, 1]]); np.add.at(s_, E[:, 1], gv[E[:, 0]]); np.add.at(c_, E[:, 0], 1); np.add.at(c_, E[:, 1], 1); gv = np.where(c_ > 0, 0.5 * gv + 0.5 * s_ / np.maximum(c_, 1), gv)
            keep = np.zeros(len(P), bool); keep[grp[on]] = True; gv = np.where(keep, gv, 0)
        return np.where(on, gv[grp], 0)
    print("\n== %s == %d points" % (tier, len(P)))
    for name, e in sorted(eyes.items()):
        side = 1 if e[0] > 0 else -1; column, frontp, xs, Z, D = grid(P, part, tri, e, side); ease = np.clip(np.minimum(DS - DS.min(), DS.max() - DS) / EASE, 0, 1)
        cand = np.nonzero((part == 0) & (P[:, 0] >= xs.min()) & (P[:, 0] <= xs.max()) & (P[:, 1] <= -4) & (P[:, 1] >= -50) & (P[:, 2] > e[2]) & frontp)[0]; mv = np.zeros(len(P))
        for p in cand:
            z = column(P[p, 0]); ch, ab = chord(z, e[2])
            if ab is None: continue
            j = (P[p, 1] - YS[0]) / -0.5
            if j < ab[0] or j > ab[1]: continue
            c_at = np.interp(j, np.arange(len(YS))[~np.isnan(ch)], ch[~np.isnan(ch)]); z_at = np.interp(j, np.arange(len(YS))[~np.isnan(z)], z[~np.isnan(z)])
            if abs(z_at - P[p, 2]) > 0.5: continue
            mv[p] = SHARE * max(c_at - P[p, 2], 0) * np.clip(min(P[p, 0] - xs.min(), xs.max() - P[p, 0]) / EASE, 0, 1)
        m = mv > 0.01; mv[~m] = 0; st0 = steep(mv); mv = even(mv); m = mv > 0; assert not (dz[m] > 0).any(), "a point stands in both troughs"; dz += mv
        P2 = P.copy(); P2[:, 2] += mv; _, _, _, Z2, D2 = grid(P2, part, tri, e, side); full = np.nonzero(ease >= 1)[0]; nose = np.nonzero((ease < 1) & (DS < 4))[0]; ear = np.nonzero((ease < 1) & (DS > 4))[0]; ear = ear[ear < len(DS) - 1]
        blink = np.linalg.norm(T["eyeBlink" + ("Left" if side > 0 else "Right")], axis=1) * 1000; lids = m & (blink > 1.0)
        q = {"pointsMoved": int(m.sum()), "theMovesSteepnessDegMedian95thGreatest": {"byTheRule": st0, "asMoved": steep(mv)}, "greatestMoveMm": round(float(mv.max()), 3), "medianMoveMm": round(float(np.median(mv[m])), 3) if m.any() else 0,
             "deepestMmBeforeAndAfter": [round(float(np.nanmax(D)), 2), round(float(np.nanmax(D2)), 2)], "deepestMmInTheColumnsWithTheWholeShareBeforeAndAfter": [round(float(np.nanmax(D[full])), 2), round(float(np.nanmax(D2[full])), 2)],
             "sideWallDegBeforeAndAfter": {"theNosesSide": [round(walls(Z, D, nose), 1), round(walls(Z2, D, nose), 1)], "theEarsSide": [round(walls(Z, D, ear), 1), round(walls(Z2, D, ear), 1)], "theColumnsWithTheWholeShare": [round(walls(Z, D, full[:-1]), 1), round(walls(Z2, D, full[:-1]), 1)]},
             "lidsOwnPointsMoved": int(lids.sum()), "lidsOwnGreatestMoveMm": round(float(mv[lids].max()), 2) if lids.any() else 0, "movedPointsOverYMinus14": int((m & (P[:, 1] > -14)).sum()), "theirGreatestMoveMm": round(float(mv[m & (P[:, 1] > -14)].max()), 2) if (m & (P[:, 1] > -14)).any() else 0, "looks": {}}
        for bn, y0, y1 in BANDS:
            bm = (YS >= y0) & (YS <= y1); ks = [k for k in range(4, len(xs) - 4) if not np.isnan(Z[k][bm]).any() and not np.isnan(Z2[k][bm]).any()]; a = np.concatenate([look(Z[k], bm) for k in ks]); b = np.concatenate([look(Z2[k], bm) for k in ks])
            q["looks"][bn] = {"medianDegBeforeAndAfter": [round(float(np.median(a)), 1), round(float(np.median(b)), 1)], "lowestDegBeforeAndAfter": [round(float(a.min()), 1), round(float(b.min()), 1)]}
        r["eyes"][name] = q; print("-- %s: %s" % (name, json.dumps(q)))
    for gid in np.unique(grp[dz > 0]):
        mem = np.nonzero(grp == gid)[0]
        if len(mem) > 1: dz[mem] = dz[mem][dz[mem] > 0].mean()
    mvd = dz > 0; po, n, acp = where("POSITION"); Pf = np.frombuffer(bytes(raw), "<f4", n * 3, po).reshape(-1, 3).copy(); Pn = Pf.copy(); Pn[mvd, 2] = (Pf[mvd, 2].astype(float) + dz[mvd] / 1000).astype("<f4"); moved = (Pn != Pf).any(1)
    assert (Pn.min(0) >= np.array(acp["min"], "<f4")).all() and (Pn.max(0) <= np.array(acp["max"], "<f4")).all(), "a place leaves the file's own bounds"
    a, va = own_normals(Pf.astype(float), sk, grp); b, vb = own_normals(Pn.astype(float), sk, grp); ang = np.degrees(np.arccos(np.clip((a * b).sum(1), -1, 1))); tn = (ang > 1e-4) & (part == 0) & va & vb
    no, n2, _ = where("NORMAL"); Nf = np.frombuffer(bytes(raw), "<f4", n2 * 3, no).reshape(-1, 3).copy(); Nn = Nf.copy(); Nn[tn] = unit(turn(a[tn], b[tn], Nf[tn].astype(float))).astype("<f4")
    raw[po:po + n * 12] = Pn.tobytes(); raw[no:no + n2 * 12] = Nn.tobytes(); tans = 0
    if "TANGENT" in pr["attributes"]:
        to, n3, _ = where("TANGENT"); Tf = np.frombuffer(bytes(raw), "<f4", n3 * 4, to).reshape(-1, 4).copy(); Tn = Tf.copy(); tv = turn(a[tn], b[tn], Tf[tn, :3].astype(float)); nn = Nn[tn].astype(float); tv = unit(tv - nn * (tv * nn).sum(1, keepdims=True)); Tn[tn, :3] = tv.astype("<f4"); raw[to:to + n3 * 16] = Tn.tobytes(); tans = int((Tn != Tf).any(1).sum())
    r.update({"bytesBeforeAndAfter": [os.path.getsize(f), len(raw)], "gitBlobBefore": blob(f), "pointsMovedWithThePointsOfOnePlace": int(moved.sum()), "normalsTurned": int(tn.sum()), "greatestTurnDeg": round(float(ang[tn].max()), 2) if tn.any() else 0, "medianTurnDeg": round(float(np.median(ang[tn])), 2) if tn.any() else 0, "tangentsTurned": tans})
    print("   both eyes: %d points moved (with the points of one place); stored normals turned: %d points, median %.2f deg, greatest %.2f deg; tangents turned: %d" % (moved.sum(), tn.sum(), r["medianTurnDeg"], r["greatestTurnDeg"], tans))
    if out:
        os.makedirs(out, exist_ok=True); dst = "%s/vince-head.%s.glb" % (out, tier); open(dst, "wb").write(bytes(raw)); g2 = LT.load(dst)
        same = {"everyShapesRows": all(np.array_equal(g2["T"][k], g["T"][k]) for k in g["T"]), "triangles": bool(np.array_equal(g2["tri"], g["tri"])), "parts": bool(np.array_equal(g2["part"], g["part"])), "placesOfTheOtherPoints": bool(np.array_equal(g2["P"][~moved], g["P"][~moved])), "acrossAndUpOfTheMoved": bool(np.array_equal(g2["P"][moved][:, :2], g["P"][moved][:, :2]))}
        r.update({"gitBlobAfter": blob(dst), "sha256After": hashlib.sha256(bytes(raw)).hexdigest(), "readBackTheSame": same}); print("   written %s: %d B before, %d B after; git blob %s before, %s after; read back the same: %s" % (dst, r["bytesBeforeAndAfter"][0], r["bytesBeforeAndAfter"][1], r["gitBlobBefore"], r["gitBlobAfter"], json.dumps(same)))
        assert len(raw) == os.path.getsize(f) and all(same.values())
    rec["tiers"][tier] = r
if out and len(sys.argv) > 6: json.dump(rec, open(sys.argv[6], "w"), indent=1)
