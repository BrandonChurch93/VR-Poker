"""upper_front.py <folder with vince-head.{film,rough}.glb> <out folder> [<record json> [<json of a trial's numbers>]]

A trial by places (lead's B3157 (3): the upper lip over the upper teeth), made on a pair that is already built, in
jawOpen's move alone. Why: the head's shapes carry places and no facings, so the page shades a moved point by its rest
facing; the upper lip's underside (the rows between the line's own points and the lip's crest) faces down at rest, and
in the laugh it stands open to the seat over the teeth and draws dark. The step is read on the seat's own picture
(across and up from an eye at seatYawDeg, seatPitchDeg to the head: the fit of a stand-in to the laugh's still), with
the laugh's face laid (presets.json's laugh with jawOpen at laughJawOpen). Every point of the upper lip's skin before
the line (it does not go with the jaw: jawOpen's move not under jawUnderM) that stands over the lip's own lowest edge
at its own place across comes down, by the head's y alone, onto a new height on that picture. The lowest edge is the
line's own points' height, or where the lip's skin hangs under them (no more than hangMostM) that height, read at
every binM across the mouth as the least height there of the edges between two points of that skin or from one of
them to one of the line's own. The heights from
0 to the crest's go to 0 to leaveM, the heights from the crest's to the crest's + spanM go to leaveM to the crest's +
spanM, and above that nothing moves; a point that faces down (its rest facing's y under facingYOver, standing under
crestMostM) goes no higher than leaveM. The crest is the points that face forward and share a triangle with a point
that faces down or with the line's own; the crest's height at a place across is read between them, and is no more
than crestMostM. So the rows that face forward come down to stand at the lip's lowest edge as the seat sees it, and
the rows that face down lie as a shelf behind them. Toward each end of the line the step fades to nothing over
cornerFadeM. The move is written into jawOpen's list times its share, so it is whole at jawOpen 1 / share. The line's
own points stay. Places are taken as one across a seam. No point is added, no rest place, no colour and no texel
changes; each file keeps its count of bytes (the least and greatest written beside jawOpen's moves in the file's text
are left as they were). A point that is not in jawOpen's list stays and is counted.
jawsMoveNotUnderM, where it is not 0: the step takes the y of jawOpen's move at no point under minus that (the faces'
lips' gap reader takes a point for the lower lip when jawOpen moves it down by more than 0.008 a unit, and for the
upper lip only when by less than 0.004).
lowestEdgeOfTheLipsSkinAlone, where true (lead's B3272 (3): the same move with the outline of the skin before the line
held): the lip's lowest edge at a place across is read on the edges between two points of the lip's own skin alone, not
on the edges that run to one of the line's own points. Where one of the line's own points hangs under its neighbours
the skin behind the line shows under the lip as the seat sees it; read with those edges the lip came down over it and
that outline moved by more than the limit there. Read without them the lip stops at its own lowest edge.
theLinesEdgesTooBetweenAcrossM, where it is two numbers and lowestEdgeOfTheLipsSkinAlone is true (lead's B3316 (1): the
lip's lower edge as one curve; where a point of the line hangs the mend is meant to move the outline, inside a box of
the still named in the outline's row): between those two places across on the seat's picture (metres, the tool's own
across) the edges that run to one of the line's own points are read too, so the lip comes down over the hanging point
there and nowhere else.
notUnderTheUpperTeethsEdgeAtJawOpen1LeaveM, where it is a number (lead's B3298 (5): at jawOpen 0.5 to 1 the lip's lower
edge does not pass under the upper teeth's lower edge; the step is one line in jawOpen, whole at laughJawOpen and
share / 1 of itself at jawOpen 1): a point's come-down is held back so that with jawOpen at 1 and the laugh laid it
stands no lower on the seat's picture than the upper teeth's lower edge, read as lip_teeth_row.py reads it at every
place across that the point's edges reach, plus that leave. A point so held comes less than the whole way at the laugh.
face and into, where both are given (lead's B3637 and B3669 (2): the laugh that counts is the one the join draws, and
its jawOpen is not the 0.5 the step was whole at; a step in jawOpen's list is whole at one weight of the jaw alone):
face is every weight the page lays at the still (page_weights.sh's "shapes"), laid instead of presets.json's laugh,
so the step is read on the face as the page draws it, with whatever part of an earlier step in jawOpen stands at that
weight; into is the names of the shapes whose lists take the move instead of jawOpen's. A point's come-down is parted
among them by the size of each one's own move at that point (a point in one list alone gives it all to that one) and
each part is divided by that shape's weight in face, so the step is whole where those shapes stand at face's weights,
at any jawOpen, and nothing of it is laid where they are 0. share and laughJawOpen are not read then. jawOpen's list
stays as it is. A point that is in none of the lists stays and is counted.
ofTheStep (lead's B3730 (3): rough's opening fell with the whole step, so a smaller share comes first): the part of
every point's come-down that is written, 1.0 the whole step as before, less than 1 the lip stops that far short of its
own lowest edge.
theLipsOwnJawUnderM, where it is a number (lead's B3757 (3)(a): the thin dark line under the upper lip on film): a
point over the lip's lowest edge on the seat's picture is taken for the upper lip's skin when jawOpen's own y at it is
not under this number, instead of not under jawUnderM. Why, MEASURED on base s's film at the join's laugh: 43 of the 229
points of the skin before the line that stand over the lip's lowest edge go with the jaw by 15 to 27 mm (the upper lip
comes down with the jaw on this pair), so jawUnderM -0.015 took them for the jaw's and left them where they stood,
2.3 to 3.7 mm over the edge, while the rows under them that face down came down to the edge; the triangles between
drew dark over 254 px. No point with jawOpen's y under -27 mm stands over that edge, so the lower lip's skin is not
among them. The line's own points and the reading of the lip's lowest edge keep jawUnderM.
A fourth word is a JSON of a trial's own numbers, laid over the ones below and written into the record."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True
C = {"share": 2.0, "laughJawOpen": 0.5, "jawUnderM": -0.008, "facingYOver": -0.2, "leaveM": 0.0004, "spanM": 0.014, "cornerFadeM": 0.006, "frontZOverM": 0.02, "crestMostM": 0.012, "hangMostM": 0.004, "binM": 0.00025, "seatYawDeg": -17.8, "seatPitchDeg": 4.2, "jawsMoveNotUnderM": 0, "lowestEdgeOfTheLipsSkinAlone": False, "theLinesEdgesTooBetweenAcrossM": [], "notUnderTheUpperTeethsEdgeAtJawOpen1LeaveM": None, "face": None, "into": None, "ofTheStep": 1.0, "theLipsOwnJawUnderM": None}
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}
HERE = os.path.dirname(os.path.abspath(__file__))
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def one(src, dst):
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def dense(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert "sparse" not in ac and not bv.get("byteStride")
        return np.frombuffer(bytes(raw), DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]])
    P = dense(pr["attributes"]["POSITION"]).astype(np.float64); N = dense(pr["attributes"]["NORMAL"]).astype(np.float64); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int); n = len(P)
    names = list(mesh["extras"]["targetNames"])
    def moves(nm):
        ac = g["accessors"][pr["targets"][names.index(nm)]["POSITION"]]; out = np.zeros((n, 3))
        if "bufferView" in ac: out = dense(pr["targets"][names.index(nm)]["POSITION"]).astype(np.float64).copy()
        if "sparse" not in ac: return None, out, None
        sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]; o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
        out[ix] = np.frombuffer(bytes(raw), "<f4", sp["count"] * 3, o).reshape(-1, 3); return ix, out, o
    ix, J, o = moves("jawOpen"); assert ix is not None and "bufferView" not in g["accessors"][pr["targets"][names.index("jawOpen")]["POSITION"]], "jawOpen's moves are not a sparse list: not this tool's to change"
    val = J[ix].astype("<f4"); slot = np.full(n, -1); slot[ix] = np.arange(len(ix))
    INTO = list(C["into"] or []); assert bool(INTO) == bool(C["face"]), "face and into go together"
    if INTO:
        assert not C["jawsMoveNotUnderM"] and C["notUnderTheUpperTeethsEdgeAtJawOpen1LeaveM"] is None and "jawOpen" not in INTO; laugh = {k: float(w) for k, w in C["face"].items()}; assert all(laugh.get(k, 0) > 0 for k in INTO), "a shape in into stands at 0 in face"
    else: laugh = dict(json.load(open(os.path.join(HERE, "..", "presets.json")))["faces"]["laugh"]); laugh["jawOpen"] = C["laughJawOpen"]
    Q = P.copy()
    for k, w in laugh.items():
        if k in names: Q += w * (J if k == "jawOpen" else moves(k)[1])
    sb = np.zeros(n, bool); sb[np.array(ex["skinBehindTheLips"], int)] = True; sb &= part == 0
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    line = np.zeros(n, bool); line[mixed.ravel()] = True; line &= sbg; jaw = J[:, 1] < C["jawUnderM"]
    # the seat's eye: across (sx) and up (sv) on its picture, the laugh laid; a move by the head's y moves sv by uy and sx by nothing
    ya, pa = np.radians([C["seatYawDeg"], C["seatPitchDeg"]]); v = np.array([np.sin(ya) * np.cos(pa), np.sin(pa), np.cos(ya) * np.cos(pa)]); r = np.cross([0, 1, 0], v); r /= np.linalg.norm(r); u = np.cross(v, r)
    sx = Q @ r; sv = Q @ u; uy = u[1]
    L = np.nonzero(line & ~jaw)[0]; L = L[np.argsort(sx[L])]; x0, x1 = sx[L].min(), sx[L].max()
    h = sv - np.interp(sx, sx[L], sv[L])                                                            # height over the line's own points on the seat's picture
    # the lip's own lowest edge: where its skin hangs under the line's own points (no more than hangMostM), heights are read from there
    low = (part == 0) & ~jaw[grp] & (sx > x0) & (sx < x1) & (P[:, 2] > C["frontZOverM"])
    xs = np.arange(x0, x1 + C["binM"], C["binM"]); base = np.zeros(len(xs)); okp = low & ~sbg[grp] & (h > -C["hangMostM"]); lineg = np.zeros(n, bool); np.logical_or.at(lineg, grp, line & low)
    for i, j in np.unique(np.sort(np.concatenate([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]]), 1), axis=0):
        tol = C["lowestEdgeOfTheLipsSkinAlone"] and (lineg[i] or lineg[j])                              # an edge that runs to one of the line's own points
        if not ((okp[i] or lineg[i]) and (okp[j] or lineg[j])) or (h[i] >= 0 and h[j] >= 0) or sx[i] == sx[j] or (tol and not C["theLinesEdgesTooBetweenAcrossM"]): continue
        (xa, ha), (xb, hb) = sorted(((sx[i], h[i]), (sx[j], h[j]))); k0, k1 = np.searchsorted(xs, [xa, xb])
        if tol: c0, c1 = np.searchsorted(xs, C["theLinesEdgesTooBetweenAcrossM"]); k0, k1 = max(k0, c0), min(k1, c1)
        if k1 > k0: base[k0:k1] = np.minimum(base[k0:k1], ha + (hb - ha) * (xs[k0:k1] - xa) / (xb - xa))
    hl = h.copy(); h = h - np.interp(sx, xs, base)
    lowl = low if C["theLipsOwnJawUnderM"] is None else (part == 0) & ~(J[:, 1] < C["theLipsOwnJawUnderM"])[grp] & (sx > x0) & (sx < x1) & (P[:, 2] > C["frontZOverM"])
    lip = lowl & ~sbg[grp] & (h > 0) & (hl > -C["hangMostM"]); withjaw = lip & ~low
    # the crest: the points that face forward and share a triangle with a point that faces down or with the line's own
    fwd = lip & (N[:, 1] >= C["facingYOver"]); down = (lip & ~fwd & (h < C["crestMostM"])) | (line & low) | (sbg[grp] & low)
    fg = np.zeros(n, bool); np.logical_or.at(fg, grp, fwd); dg = np.zeros(n, bool); np.logical_or.at(dg, grp, down); fg &= ~dg
    first = np.zeros(n, bool); first[G[fg[G].any(1) & dg[G].any(1)].ravel()] = True; first &= fg & (h > 0) & (h < C["crestMostM"])
    F = np.nonzero(first)[0]; F = F[np.argsort(sx[F])]; hc = np.clip(np.interp(sx, sx[F], h[F]), C["leaveM"], C["crestMostM"])
    top = hc + C["spanM"]; shelf = C["leaveM"] * np.minimum(h / hc, 1.0)
    new = np.where(dg[grp] | (h <= hc), shelf, C["leaveM"] + (h - hc) * (top - C["leaveM"]) / (top - hc))
    fade = np.clip(np.minimum(sx - x0, x1 - sx) / C["cornerFadeM"], 0, 1); fade = fade * fade * (3 - 2 * fade)
    dy = np.where(lip & (h < top), (new - h) * fade / uy, 0.0)
    if C["jawsMoveNotUnderM"]: dy = np.maximum(dy, np.minimum((-C["jawsMoveNotUnderM"] - J[:, 1]) / C["share"], 0.0))   # jawOpen's own y at a point does not go under this by the step
    capped = np.zeros(n, bool)
    if C["notUnderTheUpperTeethsEdgeAtJawOpen1LeaveM"] is not None:                                 # the step is one line in jawOpen: whole at laughJawOpen, more beyond it
        Q1 = Q + (1.0 - C["laughJawOpen"]) * J; x1s = Q1 @ r; v1s = Q1 @ u; tt = tris[(part[tris] == 1).all(1)]; bt = 0.0005; xt0 = x1s[tt].min(); nb = int(np.ceil((x1s[tt].max() - xt0) / bt)); tl = np.full(nb, np.inf)
        edg = lambda t: np.unique(np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0)
        span = lambda i, j: (max(int((min(x1s[i], x1s[j]) - xt0) / bt), 0), min(int((max(x1s[i], x1s[j]) - xt0) / bt), nb - 1))
        for i, j in edg(tt):
            k0, k1 = span(i, j); tl[k0:k1 + 1] = np.minimum(tl[k0:k1 + 1], min(v1s[i], v1s[j]))     # the upper teeth's lower edge at every place across, as lip_teeth_row.py reads it
        floor = np.full(n, -np.inf); ts = tris[(part[tris] == 0).all(1)]
        for i, j in edg(ts[(np.abs(dy[grp[ts]]) > 1e-9).any(1)]):
            k0, k1 = span(i, j)
            if k1 < 0 or k0 > nb - 1: continue
            f = tl[k0:k1 + 1]; f = f[np.isfinite(f)]
            if len(f): floor[i] = max(floor[i], f.max()); floor[j] = max(floor[j], f.max())         # a point counts at every place its edges reach
        fg2 = np.full(n, -np.inf); np.maximum.at(fg2, grp, floor); v1g = v1s[grp]                   # at jawOpen 1 the point stands at v1 + share * dy * uy: no lower than the teeth's edge + the leave
        cap = np.where(np.isfinite(fg2[grp]), np.minimum((fg2[grp] + C["notUnderTheUpperTeethsEdgeAtJawOpen1LeaveM"] - v1g) / (C["share"] * uy), 0.0), -np.inf)
        capped = (dy < cap) & (np.arange(n) == grp); dy = np.maximum(dy, cap)
    dy = dy[grp] * (part == 0) * C["ofTheStep"]                                                     # copies go with their place; ofTheStep: the part of the whole come-down that is written
    want = np.abs(dy) > 1e-9
    if INTO:
        ls = [moves(k) for k in INTO]; assert all(l[0] is not None for l in ls), "a list in into is not sparse: not this tool's to change"
        size = np.array([np.linalg.norm(l[1], axis=1) * np.isin(np.arange(n), l[0]) for l in ls]); mv = want & (size.sum(0) > 0); part_ = size / np.where(size.sum(0) > 0, size.sum(0), 1.0)
        for k, (ixk, Dk, ok), pk in zip(INTO, ls, part_):
            vk = Dk[ixk].astype("<f4"); vk[:, 1] += np.where(mv[ixk], dy[ixk] * pk[ixk] / laugh[k], 0.0).astype("<f4"); raw[ok:ok + vk.nbytes] = vk.tobytes()
    else: mv = want & (slot >= 0); val[slot[mv], 1] += (C["share"] * dy[mv]).astype("<f4"); raw[o:o + val.nbytes] = val.astype("<f4").tobytes()
    open(dst, "wb").write(bytes(raw))
    under = mv & (dg[grp] | (h <= hc))
    return {"theUpperLinesOwnPlaces": int(len(L)), "pointsOfTheUpperLipOverTheLine": int(lip.sum()), "theCrestsPlaces": int(len(F)), "theCrestsHeightM": {"least": float(h[F].min()), "middle": float(np.median(h[F])), "greatest": float(h[F].max())}, "pointsThatFaceDown": int((dg[grp] & lip).sum()), "pointsOfTheLipThatGoWithTheJawUnderJawUnderM": int(withjaw.sum()),
            "theLipsLowestEdgeUnderTheLineM": {"greatest": float(-base.min()), "middle": float(-np.median(base))}, "pointsMoved": int(mv.sum()), "ofThemUnderTheCrest": int(under.sum()), "pointsNotInJawOpensListThatStay": int((want & ~mv).sum()), "greatestComeDownWithTheStepWholeM": float(-dy[mv].min()) if mv.any() else 0.0,
            "theLinesOwnPointsMoved": int((mv & line).sum()), "placesHeldBackSoThatTheLipStaysOverTheTeethsEdgeAtJawOpen1": int(capped.sum()), "coloursChanged": 0, "restPlacesMoved": 0,
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip() for p in (src, dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    out = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "step": dict(C)}
    for t in ("film", "rough"): out[t] = one(os.path.join(src, "vince-head.%s.glb" % t), os.path.join(dst, "vince-head.%s.glb" % t))
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "what"}))
