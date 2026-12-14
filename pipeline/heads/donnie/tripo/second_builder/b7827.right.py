# B7827 5 (iii): HIS RIGHT SIDE FROM KEPT STILLS ALONE (and from the heads' own paint). Rule and forecasts F221 to F225 in
# B7827_5_3_0_HIS_RIGHT_SIDE_FROM_KEPT_STILLS_ALONE_READS_RULE_AND_FORECASTS_FIRST.md. Pushed BEFORE it is run. It starts
# nothing, runs no test, types no line, makes no head file, opens NO copy of an approved picture and writes only its json.
# usage: python3 -B b7827.right.py <fit.npz> <out.json> A=<still A> TREE=<tree> SCR=<b7764's scratch heads> SCR2=<b7809's scratch heads>
#        TB=x0,x1,y0,y1 FITJSON=<fit.json> REC=<still A's record.json> DRAWN=<the drawn film rest> CELL.<name>=<still>|x ...
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7827 5 (iii): his right side from kept stills alone: what the seat's stills show of it, the paint of each side under the three boxes on the heads as they stood and on the scratch heads, the strips beside his midline; no start, nothing painted, no setting chosen"}
TB = tuple(float(t) for t in arg["TB"].split(",")); BOX = {"cheek": BB, "jaw": CB, "under": TB}; lum = lambda v: float(np.asarray(v) @ W); r4 = lambda v: [round(float(t), 4) for t in v]
def sides(sp, Xm, Ym, nr):
    o = {}
    for k, q in BOX.items():
        l = sp & inbox(Xm, Ym, q); r = sp & inbox(-Xm, Ym, q)
        if k != "cheek": l &= nr; r &= nr
        o[k] = [int(l.sum()), int(r.sum())]
    return o
# ---- (1) what the seat's stills show of his right
o1 = {"still A, the head's px by the fit: his left (x over 0), his right (x under 0); of them painted skin": [int((skin & (X > 0)).sum()), int((skin & (X < 0)).sum()), int((skinpaint & (X > 0)).sum()), int((skinpaint & (X < 0)).sum())],
      "still A, his right's px: x least; share within 0.02 m of his midline": [round(float(X[skin & (X < 0)].min()), 4), round(float((X[skin & (X < 0)] > -0.02).mean()), 4)],
      "px in each box and in its mirror on his right: [left, right]": {"still A": sides(skinpaint, X, Y, ~rep)}}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    if spec[0] == arg["A"]: continue
    ride, mp, info = carry(spec[0]); o1["px in each box and in its mirror on his right: [left, right]"][name] = sides(mp["sp"] > 0.5, mp["x"], mp["y"], ~(mp["rep"] > 0.5))
out["(1) what the seat's stills show of his right"] = o1; print(json.dumps(o1))
# ---- (2) the paint of each side under the three boxes, by the heads' own pictures
pts = {k: np.stack([X[m], Y[m], Z[m]], 1) for k, m in zip(BOX, (Bm, Cm, skinpaint & inbox(X, Y, TB) & ~rep))}; o2 = {}
for tier in ("film", "rough"):
    path = os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb"); g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); ii = g["textures"][g["materials"][D["prim"]["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    im = lambda gg, bb: lin(np.asarray(Image.open(io.BytesIO(glbio.image_bytes(gg, bb, ii))).convert("RGB")).astype(np.float64))
    PIC = {"as it stood": im(g, b)}
    for nm, d_ in (("b7764's scratch (the cheek's first repaint)", arg["SCR"]), ("b7809's scratch (the least setting, the jaw painted)", arg["SCR2"])):
        g2, b2 = glbio.load(os.path.join(d_, f"donnie-head.{tier}.scratch.glb")); PIC[nm] = im(g2, b2)
    Lt, dLt, Ht, Wt, Kt, Pt, uvt, idxt, mv_ = TEX[tier]; cp, cu = cloud(Pt, uvt, idxt); kd = cKDTree(cp); ot = {}; TXL = {}
    for k, p in pts.items():
        for side, sg in (("left", 1.0), ("right", -1.0)):
            d, j = kd.query(p * np.array([sg, 1.0, 1.0])); TXL[(k, side)] = (np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1), np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1), float(np.median(d)), float(d.max()))
    ot["miss to the mesh, median and most (m): [left, right] by box"] = {k: [[round(TXL[(k, s)][2], 5), round(TXL[(k, s)][3], 5)] for s in ("left", "right")] for k in BOX}
    for nm, pic in PIC.items():
        M = {ks: pic[v[0], v[1]].mean(0) for ks, v in TXL.items()}; e = {}
        for k in BOX: e[k + ": the paint's linear means r, g, b [left, right]; lightness left over right; red over green left over right"] = [r4(M[(k, "left")]), r4(M[(k, "right")]), round(lum(M[(k, "left")]) / lum(M[(k, "right")]), 4), round((M[(k, "left")][0] / M[(k, "left")][1]) / (M[(k, "right")][0] / M[(k, "right")][1]), 4)]
        for s in ("left", "right"):
            c_, j_, t_ = M[("cheek", s)], M[("jaw", s)], M[("under", s)]; e[f"OF THE PAINT ALONE, his {s}: one, two, three lightness, three red over green"] = r4([(c_[0] / c_[1]) / (j_[0] / j_[1]), lum(c_) / lum(j_), lum(j_) / lum(t_), (j_[0] / j_[1]) / (t_[0] / t_[1])])
        if nm != "as it stood":
            M0 = {ks: PIC["as it stood"][v[0], v[1]].mean(0) for ks, v in TXL.items()}
            e["this paint over as it stood, r, g, b: by box [left, right]"] = {k: [r4(M[(k, "left")] / M0[(k, "left")]), r4(M[(k, "right")] / M0[(k, "right")])] for k in BOX}
            e["share of the box's texels moved from as it stood (any channel by over 0.004 linear): by box [left, right]"] = {k: [round(float((np.abs(pic[TXL[(k, s)][0], TXL[(k, s)][1]] - PIC["as it stood"][TXL[(k, s)][0], TXL[(k, s)][1]]).max(1) > 0.004).mean()), 4) for s in ("left", "right")] for k in BOX}
        ot[nm] = e
    o2[tier] = ot
out["(2) the paint of each side under the three boxes"] = o2; print(json.dumps(o2))
# ---- (3) the strips beside his midline on still A and on the drawn film rest (the fit's own px)
Sd = rd(arg["DRAWN"]); pA_, pD_ = backl(lin(A)), backl(lin(Sd)); BAND = {"brow (y 0.030 to 0.060)": (0.030, 0.060), "the cheek box's rows": (BB[2], BB[3]), "the jaw box's rows": (CB[2], CB[3]), "the rows under": (TB[2], TB[3])}; o3 = {}
for bn, (y0, y1) in BAND.items():
    e = {}
    for s, sg in (("left", 1.0), ("right", -1.0)):
        m = skinpaint & (sg * X >= 0.004) & (sg * X <= 0.030) & (Y >= y0) & (Y <= y1); n = int(m.sum())
        e[s] = None if n < 30 else {"px": n, "paint lightness": round(lum(tvp[m].mean(0)), 4), "A before tone, lightness": round(lum(pA_[m].mean(0)), 4), "the drawn film rest before tone, lightness": round(lum(pD_[m].mean(0)), 4), "A's light (before tone over paint)": round(lum(pA_[m].mean(0)) / lum(tvp[m].mean(0)), 4), "red over green as drawn on A": round(float(A[m].mean(0)[0] / A[m].mean(0)[1]), 4)}
    if e["left"] and e["right"]: e["left over right: paint, A before tone, A's light, red over green as drawn"] = r4([e["left"]["paint lightness"] / e["right"]["paint lightness"], e["left"]["A before tone, lightness"] / e["right"]["A before tone, lightness"], e["left"]["A's light (before tone over paint)"] / e["right"]["A's light (before tone over paint)"], e["left"]["red over green as drawn on A"] / e["right"]["red over green as drawn on A"]])
    o3[bn] = e
out["(3) strips 0.004 to 0.030 m either side of his midline (under 30 px NOT READ)"] = o3; print(json.dumps(o3))
# ---- (4) from where the seat looks, and where its mirror would stand (a sum; no start)
ys, xs = np.nonzero(skin); P3d = np.stack([X[skin], Y[skin], Z[skin], np.ones(len(ys))], 1); PA = np.linalg.lstsq(P3d, np.stack([xs, ys], 1).astype(float), rcond=None)[0].T
tA = np.cross(PA[1, :3], PA[0, :3]); tA /= np.linalg.norm(tA); rec = json.load(open(arg["REC"]))["camera"]; hq = json.load(open(arg["FITJSON"]))["q"][:3]; v = np.array(rec["placeM"], float) - np.array(hq, float)
ar = math.atan2(tA[0], tA[2]); aw = math.atan2(v[0], v[2]); hor = math.hypot(v[0], v[2]); th = aw - ar
place = lambda a: [round(hq[0] + hor * math.sin(a), 3), round(float(rec["placeM"][1]), 3), round(hq[2] + hor * math.cos(a), 3)]
out["(4) the seat's look and its mirror"] = {"the seat looks from (rest position, unit)": r4(tA), "turned about his upright toward his left (deg)": round(math.degrees(ar), 2), "the head's place by the fit (m)": r4(hq), "the camera of record: place, aim, fov": [rec["placeM"], rec["aimM"], rec["fovDeg"]],
    "the head faces, in the room (deg about upright; x, z of that look)": [round(math.degrees(th), 2), round(math.sin(th), 4), round(math.cos(th), 4)], "the camera's reach on the floor's plane (m)": round(hor, 4),
    "THE MIRROR of the seat about his face's middle: place (m), as far and as high": place(aw - 2 * ar), "a place straight before him, as far and as high": place(th), "CHECK: the seat's own place by the same sum": place(aw)}
print(json.dumps(out["(4) the seat's look and its mirror"])); json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
