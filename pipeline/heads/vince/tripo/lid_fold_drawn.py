#!/usr/bin/env python3
"""lid_fold_drawn.py <the work folder no_look.sh drew into> <folder with the pair> <his file> <out json> <commit> <changes> <the game's commit> [<overlay folder>]

The row of the dark fold over the upper lids and the dark line along their edge as the page draws them with no look and
no shape (lead's B2502 (6), B2578 (3)), bound in two rows by the lead's B2710 (1): (a) the pair with the mesh named head in the plain
standard material against his file's still (his file has that kind of material from the loader), the head builder's row; (b) the pair
as the page draws it against the same still, an EXPECTED FAILURE that names the light's builder and B2707 and ends nothing;
lid_fold_drawn.json says what is read and holds the bar. Reads the stills no_look.sh drew into its work folder
(nolook/ and look/<tier>.<player|cards>.png and .json, his/rough.<player|cards>.png and .json; plain/ too where fold_plain.sh drew it) and his file itself where it lies;
his file is not written and not copied into the tree. With an overlay folder (a trial, outside the tree) each still is
written again there with the line's px red, the fold's px green and the px beside them blue. Ends 1 where a reading of row (a) stands under its bar or row (a) is not read.
STILLS_DRAWN_AT in the environment says which commit no_look.sh drew the stills from when that is an earlier one holding the same pair.
"""
import hashlib, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import binary_dilation

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "lid_fold_drawn.json"))); K = json.load(open(os.path.join(here, "tripo.json")))
work, folder, src, out, commit, changes, gamec = sys.argv[1:8]; over = sys.argv[8] if len(sys.argv) > 8 else None
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


def glb(p):
    f = open(p, "rb"); f.read(12); jl, _ = struct.unpack("<II", f.read(8)); J = json.loads(f.read(jl)); f.read(8); off = f.tell(); f.close()
    return J, np.memmap(p, dtype=np.uint8, mode="r", offset=off)


# ---- his surface round the eyes, in the head's frame
assert sha(src) == K["sha256"], "not the file Brandon sent"
J, mm = glb(src)


def acc0(i, dt, n):
    a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(mm[o:o + a["count"] * n * np.dtype(dt).itemsize].tobytes(), dtype=dt).reshape(-1, n)


pr0 = J["meshes"][0]["primitives"][0]; F = K["frame"]; s_ = F["metresAUnit"]; origin = np.array([F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s_])
P0 = (acc0(pr0["attributes"]["POSITION"], "<f4", 3).astype(np.float64) - origin) * s_; I0 = acc0(pr0["indices"], "<u4", 1).reshape(-1, 3).astype(np.int64)
kind_t = np.load(os.path.join(here, K["fit"]["kinds"]["file"]))["kind"]; assert len(kind_t) == len(I0), "the kinds are not this file's triangles"
Jf, mf = glb(os.path.join(folder, "vince-head.film.glb"))
balls = {side: np.array(next(n for n in Jf["nodes"] if n.get("name") == nm)["translation"], float) for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R"))}
def quat_z(q):
    x, y, z, w = q; return np.array([2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)])


def accf(i):
    a = Jf["accessors"][i]; bv = Jf["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(mf[o:o + a["count"] * 12].tobytes(), dtype="<f4").reshape(-1, 3).astype(float)


disc = {}
for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
    nd = next(n for n in Jf["nodes"] if n.get("name") == nm); pb = accf(Jf["meshes"][nd["mesh"]]["primitives"][0]["attributes"]["POSITION"]); rb = np.linalg.norm(pb, axis=1)
    disc[side] = {"forward": quat_z(nd["rotation"]), "halfDeg": float(np.degrees(np.arccos(np.clip(pb[:, 2] / rb, -1, 1)))[rb < rb.max() - C["capUnderM"]].max())}
nearp = np.zeros(len(P0), bool)
for c in balls.values():
    nearp |= np.linalg.norm(P0 - c, axis=1) < C["withinM"] + C["hisSurfaceBeyondM"]
tsel = nearp[I0].all(1); It = I0[tsel]; kt = kind_t[tsel]; used = np.unique(It)
Pu, inv = np.unique(P0[used], axis=0, return_inverse=True); re = -np.ones(len(P0), dtype=np.int64); re[used] = inv.reshape(-1); Tt = re[It]   # a place his file writes twice (a seam of his pictures) is one place
whole = (Tt[:, 0] != Tt[:, 1]) & (Tt[:, 1] != Tt[:, 2]) & (Tt[:, 0] != Tt[:, 2]); Tt = Tt[whole]; kt = kt[whole]
fn = np.cross(Pu[Tt[:, 1]] - Pu[Tt[:, 0]], Pu[Tt[:, 2]] - Pu[Tt[:, 0]]); N = np.zeros_like(Pu)
for k_ in range(3):
    np.add.at(N, Tt[:, k_], fn)
N = unit(N); skin_t = kt == 1
tree = cKDTree(Pu); cen = Pu + C["ballM"] * N; near, _ = tree.query(cen, k=1); near = near[:, None]                # the nearest place of his surface to the ball's middle (the place itself stands ballM off)
inside = C["ballM"] - near[:, 0]; fold_p = inside >= C["inM"]
side_of = {}
for side, c in balls.items():
    side_of[side] = (np.linalg.norm(Pu - c, axis=1) < C["withinM"]) & (Pu[:, 1] - c[1] > C["aboveM"])

# his places laid over his triangles, every placeEveryM
A, B, D = Pu[Tt[:, 0]], Pu[Tt[:, 1]], Pu[Tt[:, 2]]
kk = np.clip(np.ceil(np.maximum.reduce([np.linalg.norm(B - A, axis=1), np.linalg.norm(D - B, axis=1), np.linalg.norm(A - D, axis=1)]) / C["placeEveryM"]), 1, 40).astype(int)
S, SF, SK, SE, SY, SD = [], [], [], [], [], []
eye_p = np.zeros(len(Pu), np.int8); eye_p[side_of["left"]] = 1; eye_p[side_of["right"] & (eye_p == 0)] = 2
for k in np.unique(kk):
    m = kk == k; t = Tt[m]; f3 = fold_p[t].astype(float); e3 = eye_p[t]
    for a_ in range(k + 1):
        for b_ in range(k + 1 - a_):
            w = np.array([1 - (a_ + b_) / k, a_ / k, b_ / k])
            S.append((Pu[t] * w[None, :, None]).sum(1)); SF.append((f3 * w[None, :]).sum(1) > 0.5); SK.append(skin_t[m]); SY.append(kt[m] == 5)
            SE.append(np.where((e3 == e3[:, :1]).all(1), e3[:, 0], 0))
S = np.vstack(S); SF = np.concatenate(SF); SK = np.concatenate(SK); SE = np.concatenate(SE); SY = np.concatenate(SY)
SD = np.zeros(len(S), bool)                                              # his places inside the painted disc's cone and discBesideDeg round it
for side, c in balls.items():
    v = unit(S - c); SD |= SY & (np.linalg.norm(S - c, axis=1) < 0.04) & (np.degrees(np.arccos(np.clip(v @ disc[side]["forward"], -1, 1))) < disc[side]["halfDeg"] + C["discBesideDeg"])
S4 = np.hstack([S, np.ones((len(S), 1))])


def lay(js):
    """each px's kept place: (fold?, skin?, eye) of the place nearest the lens there"""
    L = js["lens"]; VP = np.array(L["viewProjection"], float).reshape(4, 4).T; M = np.array(L["headInTheRoom"], float).reshape(4, 4).T; PX = js["px"]
    R = S4 @ M.T; q = R @ VP.T; ok = q[:, 3] > 1e-9; x = (q[:, 0] / q[:, 3] + 1) / 2 * PX; y = (1 - q[:, 1] / q[:, 3]) / 2 * PX
    d = np.linalg.norm(R[:, :3] - np.array(L["lensInTheRoom"], float), axis=1)
    xi = np.floor(x).astype(np.int64); yi = np.floor(y).astype(np.int64); ok &= (xi >= 0) & (xi < PX) & (yi >= 0) & (yi < PX)
    idx = np.nonzero(ok)[0]; flat = yi[idx] * PX + xi[idx]; o = np.lexsort((d[idx], flat)); flat = flat[o]; idx = idx[o]
    first = np.ones(len(flat), bool); first[1:] = flat[1:] != flat[:-1]; kept = -np.ones(PX * PX, dtype=np.int64); kept[flat[first]] = idx[first]
    kept = kept.reshape(PX, PX); has = kept >= 0; k0 = np.where(has, kept, 0)
    return has, has & SF[k0] & SK[k0], has & SK[k0] & ~SF[k0], np.where(has, SE[k0], 0), M, VP, PX, has & SY[k0], has & SK[k0], has & SD[k0]


def luma(p):
    a = np.asarray(Image.open(p).convert("RGB"), float); return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


rows = {}; not_met = []; expected = []; blobs = {}; said = []; laid = {}


def up(mask, a, b):
    """the px that stand a to b px straight over a px of the mask"""
    o = np.zeros_like(mask)
    for d in range(a, b + 1):
        o[:-d] |= mask[d:]
    return o


def dark(l, f, b):
    return float(l[f].mean()), float(l[b].mean())


def read(tag, tier, name, side, e, key, f, b, lh, lp, least, bar, bound, what):
    nf, nb = int(f.sum()), int(b.sum()); r = {"px": nf, "pxBesideIt": nb}
    if nf and nb:
        hf, hb = dark(lh, f, b); pf, pb = dark(lp, f, b)
        r.update({"hisFile": {"luma": round(hf, 1), "lumaBesideIt": round(hb, 1), "dark": round(1 - hf / hb, 3)}, "thePair": {"luma": round(pf, 1), "lumaBesideIt": round(pb, 1), "dark": round(1 - pf / pb, 3)},
                  "thePairsDarkOverHis": round((1 - pf / pb) / (1 - hf / hb), 3) if hf < hb else None})
        if bound:
            r["bar"] = bar
            if nf < least or r["thePairsDarkOverHis"] is None:
                r["bound"] = False; said.append("%s %s %s, %s: %d px show, read and not bound" % (tier, name, side, what, nf))
            else:
                r["bound"] = True; r["met"] = bool(r["thePairsDarkOverHis"] >= bar); r["row"] = C["rows"][bound]
                if not r["met"]:
                    (not_met if bound == "a" else expected).append(("" if bound == "a" else C["expectedFailureSays"] + ": ") + "%s, %s (tick %d), his %s eye, %s: drawn %.3f as dark against the skin beside it as his file's (%.3f against %.3f), bar %.2f" % (tier, name, e["tick"], side, what, r["thePairsDarkOverHis"], 1 - pf / pb, 1 - hf / hb, bar))
    e[key] = r


for tier in ("film", "rough"):
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", os.path.join(folder, "vince-head.%s.glb" % tier)]).decode().strip()
    rows[tier] = {}
    for name in ("player", "cards"):
        hj = os.path.join(work, "his", "rough.%s.json" % name)
        if not os.path.exists(hj):
            continue
        jh = json.load(open(hj)); lh = luma(hj[:-5] + ".png")
        if name not in laid:
            laid[name] = lay(jh)
        has, fold, plain, eye, M, VP, PX, eyek, skink, disck = laid[name]; assert lh.shape == (PX, PX)
        yy, xx = np.mgrid[0:PX, 0:PX]; dist = {side: np.hypot(xx - jh["balls"][side]["middlePx"][0], yy - jh["balls"][side]["middlePx"][1]) for side in balls}
        for kind in ("nolook", "look", "plain"):
            pj = os.path.join(work, kind, "%s.%s.json" % (tier, name))
            if not os.path.exists(pj):
                continue
            js = json.load(open(pj)); lp = luma(pj[:-5] + ".png"); assert lp.shape == (PX, PX)
            if kind in ("nolook", "plain"):
                assert js["noLook"]["asDrawn"]["largestShapeValueLeftOnTheHeadsMeshes"] == 0, "a shape stands in the still"
            assert bool(js.get("plain")) == (kind == "plain"), "the still's material is not its folder's"
            if kind == "plain":
                assert js["plain"]["afterTheLastDraw"]["stillTheMaterialsMadeHere"] and not js["plain"]["afterTheLastDraw"]["anyCarriesAShaderChange"], "the plain material did not stay plain"
            assert np.allclose(js["lens"]["viewProjection"], jh["lens"]["viewProjection"], atol=1e-6) and np.allclose(js["lens"]["headInTheRoom"], jh["lens"]["headInTheRoom"], atol=1e-6), "his file's still has another lens or another place of the head"
            r = {"tick": js["tick"], "look": js["vince"]["lookAt"], "uprightDeg": js["uprightDeg"], "pxOfAStill": PX, "eyes": {}}
            for i, (side, c) in enumerate(balls.items()):
                q = VP @ (M @ np.append(c, 1.0)); mine = [(q[0] / q[3] + 1) / 2 * PX, (1 - q[1] / q[3]) / 2 * PX]; off = float(np.hypot(mine[0] - js["balls"][side]["middlePx"][0], mine[1] - js["balls"][side]["middlePx"][1]))
                assert off < 0.5, "the ball's middle is laid %.2f px off the still's own reading" % off
                e = {"tick": js["tick"], "theBallsMiddleLaidOffTheStillsOwnPx": round(off, 3)}; bound = {"plain": "a", "nolook": "b"}.get(kind, False)
                # the hollow between the lid and the brow
                f = fold & (eye == i + 1); b = plain & (eye == i + 1) & binary_dilation(f, iterations=C["besidePx"])
                read(kind, tier, name, side, e, "theHollowUnderTheBrow_readNotBound", f, b, lh, lp, C["leastPx"], None, False, "the hollow under the brow")
                # the upper lid's margin: his skin that stands up to marginPx straight over his opening
                other = [s_ for s_ in balls if s_ != side][0]; O = eyek & (dist[side] < C["openWithinPx"]) & (dist[side] <= dist[other]); W = O & ~disck
                free = skink & ~O
                m = free & up(W, 1, C["lineToPx"]); mb = free & ~up(O, 1, C["besideFromPx"] - 1) & up(W, C["besideFromPx"], C["besideToPx"])
                g = free & ~up(O, 1, C["foldFromPx"] - 1) & up(O, C["foldFromPx"], C["foldToPx"]); gb = free & ~up(O, 1, C["besideFromPx"] - 1) & up(O, C["besideFromPx"], C["besideToPx"])
                e["hisOpeningsPx"] = int(O.sum()); e["ofThemOutsideTheDisc"] = int(W.sum())
                read(kind, tier, name, side, e, "theLineOverTheWhite", m, mb, lh, lp, C["leastPx"], C["bar"][tier]["theLineOverTheWhite"], bound, "the dark line along the upper lid's edge")
                read(kind, tier, name, side, e, "theFoldOverTheLid", g, gb, lh, lp, C["leastPx"], C["bar"][tier]["theFoldOverTheLid"], bound, "the dark fold over the upper lid")
                r["eyes"][side] = e
                if over and kind == "nolook":
                    os.makedirs(over, exist_ok=True)
                    for tag, pth in (("pair." + tier, pj[:-5] + ".png"), ("his", hj[:-5] + ".png")):
                        a = np.asarray(Image.open(pth).convert("RGB")).copy()
                        for msk, colr, keep in ((gb | mb, (0, 0, 90), 0.65), (g, (0, 110, 0), 0.55), (m, (160, 0, 0), 0.4)):
                            a[msk] = (a[msk] * keep + np.array(colr)).clip(0, 255).astype(np.uint8)
                        cx, cy = js["balls"][side]["middlePx"]; Image.fromarray(a).crop((int(cx - 330), int(cy - 380), int(cx + 330), int(cy + 160))).save(os.path.join(over, "%s.%s.%s.jpg" % (tag, name, side)), quality=90)
            rows[tier].setdefault(name, {})[{"nolook": "noLookNoShape", "look": "withThePagesLook_readNotBound", "plain": "noLookNoShapeAndAPlainMaterial"}[kind]] = r
drawn_a = all("noLookNoShapeAndAPlainMaterial" in rows[t].get(n, {}) for t in rows for n in ("player", "cards")); drawn_b = all("noLookNoShape" in rows[t].get(n, {}) for t in rows for n in ("player", "cards"))
if not drawn_a:
    not_met.append("row (a) is not read: the work folder holds no plain/ stills of both tiers at both ticks (fold_plain.sh draws them)")
res = {"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False,
       "ran": "python3 -B pipeline/heads/vince/tripo/lid_fold_drawn.py <the work folder no_look.sh drew into> <folder with the pair> <Brandon's file> <out json> <commit> <changes> <the heads' commit drawn on>",
       "theHeadsCommitDrawnOn": gamec, "theStills": C["theStills"], "theStillsDrawnAt": os.environ.get("STILLS_DRAWN_AT", "the commit named here"), "brandonsFile": {"sha256": K["sha256"], "inGit": False}, "pair": blobs,
       "theDisc": {s: {"halfDeg": round(disc[s]["halfDeg"], 2), "forwardInTheHeadsAxes": [round(float(v), 5) for v in disc[s]["forward"]]} for s in balls}, "hisHollow": {"placesRoundTheEyes": int(len(Pu)), "ofThemSkinOverTheLids": {s: int((side_of[s]).sum()) for s in balls}, "ofThoseInAHollow": {s: int((side_of[s] & fold_p).sum()) for s in balls}, "placesLaid": int(len(S))},
       "numbers": {k: C[k] for k in ("withinM", "aboveM", "hisSurfaceBeyondM", "ballM", "inM", "placeEveryM", "besidePx", "openWithinPx", "capUnderM", "discBesideDeg", "lineToPx", "foldFromPx", "foldToPx", "besideFromPx", "besideToPx", "leastPx")}, "bar": C["bar"], "barNote": C["barNote"],
       "theTwoRows": C["rows"], "rows": rows, "readAndNotBound": said, "notMet": not_met, "met": not not_met, "expectedFailuresNotMetByName": expected,
       "theExpectedFailureRowNowMeets": bool(drawn_b and not expected)}
json.dump(res, open(out, "w"), indent=1); open(out, "a").write("\n")
for tier in rows:
    for name in rows[tier]:
        for kind, r in rows[tier][name].items():
            for side, e in r["eyes"].items():
                for key in ("theLineOverTheWhite", "theFoldOverTheLid", "theHollowUnderTheBrow_readNotBound"):
                    v = e[key]; print("%-5s %-6s %-30s %-5s %-21s px %6d beside %6d | his dark %s | the pair's %s | over his %s%s" % (tier, name, kind[:30], side, key[:21], v["px"], v["pxBesideIt"], (v.get("hisFile") or {}).get("dark"), (v.get("thePair") or {}).get("dark"), v.get("thePairsDarkOverHis"), "" if "met" not in v else (" MET" if v["met"] else " NOT MET") + " (bar %s)" % v["bar"]))
for l in not_met:
    print("NOT MET:", l)
for l in expected:
    print("NOT MET,", l)
if drawn_b and not expected:
    print("the expected-failure row (b) meets its bar in every bound reading: it is to become a plain row (lead's B2710 (1)(b))")
sys.exit(1 if not_met else 0)
