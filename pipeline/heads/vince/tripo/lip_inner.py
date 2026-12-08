#!/usr/bin/env python3
"""lip_inner.py <folder with vince-head.{film,rough}.glb> <out folder> [<record json> [<json of a trial's numbers>]]

A trial by places (lead's B3422 (3) b and B3442: the dark band between the upper lip and the upper row at the far
frame; the first mouth reads it as the upper lip's own inner face), made on a pair that is already built, in jawOpen's
move alone. Why: the skin behind the upper lip (the collar from the line's own points back to the mouth's loop) hangs
under the line's own points in the rest places, where the lower lip hides it; when the jaw opens it stands under the
lip's edge and before the upper teeth, and draws dark.
The collar's points that do not go with the jaw (jawOpen's own move at the point is less than jawShareUnder of the
lower line's mean come-down) and stand between the upper line's ends are read with jawOpen laid at atJawOpen and no
other shape, in the head's own frame (y up, z to the front). A point's bound is the greatest height of the upper line's
own points within acrossM of its place across, plus leaveM, plus backRise for every unit it stands behind the line (so
that an eye under the mouth's height by up to atan(backRise) does not see it). A point under its bound comes up onto
it by the head's y alone, and goes back by backPerUp of that rise. Toward each end of the line the step fades to
nothing over cornerFadeM. The move is written into jawOpen's list divided by atJawOpen, so it is whole at atJawOpen
and one line in jawOpen. The line's own points stay; no point of the skin before the line moves. Places are taken as
one across a seam. No point is added, no rest place, no facing, no colour and no texel changes; each file keeps its
count of bytes. A point that is not in jawOpen's list stays and is counted.
tuckUnderTheCrest, where true (the same means for the rest of the band: on rough the band is the lip's lowest row of
triangles, from its first row that faces forward down to the line's own points, which face down and draw dark; on film
the rows of the lip's underside between them): the bound is read from the lip's crest instead of from the line. The
crest is the points of the upper lip's skin before the line that face forward (rest facing's y at or over facingYOver),
stand no more than crestMostM over the line and share a triangle with the line's own points, with the collar or with a
point of the lip that faces down; its lower edge at a place across is the least height of them in a bin of binM,
joined across. The line's own points of the upper lip, the collar and the lip's points that face down under crestMostM
come up onto that edge (plus leaveM and backRise for every unit behind the crest) where they stand under it. So the
lip's edge as the eye sees it is the crest's at every jawOpen from atJawOpen up, and what faces down lies behind it;
the crest and every point that faces forward stay. The line's own points move in jawOpen's list alone: their rest
places, facings and colours stay (they are not shaded).
collarShare (one number, or one for each tier by name; lead's B3504 (1): where the collar's own rise shifts a tier's
outline at the laugh's still by more than 2.0 px, the collar's rise is cut on that tier before the line's own points
get any) multiplies the collar's rise. theLinesOwnRiseShare (the same form; lead's B3476: a variant in which the line's
own points rise only as far as rough's outline stays within 2.0 px), where over 0 and tuckUnderTheCrest is false: the
collar's rise is read from the line as above, the tuck's rise is read from the crest as above and multiplied by this
share, and each point takes the greater of the two; so the line's own points and the lip's points that face down move
by that share of the way to the crest's edge and no further.
face and into, where both are given (lead's B3637 and B3669 (2): the laugh that counts is the one the join draws; as
upper_front.py's two numbers of the same names): face is every weight the page lays at the still, laid instead of
jawOpen alone at atJawOpen, so the places are read on the face as the page draws it; into is the names of the shapes
whose lists take the move instead of jawOpen's. A point's rise is parted among them by the size of each one's own move
at that point and each part is divided by that shape's weight in face, so the step is whole where those shapes stand at
face's weights, at any jawOpen. jawOpen's list stays as it is; which points go with the jaw is still read from it.
A fourth word is a JSON of a trial's own numbers, laid over the ones below and written into the record."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True
C = {"atJawOpen": 0.28, "jawShareUnder": 0.5, "leaveM": 0.0003, "backRise": 0.2, "backPerUp": 0.0, "acrossM": 0.004, "cornerFadeM": 0.006, "riseMostM": 0.012, "tuckUnderTheCrest": False, "facingYOver": -0.2, "crestMostM": 0.012, "binM": 0.003, "frontZOverM": 0.02, "hangMostM": 0.006, "collarShare": 1.0, "theLinesOwnRiseShare": 0.0, "face": None, "into": None}
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}
HERE = os.path.dirname(os.path.abspath(__file__))
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def one(src, dst, tier):
    CS, LS = [float(v[tier]) if isinstance(v, dict) else float(v) for v in (C["collarShare"], C["theLinesOwnRiseShare"])]; TUCK = bool(C["tuckUnderTheCrest"]); BOTH = (not TUCK) and LS > 0
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def dense(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert "sparse" not in ac and not bv.get("byteStride")
        return np.frombuffer(bytes(raw), DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]])
    P = dense(pr["attributes"]["POSITION"]).astype(np.float64); N = dense(pr["attributes"]["NORMAL"]).astype(np.float64); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int); n = len(P)
    names = list(mesh["extras"]["targetNames"]); ti = pr["targets"][names.index("jawOpen")]["POSITION"]; ac = g["accessors"][ti]
    assert "sparse" in ac and "bufferView" not in ac, "jawOpen's moves are not a sparse list: not this tool's to change"
    sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]; o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
    ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
    val = np.frombuffer(bytes(raw), "<f4", sp["count"] * 3, o).reshape(-1, 3).copy(); J = np.zeros((n, 3)); J[ix] = val; slot = np.full(n, -1); slot[ix] = np.arange(len(ix))
    sb = np.zeros(n, bool); sb[np.array(ex["skinBehindTheLips"], int)] = True; sb &= part == 0
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    line = np.zeros(n, bool); line[mixed.ravel()] = True; line &= sbg
    lower = line & (J[:, 1] < -0.008); upper = line & ~lower; jl_ = J[lower][:, 1].mean(); share = J[:, 1] / jl_
    INTO = list(C["into"] or []); assert bool(INTO) == bool(C["face"]), "face and into go together"
    def moves(nm):
        a_ = g["accessors"][pr["targets"][names.index(nm)]["POSITION"]]; assert "sparse" in a_ and "bufferView" not in a_, nm + "'s moves are not a sparse list: not this tool's to read"
        s_ = a_["sparse"]; i_ = g["bufferViews"][s_["indices"]["bufferView"]]; v_ = g["bufferViews"][s_["values"]["bufferView"]]; o_ = b0 + v_.get("byteOffset", 0) + s_["values"].get("byteOffset", 0)
        x_ = np.frombuffer(bytes(raw), DT[s_["indices"]["componentType"]], s_["count"], b0 + i_.get("byteOffset", 0) + s_["indices"].get("byteOffset", 0)).astype(int); D_ = np.zeros((n, 3)); D_[x_] = np.frombuffer(bytes(raw), "<f4", s_["count"] * 3, o_).reshape(-1, 3); return x_, D_, o_
    if INTO:
        assert "jawOpen" not in INTO and all(float(C["face"].get(k, 0)) > 0 for k in INTO), "a shape in into stands at 0 in face"; Q = P.copy()
        for k, w in C["face"].items():
            if k in names and w: Q = Q + float(w) * moves(k)[1]
    else: Q = P + C["atJawOpen"] * J
    U = np.nonzero(upper)[0]; U = U[np.argsort(Q[U, 0])]; x0, x1 = Q[U, 0].min(), Q[U, 0].max()
    col = sbg[grp] & (part == 0) & ~line[grp] & (share[grp] < C["jawShareUnder"]) & (Q[:, 0] > x0) & (Q[:, 0] < x1)
    # the bound: the greatest height of the upper line's own points within acrossM, and the line's depth at the place across
    xs = Q[:, 0]; top = np.array([Q[U, 1][np.abs(Q[U, 0] - x) <= C["acrossM"]].max() if (np.abs(Q[U, 0] - x) <= C["acrossM"]).any() else np.interp(x, Q[U, 0], Q[U, 1]) for x in xs[col]])
    zl = np.interp(xs[col], Q[U, 0], Q[U, 2]); bound = top + C["leaveM"] + C["backRise"] * np.maximum(zl - Q[col, 2], 0.0)
    crest = {}; colW, boundW, topW = col, bound, top
    if TUCK or BOTH:
        hl = Q[:, 1] - np.interp(xs, Q[U, 0], Q[U, 1]); lip = (part == 0) & ~sbg[grp] & (share[grp] < C["jawShareUnder"]) & (xs > x0) & (xs < x1) & (P[:, 2] > C["frontZOverM"]) & (hl > -C["hangMostM"]) & (hl < C["crestMostM"])
        fwd = lip & (N[:, 1] >= C["facingYOver"]); down = lip & ~fwd; tuck = down | col | upper[grp] & (part == 0)
        tg = np.zeros(n, bool); np.logical_or.at(tg, grp, tuck); fg = np.zeros(n, bool); np.logical_or.at(fg, grp, fwd); fg &= ~tg
        first = np.zeros(n, bool); first[G[fg[G].any(1) & tg[G].any(1)].ravel()] = True; first &= fg; F = np.nonzero(first)[0]
        bins = np.floor((Q[F, 0] - x0) / C["binM"]).astype(int); bx = []; by = []; bz = []
        for b in np.unique(bins):
            f = F[bins == b]; k = f[np.argmin(Q[f, 1])]; bx.append(Q[k, 0]); by.append(Q[k, 1]); bz.append(Q[k, 2])
        bx, by, bz = np.array(bx), np.array(by), np.array(bz); o_ = np.argsort(bx); bx, by, bz = bx[o_], by[o_], bz[o_]
        col = tg[grp] & (part == 0); top = np.interp(xs[col], bx, by); zl = np.interp(xs[col], bx, bz); bound = top + C["leaveM"] + C["backRise"] * np.maximum(zl - Q[col, 2], 0.0)
        crest = {"theCrestsPlaces": int(len(F)), "theCrestsLowerEdgeOverTheLineM": {"least": float((by - np.interp(bx, Q[U, 0], Q[U, 1])).min()), "middle": float(np.median(by - np.interp(bx, Q[U, 0], Q[U, 1]))), "greatest": float((by - np.interp(bx, Q[U, 0], Q[U, 1])).max())},
                 "pointsOfTheLipThatFaceDown": int(down.sum()), "theLinesOwnPointsRead": int((upper[grp] & (part == 0)).sum())}
    def risen(c_, b_, k_):
        fade = np.clip(np.minimum(xs[c_] - x0, x1 - xs[c_]) / C["cornerFadeM"], 0, 1); fade = fade * fade * (3 - 2 * fade)
        r_ = np.zeros(n); r_[c_] = np.clip(b_ - Q[c_, 1], 0.0, C["riseMostM"]) * fade * k_; rg = np.zeros(n); np.maximum.at(rg, grp, r_); return rg[grp] * (part == 0)       # copies go with their place
    if BOTH: rise = np.maximum(risen(colW, boundW, CS) * (sbg[grp] & ~line[grp]), risen(col, bound, LS) * ((sbg[grp] & ~line[grp]) | col)); col = colW
    else: rise = risen(col, bound, 1.0 if TUCK else CS) * ((sbg[grp] & ~line[grp]) | (col if TUCK else False))
    want = rise > 1e-9
    if INTO:
        ls = [moves(k) for k in INTO]; size = np.array([np.linalg.norm(l[1], axis=1) * np.isin(np.arange(n), l[0]) for l in ls]); mv = want & (size.sum(0) > 0); part_ = size / np.where(size.sum(0) > 0, size.sum(0), 1.0)
        for k, (ixk, Dk, ok), pk in zip(INTO, ls, part_):
            vk = Dk[ixk].astype("<f4"); up = np.where(mv[ixk], rise[ixk] * pk[ixk] / float(C["face"][k]), 0.0); vk[:, 1] += up.astype("<f4"); vk[:, 2] -= (C["backPerUp"] * up).astype("<f4"); raw[ok:ok + vk.nbytes] = vk.tobytes()
    else:
        mv = want & (slot >= 0)
        val[slot[mv], 1] += (rise[mv] / C["atJawOpen"]).astype("<f4"); val[slot[mv], 2] -= (C["backPerUp"] * rise[mv] / C["atJawOpen"]).astype("<f4")
        raw[o:o + val.nbytes] = val.astype("<f4").tobytes()
    open(dst, "wb").write(bytes(raw))
    uc, ut = (col, top) if TUCK else (colW, topW); under = np.zeros(n); under[uc] = np.maximum(ut - Q[uc, 1], 0.0)
    return {**crest, "theUpperLinesOwnPlaces": int(len(U)), "collarShare": CS, "theLinesOwnRiseShare": LS, "pointsOfTheCollarRead": int(col.sum()), "ofThemUnderTheLineAtAtJawOpen": int((under > 0).sum()), "greatestHangUnderTheLineM": float(under.max()),
            "pointsMoved": int(mv.sum()), "pointsNotInJawOpensListThatStay": int((want & ~mv).sum()), "greatestRiseWithTheStepWholeM": float(rise[mv].max()) if mv.any() else 0.0, "meanRiseM": float(rise[mv].mean()) if mv.any() else 0.0,
            "theLinesOwnPointsMoved": int((mv & line).sum()), "pointsOfTheSkinBeforeTheLineMoved": int((mv & ~sbg[grp]).sum()), "ofThemThatFaceForward": int((mv & ~sbg[grp] & (N[:, 1] >= C["facingYOver"])).sum()), "coloursChanged": 0, "restPlacesMoved": 0,
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip() for p in (src, dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    out = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "step": dict(C)}
    for t in ("film", "rough"): out[t] = one(os.path.join(src, "vince-head.%s.glb" % t), os.path.join(dst, "vince-head.%s.glb" % t), t)
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "what"}))
