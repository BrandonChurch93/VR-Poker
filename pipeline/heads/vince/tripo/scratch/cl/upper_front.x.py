"""upper_front.py <folder with vince-head.{film,rough}.glb> <out folder> [<record json> [<json of a trial's numbers>]]

A trial by places (lead's B3157 (3): the upper lip over the upper teeth), made on a pair that is already built, in
jawOpen's move alone. Why: the head's shapes carry places and no facings, so the page shades a moved point by its rest
facing; the upper lip's underside (the rows between the line's own points and the lip's crest) faces down at rest, and
in the laugh it stands open to the seat over the teeth and draws dark. The step: with the laugh's face laid (presets.json's
laugh with jawOpen at laughJawOpen), every point of the upper lip's skin before the line (it does not go with the jaw:
jawOpen's move not under jawUnderM) that stands over the lip's own lowest edge at its own x comes down, by height alone
(the head's y), onto a new height. The lowest edge is the line's own points' height, or where the lip's skin hangs
under them (no more than hangMostM) that height, read at every binM across the mouth as the least height there of
the edges between two points of that skin. A point that stands before that edge (the head's z) stops higher by
seatLooksDownTan times how far before it stands, since the seat's eye sees it that much lower (0.073: 4.2 degrees): the heights from 0 to the crest's go to 0 to leaveM, the heights from the crest's to the
crest's + spanM go to leaveM to the crest's + spanM, and above that nothing moves; a point that faces down (its rest
facing's y under facingYOver, standing under crestMostM) goes no higher than leaveM. The crest is the points that face
forward and share a triangle with a point that faces down or with the line's own; the crest's height at an x is read
between them across the mouth, and is no more than crestMostM. So the rows that face forward come down to stand at the
line's level, and the rows that face down lie as a shelf behind them. Toward each end of the line the step fades to nothing over cornerFadeM. The move is written into
jawOpen's list times its share, so it is whole at jawOpen 1 / share. The line's own points stay. Places are taken as
one across a seam. No point is added, no rest place, no colour and no texel changes; each file keeps its count of bytes
(the least and greatest written beside jawOpen's moves in the file's text are left as they were). A point that is not
in jawOpen's list stays and is counted.
A fourth word is a JSON of a trial's own numbers, laid over the ones below and written into the record."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True
C = {"share": 2.0, "laughJawOpen": 0.5, "jawUnderM": -0.008, "facingYOver": -0.2, "leaveM": 0.0004, "spanM": 0.014, "cornerFadeM": 0.006, "frontZOverM": 0.02, "crestMostM": 0.012, "hangMostM": 0.004, "binM": 0.00025, "seatLooksDownTan": 0.073}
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
    laugh = dict(json.load(open(os.path.join(HERE, "..", "presets.json")))["faces"]["laugh"]); laugh["jawOpen"] = C["laughJawOpen"]; Q = P.copy()
    for k, w in laugh.items():
        if k in names: Q += w * (J if k == "jawOpen" else moves(k)[1])
    sb = np.zeros(n, bool); sb[np.array(ex["skinBehindTheLips"], int)] = True; sb &= part == 0
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    line = np.zeros(n, bool); line[mixed.ravel()] = True; line &= sbg; jaw = J[:, 1] < C["jawUnderM"]
    L = np.nonzero(line & ~jaw)[0]; L = L[np.argsort(P[L, 0])]; x0, x1 = P[L, 0].min(), P[L, 0].max()
    h = Q[:, 1] - np.interp(P[:, 0], P[L, 0], Q[L, 1])                                              # height over the line's own points at the point's own x, the laugh laid
    # the lip's own lowest edge: where its skin hangs under the line's own points (no more than hangMostM), heights are read from there
    low = (part == 0) & ~jaw[grp] & (P[:, 0] > x0) & (P[:, 0] < x1) & (P[:, 2] > C["frontZOverM"]); hang = low & ~sbg[grp] & (h <= 0) & (h > -C["hangMostM"])
    xs = np.arange(x0, x1 + C["binM"], C["binM"]); base = np.zeros(len(xs)); okp = low & ~sbg[grp] & (h > -C["hangMostM"]); bz = np.interp(xs, P[L, 0], Q[L, 2])
    for i, j in np.unique(np.sort(np.concatenate([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]]), 1), axis=0):
        if not (okp[i] and okp[j]) or (h[i] >= 0 and h[j] >= 0) or P[i, 0] == P[j, 0]: continue
        (xa, ha, za), (xb, hb, zb) = sorted(((P[i, 0], h[i], Q[i, 2]), (P[j, 0], h[j], Q[j, 2]))); k0, k1 = np.searchsorted(xs, [xa, xb]); t = (xs[k0:k1] - xa) / (xb - xa); hh = ha + (hb - ha) * t
        under = hh < base[k0:k1]; base[k0:k1][under] = hh[under]; bz[k0:k1][under] = (za + (zb - za) * t)[under]
    hl = h.copy(); h = h - np.interp(P[:, 0], xs, base)
    lip = low & ~sbg[grp] & (h > 0) & (hl > -C["hangMostM"])
    # the crest: the points that face forward and share a triangle with a point that faces down or with the line's own
    fwd = lip & (N[:, 1] >= C["facingYOver"]); down = (lip & ~fwd & (h < C["crestMostM"])) | (line & low) | (sbg[grp] & low)
    fg = np.zeros(n, bool); np.logical_or.at(fg, grp, fwd); dg = np.zeros(n, bool); np.logical_or.at(dg, grp, down); fg &= ~dg
    first = np.zeros(n, bool); first[G[fg[G].any(1) & dg[G].any(1)].ravel()] = True; first &= fg & (h > 0) & (h < C["crestMostM"])
    F = np.nonzero(first)[0]; F = F[np.argsort(P[F, 0])]; hc = np.clip(np.interp(P[:, 0], P[F, 0], h[F]), C["leaveM"], C["crestMostM"])
    lift = C["seatLooksDownTan"] * np.maximum(Q[:, 2] - np.interp(P[:, 0], xs, bz), 0.0); foot = C["leaveM"] + lift   # a point that stands before the edge is seen lower from the seat: it stops that much higher
    top = hc + C["spanM"]; shelf = foot * np.minimum(h / hc, 1.0)
    new = np.minimum(np.where(dg[grp] | (h <= hc), shelf, foot + (h - hc) * (top - foot) / (top - hc)), h)
    fade = np.clip(np.minimum(P[:, 0] - x0, x1 - P[:, 0]) / C["cornerFadeM"], 0, 1); fade = fade * fade * (3 - 2 * fade)
    dy = np.where(lip & (h < top), (new - h) * fade, 0.0); dy = dy[grp] * (part == 0)                # copies go with their place
    want = np.abs(dy) > 1e-9; mv = want & (slot >= 0); val[slot[mv], 1] += (C["share"] * dy[mv]).astype("<f4"); raw[o:o + val.nbytes] = val.astype("<f4").tobytes()
    open(dst, "wb").write(bytes(raw))
    under = mv & (dg[grp] | (h <= hc))
    return {"theUpperLinesOwnPlaces": int(len(L)), "pointsOfTheUpperLipOverTheLine": int(lip.sum()), "theCrestsPlaces": int(len(F)), "theCrestsHeightM": {"least": float(h[F].min()), "middle": float(np.median(h[F])), "greatest": float(h[F].max())}, "pointsThatFaceDown": int((dg[grp] & lip).sum()),
            "theLipsLowestEdgeUnderTheLineM": {"greatest": float(-base.min()), "middle": float(-np.median(base))}, "pointsMoved": int(mv.sum()), "ofThemUnderTheCrest": int(under.sum()), "pointsNotInJawOpensListThatStay": int((want & (slot < 0)).sum()), "greatestComeDownWithTheStepWholeM": float(-dy[mv].min()) if mv.any() else 0.0,
            "theLinesOwnPointsMoved": int((mv & line).sum()), "coloursChanged": 0, "restPlacesMoved": 0,
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip() for p in (src, dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    out = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "step": dict(C)}
    for t in ("film", "rough"): out[t] = one(os.path.join(src, "vince-head.%s.glb" % t), os.path.join(dst, "vince-head.%s.glb" % t))
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "what"}))
