"""WHICH TRIANGLES OF ONE OF BRANDON'S TRIPO HEAD FILES ARE WHAT (the lead's B972 (5a)).

    python3 tripo_kinds.py --file <head.glb> --work <folder outside the tree> --name donnie --out <folder>

Kinds: skin, hair of the head, brow, moustache, eye, lip, cloth, chain, and "not told". Written as
  <name>.kinds.2048.png   one grey level a kind in the file's own unwrapping (row 0 is v = 0, as his own pictures lie)
  <name>.kinds.json       the grey levels, the triangle counts and areas by kind, how each kind was told, the landmarks
  <work>/<name>/kinds.npy one number a triangle, in the file's own triangle order (not for git)

How they are told apart (each step's numbers are in the json):
  1 by his colour picture and his roughness picture at the triangle (mean of its three corners' and its middle's texel):
    dark and not rough = hair-like; dark and rough = black cloth; light and not pink = light cloth or the white of an eye;
    yellow or metal = chain; pink = skin; anything else = not told yet.
  2 hair-like triangles are joined into pieces across shared points (the unwrapping's seams welded by place). The largest
    piece is the hair of the head. A piece whose middle lies over an eye is a brow, under the nose a moustache, inside the
    white of an eye an eye; other small pieces on the face (nostrils, the mouth's line, shade) are given back as not told.
  3 light triangles in the head's upper half are the whites of the eyes; they give the eyes' places, and every length
    below is in eye distances.
  4 lip: skin in a box under the moustache (or under the nose) that is redder or less rough than the skin round it.
  5 what is not told takes the kind most of its neighbours have, in rounds; what is still not told after that stays so.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import tripo_load, tripo_feat  # noqa: E402

KINDS = ["none", "skin", "hair", "brow", "moustache", "eye", "lip", "cloth", "chain", "notTold"]
GREY = {"none": 0, "skin": 28, "hair": 56, "brow": 84, "moustache": 112, "eye": 140, "lip": 168, "cloth": 196, "chain": 224, "notTold": 255}
K = {k: i for i, k in enumerate(KINDS)}
DEFAULT = dict(darkMax=125, roughSplit=190, lightMin=150, lightRedOverBlueMost=80, pinkRedOverGreenLeast=38, goldRedOverBlueLeast=95, goldRedOverGreenMost=62,
               metalLeast=110, zipRedOverBlueMost=45, clothRoughLeast=256, eyeUpperShare=0.5, browY=[0.08, 0.75], browX=[0.1, 1.35], moustacheY=[-1.45, -0.5], moustacheXMost=0.35,
               lipY=[-1.32, -0.86], lipXMost=0.5, lipRedOverGreenLeast=84, lipRoughMost=158, faceZShare=0.45, pieceLeastArea=2e-5, rounds=6)


def vote(W, kind, nv, only):
    """each triangle in `only` takes the kind most triangles round its three points have (not counting 'not told')"""
    nk = len(KINDS)
    cnt = np.zeros(nv * nk, np.int32)
    told = kind != K["notTold"]
    for j in range(3):
        cnt += np.bincount(W[told, j] * nk + kind[told], minlength=nv * nk).astype(np.int32)
    cnt = cnt.reshape(nv, nk)
    s = cnt[W[only, 0]] + cnt[W[only, 1]] + cnt[W[only, 2]]
    best = s.argmax(1); has = s.max(1) > 0
    out = kind.copy(); idx = np.nonzero(only)[0]
    out[idx[has]] = best[has]
    return out


def pieces(W, mask, nv):
    """triangles of `mask` joined across shared points: a piece number for each triangle (-1 outside the mask)"""
    w = W[mask]
    r = np.r_[w[:, 0], w[:, 1]]; c = np.r_[w[:, 1], w[:, 2]]
    g = coo_matrix((np.ones(len(r), np.int8), (r, c)), shape=(nv, nv))
    n, lab = connected_components(g, directed=False)
    out = np.full(len(W), -1, np.int64); out[mask] = lab[w[:, 0]]
    return out


def kinds_of(F, cfg):
    c, rm, mid, area, W = F["col"], F["rm"], F["mid"], F["area"], F["W"]; nv = F["nweld"]
    R, G, B = c[:, 0], c[:, 1], c[:, 2]; rough, metal = rm[:, 1], rm[:, 2]
    said = {}
    kind = np.full(len(c), K["notTold"], np.int8)
    dark = c.max(1) < cfg["darkMax"]
    hairlike = dark & (rough < cfg["roughSplit"])
    kind[dark & ~hairlike] = K["cloth"]
    light = (c.min(1) > cfg["lightMin"]) & (R - B < cfg["lightRedOverBlueMost"]) & (R - G < cfg["pinkRedOverGreenLeast"])
    gold = ((R - B > cfg["goldRedOverBlueLeast"]) & (R - G < cfg["goldRedOverGreenMost"]) & (R > 150)) | ((metal > cfg["metalLeast"]) & ~dark)
    pink = (R > 150) & (R - G >= cfg["pinkRedOverGreenLeast"]) & ~gold & ~dark
    top = float(F["P"][:, 1].max())
    upper = mid[:, 1] > cfg["eyeUpperShare"] * top
    kind[pink] = K["skin"]
    kind[light & ~upper] = K["cloth"]
    kind[gold & ~upper] = K["chain"]
    kind[~dark & ~upper & (rough >= cfg["clothRoughLeast"])] = K["cloth"]   # a cloth of skin-like colour (a roll-neck) is told by its roughness; 256 = not used
    # the zip's teeth are metal too but not yellow: a joined metal piece whose middle colour is not yellow goes to the cloth
    ch = kind == K["chain"]
    if ch.any():
        pch = pieces(W, ch, nv); idc, invc = np.unique(pch[ch], return_inverse=True)
        rb = (R - B)[ch]; o = np.argsort(invc, kind="stable"); cuts = np.r_[0, np.cumsum(np.bincount(invc))]
        med = np.array([np.median(rb[o[cuts[i]:cuts[i + 1]]]) for i in range(len(idc))])
        zipp = med < cfg["zipRedOverBlueMost"]
        t = np.zeros(len(kind), bool); t[ch] = zipp[invc]; kind[t] = K["cloth"]
        said["chain"] = dict(metalOrYellowPieces=int(len(idc)), notYellowGivenToCloth=dict(pieces=int(zipp.sum()), triangles=int(t.sum())),
                             largestPieceTriangles=int(np.bincount(invc).max()))
    # the whites of the eyes: light, in the upper half, on the front
    zface = cfg["faceZShare"] * float(F["P"][:, 2].max())
    white = light & upper & (mid[:, 2] > zface)
    inside = light & upper & ~white                                        # white bits that lie inside the head (the file has some): not told, and they take no neighbour's kind
    assert white.sum() > 50, "no white of an eye found"
    left = white & (mid[:, 0] > 0); right = white & (mid[:, 0] < 0)
    eyeL = np.average(mid[left], axis=0, weights=area[left]); eyeR = np.average(mid[right], axis=0, weights=area[right])
    d = float(eyeL[0] - eyeR[0]); ey = float((eyeL[1] + eyeR[1]) / 2); mx = float((eyeL[0] + eyeR[0]) / 2)
    boxes = []
    for m_ in (left, right):
        lo = np.percentile(mid[m_], 1, axis=0); hi = np.percentile(mid[m_], 99, axis=0); boxes.append((lo, hi))
    said["eyes"] = dict(hisLeft=[round(float(v), 4) for v in eyeL], hisRight=[round(float(v), 4) for v in eyeR], distance=round(d, 4), whiteTriangles=int(white.sum()))
    kind[white] = K["eye"]

    def in_eye(p, grow=0.06):
        ok = np.zeros(len(p), bool)
        for lo, hi in boxes:
            ok |= (p[:, 0] > lo[0] - grow * d) & (p[:, 0] < hi[0] + grow * d) & (p[:, 1] > lo[1] - grow * d) & (p[:, 1] < hi[1] + grow * d) & (p[:, 2] > lo[2] - 0.4 * d)
        return ok
    # hair-like pieces
    pc = pieces(W, hairlike, nv)
    ids, inv = np.unique(pc[hairlike], return_inverse=True)
    a_ = np.bincount(inv, weights=area[hairlike]); n_ = np.bincount(inv)
    cen = np.stack([np.bincount(inv, weights=mid[hairlike][:, j] * area[hairlike]) for j in range(3)], 1) / np.maximum(a_[:, None], 1e-30)
    big = int(a_.argmax())
    u = (cen[:, 0] - mx) / d; v = (cen[:, 1] - ey) / d
    is_eye = in_eye(cen)
    is_brow = (v > cfg["browY"][0]) & (v < cfg["browY"][1]) & (np.abs(u) > cfg["browX"][0]) & (np.abs(u) < cfg["browX"][1]) & (cen[:, 2] > zface) & (a_ > cfg["pieceLeastArea"]) & ~is_eye
    is_mo = (v > cfg["moustacheY"][0]) & (v < cfg["moustacheY"][1]) & (np.abs(u) < cfg["moustacheXMost"]) & (cen[:, 2] > zface) & (a_ > cfg["pieceLeastArea"])
    on_face = (cen[:, 2] > zface) & (np.abs(u) < 1.5) & (v > -2.6) & (v < 0.9)
    pk = np.full(len(ids), K["hair"], np.int8)
    pk[on_face] = K["notTold"]; pk[is_eye] = K["eye"]; pk[is_brow] = K["brow"]; pk[is_mo] = K["moustache"]; pk[big] = K["hair"]
    kind[hairlike] = pk[inv]
    said["hairLikePieces"] = dict(pieces=int(len(ids)), largestShareOfHairLikeArea=round(float(a_[big] / a_.sum()), 4),
                                  brows=[dict(middle=[round(float(t), 4) for t in cen[i]], triangles=int(n_[i])) for i in np.nonzero(is_brow)[0]],
                                  moustache=[dict(middle=[round(float(t), 4) for t in cen[i]], triangles=int(n_[i])) for i in np.nonzero(is_mo)[0]],
                                  inAnEye=int(is_eye.sum()), smallOnTheFaceGivenBack=int((pk == K["notTold"]).sum()),
                                  otherPiecesCalledHair=dict(pieces=int(((pk == K["hair"]).sum()) - 1), triangles=int(n_[pk == K["hair"]].sum() - n_[big])))
    # hair-like pieces that are not joined to the hair of the head and are not brow, moustache or eye: each takes the kind that most
    # triangles round it have; one that touches nothing is hair above the cloth's top and cloth below it
    other = (pk == K["hair"]); other[big] = False
    waiting = np.zeros(len(kind), bool); waits = []; took = {}; clothTop = None
    if other.any():
        tri_other = np.zeros(len(kind), bool); tri_other[hairlike] = other[inv]
        nk = len(KINDS); cnt = np.zeros(nv * nk, np.int32); told = (kind != K["notTold"]) & ~tri_other
        for j in range(3):
            cnt += np.bincount(W[told, j] * nk + kind[told], minlength=nv * nk).astype(np.int32)
        cnt = cnt.reshape(nv, nk)
        hl = np.nonzero(hairlike)[0]; per = np.zeros((len(ids), nk), np.int64)
        for j in range(3):
            np.add.at(per, inv, cnt[W[hl, j]])
        per[:, K["none"]] = 0
        clothTop = float(np.percentile(mid[kind == K["cloth"], 1], 99.5))
        pin = np.zeros(nv, bool); pin[W[inside].ravel()] = True
        touches_inside = np.zeros(len(ids), bool)
        for j in range(3):
            np.logical_or.at(touches_inside, inv, pin[W[hl, j]])
        took = {}; waits = []
        for i in np.nonzero(other)[0]:
            if cen[i, 1] < clothTop and a_[i] > cfg["pieceLeastArea"] and not touches_inside[i]:
                pk[i] = K["cloth"]                                           # a dark piece of some size below the cloth's top (a tie) is cloth, whatever lies round it
            elif per[i].sum() > 0:
                pk[i] = int(per[i].argmax())
            elif touches_inside[i]:
                pk[i] = K["notTold"]                                         # a dark piece joined to the white bits inside the head
            else:
                pk[i] = K["notTold"]; waits.append(int(i))                   # nothing told round it yet: asked again after the rounds below
                continue
            took[KINDS[pk[i]]] = took.get(KINDS[pk[i]], 0) + int(n_[i])
        kind[hairlike] = pk[inv]
        waiting = np.zeros(len(kind), bool); wsel = np.zeros(len(ids), bool); wsel[waits] = True; waiting[hairlike] = wsel[inv]
        inside = inside | (tri_other & (kind == K["notTold"]) & ~waiting)
    # the dark of the eye that is not hair-like by roughness, and the lids' line inside the whites' box
    kind[in_eye(mid, 0.0) & dark] = K["eye"]
    # not told -> what most neighbours are, in rounds
    for _ in range(cfg["rounds"]):
        nt = (kind == K["notTold"]) & ~inside & ~waiting
        if not nt.any():
            break
        kind = vote(W, kind, nv, nt)
    if waits:
        nk = len(KINDS); cnt = np.zeros(nv * nk, np.int32); told = (kind != K["notTold"]) & ~waiting
        for j in range(3):
            cnt += np.bincount(W[told, j] * nk + kind[told], minlength=nv * nk).astype(np.int32)
        cnt = cnt.reshape(nv, nk); hl = np.nonzero(hairlike)[0]; per = np.zeros((len(ids), nk), np.int64)
        for j in range(3):
            np.add.at(per, inv, cnt[W[hl, j]])
        per[:, K["none"]] = 0
        for i in waits:
            pk[i] = int(per[i].argmax()) if per[i].sum() > 0 else (K["hair"] if cen[i, 1] > clothTop else K["cloth"])
            took[KINDS[pk[i]]] = took.get(KINDS[pk[i]], 0) + int(n_[i])
            if per[i].sum() == 0:
                took["touchedNothing"] = took.get("touchedNothing", 0) + int(n_[i])
        kind[waiting] = pk[inv][waiting[hairlike]]
    if other.any():
        said["hairLikePieces"]["otherPiecesBecame"] = dict(trianglesByKind=took, clothTopY=round(clothTop, 4))
    # strays: a joined piece of skin or of cloth that is not the largest of its kind and does not lie on the face takes the kind most
    # triangles round it have (cream cloth that reads pink, dark rough bits in the hair)
    uu = (mid[:, 0] - mx) / d; vv = (mid[:, 1] - ey) / d
    onface = (mid[:, 2] > zface) & (np.abs(uu) < 1.5) & (vv > -2.6) & (vv < 0.9)
    stray = {}
    for name in ("skin", "cloth"):
        m_ = kind == K[name]
        if not m_.any():
            continue
        pp = pieces(W, m_, nv); idp, invp = np.unique(pp[m_], return_inverse=True); ap_ = np.bincount(invp, weights=area[m_])
        faceShare = np.bincount(invp, weights=onface[m_].astype(float)) / np.bincount(invp)
        rest = np.ones(len(idp), bool); rest[int(ap_.argmax())] = False; rest &= faceShare < 0.5
        tm = np.zeros(len(kind), bool); tm[m_] = rest[invp]
        if tm.any():
            keepk = kind[tm].copy(); kind[tm] = K["notTold"]
            for _ in range(cfg["rounds"] * 4):
                nt = tm & (kind == K["notTold"])
                if not nt.any():
                    break
                new = vote(W, kind, nv, nt)
                if (new == kind).all():
                    break
                kind = new
            left_ = tm & (kind == K["notTold"]); kind[left_] = K[name]         # touches nothing: stays what it was
            stray[name] = dict(pieces=int(rest.sum()), triangles=int(tm.sum()), stayed=int(left_.sum()))
    said["strays"] = stray
    # lip: under the moustache (or the nose), redder or less rough than skin
    lipbox = (np.abs(uu) < cfg["lipXMost"]) & (vv > cfg["lipY"][0]) & (vv < cfg["lipY"][1]) & (mid[:, 2] > zface)
    lip = lipbox & (kind == K["skin"]) & ((R - G > cfg["lipRedOverGreenLeast"]) | (rough < cfg["lipRoughMost"]))
    kind[lip] = K["lip"]
    # single stray triangles: a triangle none of whose neighbours' kinds agree with it takes theirs (two rounds), lips and skin only
    for _ in range(2):
        sk = lipbox & ((kind == K["skin"]) | (kind == K["lip"]))
        kind = vote(W, kind, nv, sk)
    lp = kind == K["lip"]
    if lp.any():                                                            # the lips are one piece: the largest joined one stays, the rest goes back to skin
        pl = pieces(W, lp, nv); idl, invl = np.unique(pl[lp], return_inverse=True); al = np.bincount(invl, weights=area[lp])
        keep = np.zeros(len(kind), bool); keep[lp] = invl == int(al.argmax())
        kind[lp & ~keep] = K["skin"]
    kind[inside] = K["notTold"]
    said["lipBox"] = dict(triangles=int((kind == K["lip"]).sum()))
    said["whiteInsideTheHead"] = dict(triangles=int(inside.sum()), note="light triangles in the upper half that are not on the front: they lie inside the head and are left as not told")
    return kind, said, dict(d=d, ey=ey, mx=mx)


def unwrapped(F, kind, size=2048, bleed=2):
    """the kinds drawn into the unwrapping: every texel whose middle lies in a triangle gets that triangle's kind"""
    UV, I = F["UV"], F["I"]
    a = UV[I[:, 0]] * size; b = UV[I[:, 1]] * size; c = UV[I[:, 2]] * size
    lo = np.floor(np.minimum(np.minimum(a, b), c) - 0.5).astype(np.int32) + 1; hi = np.floor(np.maximum(np.maximum(a, b), c) - 0.5).astype(np.int32)
    lo = np.clip(lo, 0, size - 1); hi = np.clip(hi, 0, size - 1)
    span = (hi - lo + 1).max(1)
    img = np.zeros((size, size), np.uint8)
    grey = np.array([GREY[k] for k in KINDS], np.uint8)[kind]
    den = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
    ok = np.abs(den) > 1e-12
    for n in range(1, 13):
        sel = np.nonzero(ok & (span <= n) & (span > (n - 1 if n > 1 else -1)))[0] if n < 12 else np.nonzero(ok & (span >= 12))[0]
        if not len(sel):
            continue
        m = int(span[sel].max())
        for dy in range(m):
            for dx in range(m):
                px = lo[sel, 0] + dx; py = lo[sel, 1] + dy
                inb = (px <= hi[sel, 0]) & (py <= hi[sel, 1])
                x = px + 0.5; y = py + 0.5
                w1 = ((x - a[sel, 0]) * (c[sel, 1] - a[sel, 1]) - (c[sel, 0] - a[sel, 0]) * (y - a[sel, 1])) / den[sel]
                w2 = ((b[sel, 0] - a[sel, 0]) * (y - a[sel, 1]) - (x - a[sel, 0]) * (b[sel, 1] - a[sel, 1])) / den[sel]
                hit = inb & (w1 >= -1e-6) & (w2 >= -1e-6) & (w1 + w2 <= 1 + 1e-6)
                img[py[hit], px[hit]] = grey[sel[hit]]
    covered = img > 0
    # every triangle's middle too, so that a triangle smaller than a texel is not lost where no texel's middle fell in one
    mid = ((a + b + c) / 3).astype(np.int32); mid = np.clip(mid, 0, size - 1)
    empty = ~covered[mid[:, 1], mid[:, 0]]
    img[mid[empty, 1], mid[empty, 0]] = grey[empty]
    covered2 = img > 0
    out = img.copy()
    for _ in range(bleed):                                                 # the islands' edges bled outward so that a look-up at an edge finds a kind
        for sh in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            r = np.roll(out, sh, (0, 1)); fill = (out == 0) & (r > 0); out[fill] = r[fill]
    return out, float(covered.mean()), float(covered2.mean())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", required=True); ap.add_argument("--work", required=True); ap.add_argument("--name", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--set", default="{}", help="json of numbers that differ from DEFAULT for this file")
    a = ap.parse_args()
    D = os.path.join(a.work, a.name) + "/"
    if not os.path.exists(D + "I.npy"):
        tripo_load.load(a.file, D)
    info = json.load(open(D + "info.json"))
    F = tripo_feat.features(D)
    cfg = dict(DEFAULT); cfg.update(json.loads(a.set))
    kind, said, lm = kinds_of(F, cfg)
    np.save(D + "kinds.npy", kind)
    img, cov, cov2 = unwrapped(F, kind)
    os.makedirs(a.out, exist_ok=True)
    Image.fromarray(img).save(os.path.join(a.out, a.name + ".kinds.2048.png"), optimize=True)
    tot = float(F["area"].sum()); n = len(kind)
    rows = {k: dict(grey=GREY[k], triangles=int((kind == i).sum()), shareOfTriangles=round(float((kind == i).mean()), 5), shareOfArea=round(float(F["area"][kind == i].sum() / tot), 5))
            for i, k in enumerate(KINDS) if k != "none"}
    import hashlib
    kept = D + "sha256.txt"                                                 # the file's sha256 is kept beside its arrays, so the file itself may be deleted for room
    if os.path.exists(a.file):
        h = hashlib.sha256()
        with open(a.file, "rb") as f:
            for blk in iter(lambda: f.read(1 << 24), b""):
                h.update(blk)
        digest = h.hexdigest(); open(kept, "w").write(digest)
    else:
        digest = open(kept).read().strip()
    sums = os.path.join(os.path.dirname(a.file), "SHA256SUMS.txt"); listed = None
    if os.path.exists(sums):
        listed = any(ln.split()[:1] == [digest] and os.path.basename(a.file) in ln for ln in open(sums).read().splitlines())
    np.savez_compressed(os.path.join(a.out, a.name + ".kinds.tri.npz"), kind=kind)       # one number a triangle, in the file's own order of triangles
    rec = dict(file=os.path.basename(a.file), sha256=digest, sha256AsInHisList=listed, perTriangle=dict(file=a.name + ".kinds.tri.npz", array="kind", numbers={k: i for i, k in enumerate(KINDS)}),
               points=info["points"], pointsWelded=int(F["nweld"]), triangles=n, box=info["box"],
               frame="the file's own: y up, the face toward +z, his left at +x; lengths in the file's units", kinds=rows,
               picture=dict(file=a.name + ".kinds.2048.png", size=2048, lies="row 0 is v = 0 and column 0 is u = 0, as his own three pictures lie; grey 0 = no triangle there",
                            texelsWithATriangle=round(cov2, 4), bledOutwardPx=2), numbers=cfg, found=said)
    json.dump(rec, open(os.path.join(a.out, a.name + ".kinds.json"), "w"), indent=1)
    print(json.dumps(dict(kinds=rows, found=said), indent=1))


if __name__ == "__main__":
    main()
