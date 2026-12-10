#!/usr/bin/env python3
"""line_paint.py <folder with the placed vince-head.{film,rough}.glb> <out folder> <record json>
The ONE make of the trial "line paint" (the lead's B5959 (3)); its rule, numbered 1 to 7, and its bars: line_paint.bars.txt, committed before this file.
On each tier's placed file: the places of the lips that lie on the line's px at the join's rest (step C's page pose), from the seat and from the close
view, take lip_shade.py's dark (COLOR_0's three colours times tripo.json's fit.lipShade.factor, rounded as lip_shade.py rounds). No point is moved, no
triangle added, no shape target touched, no byte added: the bytes that change lie in COLOR_0's rows alone. Then the byte check (f) and, with no bar, a
forecast of R1 by the raster's unlit colour over the held stills (a SUM, not a measure).
The raster and camera sum are shade_sum.py's own lines (/tmp/vh/seam/shade_sum.py as pushed on scratch/vince_head_second-tools), taken up to its first
table. Run from the clone under ulimit -v 3000000 with python3 -B. Writes the two made files and the record; draws nothing. No line is cut."""
import sys, os, io, json, struct, hashlib, subprocess, contextlib, numpy as np
from PIL import Image
sys.dont_write_bytecode = True
SRCP = "/tmp/vh/seam/shade_sum.py"; SRC = open(SRCP).read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
CAMS = (("seat", "0,1.25,0.898,-0.859,1.23,0,70", 3), ("close", "0,1.25,0.898,-0.827,1.26,0,13.3", 18))
POSE_C = "/tmp/vh/joinrest/L_C_%s/restb.%s.json"; POSE_B = "/tmp/vh/pw/restb.%s.json"
STILL = {("film", "join"): "/tmp/vh/joinrest/L_C_film/vince_film_seat_rest.png", ("rough", "join"): "/tmp/vh/joinrest/L_C_rough/vince_rough_seat_rest.png",
         ("film", "bare"): "/tmp/vh/lower4/drawB/vince_film_seat_rest.png", ("rough", "bare"): "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png"}
W709 = np.array([0.2126, 0.7152, 0.0722]); X0, YLO, YHI = 624, 363, 369; MID = list(range(X0 + 13, X0 + 24)); CW = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}; CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
src, dst, rec = sys.argv[1:4]; assert "references/approved" not in src + dst; os.makedirs(dst, exist_ok=True)
FACTOR = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]["factor"]; GOES = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]["goesWithTheJawUnderM"]
blob = lambda p: subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()


def raster(glb, pw, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pw, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns


def cells(ns, r0, r1, c0, c1):
    """For the cells of rows r0..r1-1 and columns c0..c1-1 (absolute cell numbers): for each cell that shows a triangle of the head's draw, its row,
    its column, its triangle's three corners and the three shares of the cell's middle; (the shares are the screen's)."""
    S = ns["S"]; T0 = ns["T0"]; X = ns["X"]; Y = ns["Y"]; a = r0 - ns["y0b"]; b = c0 - ns["x0b"]; assert a >= 0 and b >= 0
    tid = ns["tid"][a:a + (r1 - r0), b:b + (c1 - c0)]; ok = (tid >= 0) & (tid < len(T0)); iy, ix = np.nonzero(ok); tr = T0[tid[iy, ix]]; qx = ix + b + 0.5; qy = iy + a + 0.5
    xa, ya, xb, yb, xc, yc = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
    d = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); d = np.where(abs(d) < 1e-9, 1e-9, d)
    b0 = ((yb - yc) * (qx - xc) + (xc - xb) * (qy - yc)) / d; b1 = ((yc - ya) * (qx - xc) + (xa - xc) * (qy - yc)) / d
    return iy + r0, ix + c0, tr, np.clip(np.stack([b0, b1, 1 - b0 - b1], 1), 0, 1)


def unlit(ns, col01, x, y):
    """The unlit colour's luma, in linear light, of px x, y: the mean over its cells that show the head's draw of the texel times COLOR_0."""
    S = ns["S"]; ry, cx, tr, B = cells(ns, y * S, y * S + S, x * S, x * S + S)
    if not len(tr): return float("nan")
    B = B / B.sum(1)[:, None]; uv = (ns["UV"][tr] * B[:, :, None]).sum(1); c = (col01[tr] * B[:, :, None]).sum(1); img = ns["img"]; Hh, Ww = img.shape[:2]
    tx = img[np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1)]
    return float(((ns["lin"](tx) * c) @ W709).mean())


def line_px(ns, margin):
    """Rule 3 and 4: the px columns between the outermost of the line's own points; in each, the ONE px row that holds the most of the meeting cells."""
    S = ns["S"]; n = ns["nHead"]; part = ns["part"]; sk = ns["num"]["skin"]; skin = part == sk; lower = skin & (ns["Jm"][:, 1] < GOES); own = ns["line"] & skin
    Xp = (ns["X"][:n] + ns["x0b"]) / S; Yp = (ns["Y"][:n] + ns["y0b"]) / S
    ca, cb = int(np.floor(Xp[own].min())), int(np.floor(Xp[own].max())); ra, rb = int(np.floor(Yp[own].min())) - margin, int(np.floor(Yp[own].max())) + margin
    out = {}; none = []
    for c in range(ca, cb + 1):
        ry, cx, tr, B = cells(ns, ra * S, (rb + 1) * S, c * S, c * S + S); near = tr[np.arange(len(tr)), np.argmax(B, 1)] if len(tr) else np.zeros(0, int)
        code = np.zeros(((rb + 1 - ra) * S, S), int); ok = skin[near]; code[ry[ok] - ra * S, cx[ok] - c * S] = np.where(lower[near[ok]], 2, 1); votes = {}
        for k in range(S):
            lo = np.nonzero(code[:, k] == 2)[0]
            if not len(lo): continue
            up = np.nonzero(code[:lo[0], k] == 1)[0]
            if not len(up): continue
            for i in (up[-1], lo[0]): votes[ra + int(i) // S] = votes.get(ra + int(i) // S, 0) + 1
        if not votes: none.append(c); continue
        best = max(votes.values()); out[c] = min(r for r, v in votes.items() if v == best)
    return out, none, (ca, cb, ra, rb), lower, skin, own


def one(tier):
    glb = os.path.join(src, "vince-head.%s.glb" % tier); made = os.path.join(dst, "vince-head.%s.glb" % tier); pw = POSE_C % (tier, tier); picked = {}; R = {"placed": {"bytes": os.path.getsize(glb), "blob": blob(glb)}, "pose": pw}
    print("===== %s: the placed file %s, %d B, blob %s; the pose %s, shapes %s" % (tier, glb, os.path.getsize(glb), blob(glb), pw, json.dumps(json.load(open(pw))["shapes"])))
    keep = {}
    for vn, cam, margin in CAMS:
        ns = raster(glb, pw, cam); S = ns["S"]; lp_, none, (ca, cb, ra, rb), lower, skin, own = line_px(ns, margin); got = set()
        for c, r in lp_.items():
            ry, cx, tr, B = cells(ns, r * S, r * S + S, c * S, c * S + S)
            if len(tr): near = tr[np.arange(len(tr)), np.argmax(B, 1)]; got.update(int(v) for v in near[skin[near]])
        picked[vn] = got; rows = sorted(set(lp_.values()))
        print("%s %s: 1 px is %.3f mm at the lips; columns x %d..%d (%d), rows searched y %d..%d; columns with a line's px %d, with no meeting %d %s; the line's px rows y %d..%d; places on the line's px %d (upper %d, lower %d)" % (
            tier, vn, ns["mmpx"], ca, cb, cb - ca + 1, ra, rb, len(lp_), len(none), none, rows[0], rows[-1], len(got), sum(1 for v in got if not lower[v]), sum(1 for v in got if lower[v])))
        print("   %s %s, the line's px row by column: %s" % (tier, vn, " ".join("%d:%d" % (c, r) for c, r in sorted(lp_.items()))))
        if vn == "seat": keep = {"ns": ns, "lp": lp_}
        else: del ns
    ns = keep["ns"]; n = ns["nHead"]; pid = ns["pid"]; cls = ns["cls"]; Craw = np.asarray(ns["Craw"]).astype(int); lower = ns["part"] == ns["num"]["skin"]; lower = lower & (ns["Jm"][:, 1] < GOES)
    both = picked["seat"] | picked["close"]; grp = set(int(pid[v]) for v in both); assert -1 not in grp
    allc = np.nonzero(np.isin(pid, list(grp)) & (pid >= 0))[0]; shaded = (Craw[allc] <= 20).all(1); paint = allc[~shaded]
    print("%s: places on a line's px: from the seat %d, from the close view %d, from both %d, either %d; with their copies across a seam %d points; of them shaded today and left %d; POINTS PAINTED %d (upper %d, lower %d)" % (
        tier, len(picked["seat"]), len(picked["close"]), len(picked["seat"] & picked["close"]), len(both), len(allc), int(shaded.sum()), len(paint), int((~lower[paint]).sum()), int(lower[paint].sum())))
    print("%s: the points painted by lip_shade.py's kinds: %s" % (tier, "; ".join("%s %d" % (ns["CN"][k], int((cls[paint] == k).sum())) for k in range(6))))
    print("%s: the points painted, their colours today (three numbers): least %s, greatest %s; of them at 255, 255, 255: %d" % (tier, Craw[paint].min(0).tolist(), Craw[paint].max(0).tolist(), int((Craw[paint] == 255).all(1).sum())))
    P0 = ns["h"]["P"]; print("%s: the points painted stand, at rest in the file, x %.1f .. %.1f mm of the middle, y %.1f .. %.1f mm, z %.1f .. %.1f mm" % (tier, P0[paint, 0].min() * 1000, P0[paint, 0].max() * 1000, P0[paint, 1].min() * 1000, P0[paint, 1].max() * 1000, P0[paint, 2].min() * 1000, P0[paint, 2].max() * 1000))
    # the paint, as lip_shade.py writes it
    raw = bytearray(open(glb, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [nd for nd in g["nodes"] if nd.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]
    def rng(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert not bv.get("byteStride"); o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0); return o, o + ac["count"] * CW[ac["type"]] * CS[ac["componentType"]], ac
    o, e, ac = rng(pr["attributes"]["COLOR_0"]); assert "sparse" not in ac and ac["componentType"] == 5121 and ac["type"] == "VEC4" and ac["count"] == n
    col = np.frombuffer(bytes(raw), "u1", n * 4, o).reshape(-1, 4).copy(); was = col.copy(); f = np.ones(n); f[paint] = FACTOR
    col[:, :3] = np.round(col[:, :3] * f[:, None]).astype(np.uint8); raw[o:o + n * 4] = col.tobytes(); open(made, "wb").write(bytes(raw))
    # (f) the byte check, made on the two files as they lie
    A = np.frombuffer(open(glb, "rb").read(), "u1"); Bm = np.frombuffer(open(made, "rb").read(), "u1"); same_len = len(A) == len(Bm); d = np.nonzero(A != Bm)[0] if same_len else np.zeros(0, int)
    inside = bool(len(d) == 0 or (d.min() >= o and d.max() < e)); rowsd = np.unique((d - o) // 4) if inside else np.zeros(0, int); fourth = int(((d - o) % 4 == 3).sum()) if inside else -1
    users = [i for i, a_ in enumerate(g["accessors"]) if a_.get("bufferView") == ac["bufferView"]] + [i for i, a_ in enumerate(g["accessors"]) if "sparse" in a_ and ac["bufferView"] in (a_["sparse"]["indices"]["bufferView"], a_["sparse"]["values"]["bufferView"])]
    def same(i):
        a_ = g["accessors"][i]; ok = True
        if "bufferView" in a_: s_, e_, _ = rng(i); ok = ok and bool((A[s_:e_] == Bm[s_:e_]).all())
        if "sparse" in a_:
            for part_, w_ in ((a_["sparse"]["indices"], CS[a_["sparse"]["indices"]["componentType"]]), (a_["sparse"]["values"], CW[a_["type"]] * CS[a_["componentType"]])):
                bv = g["bufferViews"][part_["bufferView"]]; s_ = b0 + bv.get("byteOffset", 0) + part_.get("byteOffset", 0); e_ = s_ + a_["sparse"]["count"] * w_; ok = ok and bool((A[s_:e_] == Bm[s_:e_]).all())
        return ok
    tg = pr["targets"]; tdiff = sum(1 for t in tg if not all(same(i) for i in t.values())); gm = json.loads(bytes(Bm[20:20 + jl]))
    F = {"lengthSame": same_len, "bytes": [int(len(A)), int(len(Bm))], "bytesThatDiffer": int(len(d)), "allInsideColor0Rows": inside, "rowsThatDiffer": int(len(rowsd)), "rowsThatDifferNotPainted": int(len(set(rowsd.tolist()) - set(paint.tolist()))), "paintedRowsThatDoNotDiffer": int(len(set(paint.tolist()) - set(rowsd.tolist()))),
         "fourthNumbersThatDiffer": fourth, "wordsAtTheHeadSame": bool((A[:b0] == Bm[:b0]).all()), "positionSame": same(pr["attributes"]["POSITION"]), "trianglesSame": same(pr["indices"]), "points": [g["accessors"][pr["attributes"]["POSITION"]]["count"], gm["accessors"][pr["attributes"]["POSITION"]]["count"]],
         "triangles": [g["accessors"][pr["indices"]]["count"] // 3, gm["accessors"][pr["indices"]]["count"] // 3], "targets": len(tg), "targetsThatDiffer": tdiff, "accessorsThatShareColor0sPart": users}
    print("%s (f): the made file %s, %d B (placed %d B; added %d B), blob %s, sha256 %s" % (tier, made, len(Bm), len(A), len(Bm) - len(A), blob(made), hashlib.sha256(bytes(Bm)).hexdigest()))
    print("%s (f): bytes that differ %d; all inside the rows of COLOR_0 of the head's draw: %s; rows that differ %d; of them not a painted point's %d; painted points whose row does not differ %d; fourth numbers that differ %d" % (tier, F["bytesThatDiffer"], "YES" if inside else "NO", F["rowsThatDiffer"], F["rowsThatDifferNotPainted"], F["paintedRowsThatDoNotDiffer"], fourth))
    print("%s (f): points %d and %d, POSITION's bytes the same: %s (points moved %s); triangles %d and %d, the list's bytes the same: %s (triangles added %d); shape targets %d, differing in any byte of any of their rows %d; the words at the file's head the same bytes: %s; accessors that lie in COLOR_0's part of the file: %s (COLOR_0 is accessor %d)" % (
        tier, F["points"][0], F["points"][1], "YES" if F["positionSame"] else "NO", "0" if F["positionSame"] else "NOT 0", F["triangles"][0], F["triangles"][1], "YES" if F["trianglesSame"] else "NO", F["triangles"][1] - F["triangles"][0], len(tg), tdiff, "YES" if F["wordsAtTheHeadSame"] else "NO", users, pr["attributes"]["COLOR_0"]))
    okf = same_len and inside and F["rowsThatDifferNotPainted"] == 0 and fourth == 0 and F["positionSame"] and F["trianglesSame"] and tdiff == 0 and F["wordsAtTheHeadSame"] and F["points"][0] == F["points"][1] and F["triangles"][0] == F["triangles"][1]
    print("%s (f): points moved 0, triangles added 0, targets differing 0, by the byte check: %s" % (tier, "MET" if okf else "NOT MET"))
    # the forecast (a SUM): the held still's luma times the raster's unlit change, px by px; R1 by lips_line_rest.py's own lines
    c0 = was[:, :3].astype(float) / 255.0; c1 = col[:, :3].astype(float) / 255.0; lin = ns["lin"]; enc = ns["enc"]
    for pn in ("join", "bare"):
        if pn == "bare": del ns; ns = raster(glb, POSE_B % tier, CAMS[0][1])
        L = (np.asarray(Image.open(STILL[(tier, pn)]).convert("RGB")).astype(float) * W709).sum(2); ys = list(range(YLO, YHI + 1)); row = ys[int(np.argmin([L[y, MID].mean() for y in ys]))]; Lf = L.copy()
        for x in MID:
            for y in range(row - 4, row + 5):
                u0 = unlit(ns, c0, x, y); u1 = unlit(ns, c1, x, y)
                if u0 == u0 and u0 > 0: Lf[y, x] = float(enc(lin(np.array(L[y, x])) * (u1 / u0)))
        def r1(Lx):
            sh = []; ln_ = []
            for x in MID:
                c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([Lx[y, x] for y in c]))]; ln = Lx[y1, x]; lp = (Lx[y1 - 2, x] + Lx[y1 + 2, x]) / 2; sh.append(1 - ln / lp); ln_.append(ln)
            return float(np.median(sh)), float(np.median(ln_)), sum(1 for s in sh if s >= 0.51)
        a_ = r1(L); b_ = r1(Lf)
        print("%s FORECAST (a SUM, no bar), the %s rest, the seat's held still %s, row y %d: R1 today %.3f (ln middle %.1f, columns of 11 at 0.51 or over %d); with the paint, by the unlit change px by px: R1 %.3f (ln middle %.1f, columns %d)" % (tier, pn, STILL[(tier, pn)], row, a_[0], a_[1], a_[2], b_[0], b_[1], b_[2]))
        R["forecast_" + pn] = {"today": a_, "withThePaint": b_}
    del ns
    R.update({"made": {"bytes": int(len(Bm)), "blob": blob(made), "sha256": hashlib.sha256(bytes(Bm)).hexdigest()}, "painted": [int(v) for v in paint], "onTheLinesPx": {k: sorted(v) for k, v in picked.items()}, "f": F, "fMet": bool(okf)})
    return R


if __name__ == "__main__":
    print("line_paint.py: factor %s, goesWithTheJawUnderM %s (tripo.json, blob %s); the raster's lines from %s, blob %s; this tool's blob %s" % (FACTOR, GOES, blob("pipeline/heads/vince/tripo/tripo.json"), SRCP, blob(SRCP), blob(os.path.abspath(__file__))))
    out = {"factor": FACTOR, "goesWithTheJawUnderM": GOES}
    for t in ("rough", "film"): out[t] = one(t)
    json.dump(out, open(rec, "w"), indent=1)
