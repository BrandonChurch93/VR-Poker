#!/usr/bin/env python3
"""The lip's hidden skin off a tooth (lead's B3995 (2): a row that passes on the join's pair and is red on the ruled pair
is mended as a trial of its own before the pair is placed).
   python3 lip_off_tooth.py <pair folder> <out folder> [<record.json> [<json of a trial's own numbers>]]
The kit's rule (tests/faces.head.vince.test.ts, "no point of the teeth or the tongue lies deeper than 0.2 mm in the flesh
in any of his faces") is read here as the test reads it: a hard point (teeth, tongue; one of each place) is through the
flesh where a ray from it along +z crosses the soft surface (skin, the mouth's inside) an odd number of times and one of
the two tilted rays does too; its depth is its distance to the nearest soft triangle. For every face of
pipeline/heads/vince/presets.json, on each tier of "tiers": where a point lies deeper than deeperThanM and the nearest
soft triangle is skin behind the lips on all three points (the file's extras.skinBehindTheLips: skin no eye sees from
before the lips), that triangle's three places are moved straight toward the point until the point lies leaveDepthM
deep. The move is written into the lists of "into" (the shapes of that face that already move the place), shared by how
much each moves it and divided by the face's weight of the shape, so the file's bytes stay as they are: no list grows,
no rest place, no colour, no normal and no other shape changes. A place that is in none of the lists, or a triangle that
is not wholly behind the lips, is left and written under "left" (the row then stays red by name). A tier not in "tiers"
is copied as it is. Every face's count is written before and after."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
C = {"deeperThanM": 0.0002, "leaveDepthM": 0.0001, "into": ["mouthSmileLeft", "mouthSmileRight"], "tiers": ["rough"], "rounds": 4}
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}
PRE = json.load(open(os.path.join(HERE, "..", "presets.json"))); FACES = {**PRE["faces"], **PRE.get("more", {})}
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}


def reader(g):
    part, tri, P0 = g["part"], g["tri"], g["P"]; num = g["extras"]["partNumbers"]
    st = tri[np.isin(part[tri[:, 0]], [num["skin"], num["mouth_interior"]])]; seen = set(); hard = []
    for i in np.nonzero(np.isin(part, [num["teeth_upper"], num["teeth_lower"], num["tongue"]]))[0]:
        k = (int(part[i]),) + tuple(P0[i].astype("<f4").tobytes())
        if k not in seen: seen.add(k); hard.append(i)
    hard = np.array(hard)
    def odd(P, dirs):
        out = np.zeros(len(hard), bool)
        for s in (1, -1):
            dx, dy = dirs(s); sx = P[:, 0] - dx * P[:, 2]; sy = P[:, 1] - dy * P[:, 2]; sel = np.nonzero(np.where(P[hard, 0] >= 0, 1, -1) == s)[0]; hx = sx[hard[sel]]; hy = sy[hard[sel]]; hz = P[hard[sel], 2]
            a, b, c = st[:, 0], st[:, 1], st[:, 2]; area = (sx[b] - sx[a]) * (sy[c] - sy[a]) - (sx[c] - sx[a]) * (sy[b] - sy[a])
            for t in np.nonzero(area != 0)[0]:
                ax, ay, bx, by, cx, cy = sx[a[t]], sy[a[t]], sx[b[t]], sy[b[t]], sx[c[t]], sy[c[t]]
                m = (hx >= min(ax, bx, cx)) & (hx <= max(ax, bx, cx)) & (hy >= min(ay, by, cy)) & (hy <= max(ay, by, cy))
                if not m.any(): continue
                px, py = hx[m], hy[m]; w0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area[t]; w1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area[t]; w2 = 1 - w0 - w1
                z = w0 * P[a[t], 2] + w1 * P[b[t], 2] + w2 * P[c[t], 2]; out[sel[np.nonzero(m)[0][(w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z > hz[m])]]] ^= True
        return out
    def nearest(P, p):
        a, b, c = P[st[:, 0]], P[st[:, 1]], P[st[:, 2]]; ab = b - a; ac = c - a; ap = p - a
        d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); bp = p - b; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = p - c; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
        va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2; den = va + vb + vc; den = np.where(np.abs(den) < 1e-30, 1e-30, den); q = a + ab * (vb / den)[:, None] + ac * (vc / den)[:, None]
        nz = lambda v: np.where(v == 0, 1, v)
        e = (va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0); q = np.where(e[:, None], b + (c - b) * ((d4 - d3) / nz((d4 - d3) + (d5 - d6)))[:, None], q)
        e = (vb <= 0) & (d2 >= 0) & (d6 <= 0); q = np.where(e[:, None], a + ac * (d2 / nz(d2 - d6))[:, None], q)
        e = (vc <= 0) & (d1 >= 0) & (d3 <= 0); q = np.where(e[:, None], a + ab * (d1 / nz(d1 - d3))[:, None], q)
        q = np.where(((d6 >= 0) & (d5 <= d6))[:, None], c, q); q = np.where(((d3 >= 0) & (d4 <= d3))[:, None], b, q); q = np.where(((d1 <= 0) & (d2 <= 0))[:, None], a, q)
        d = np.linalg.norm(q - p, axis=1); k = int(d.argmin()); return float(d[k]), k, q[k]
    def through(P):
        P = P.astype("<f4").astype(float); thr = np.nonzero(odd(P, lambda s: (0, 0)) & (odd(P, lambda s: (0.05 * s, 0.07)) | odd(P, lambda s: (-0.05 * s, -0.07))))[0]
        return sorted(((nearest(P, P[hard[a]]), int(hard[a])) for a in thr), key=lambda r: -r[0][0]), P
    return st, through


def one(src, dst, tier):
    raw = bytearray(open(src, "rb").read())
    if tier not in C["tiers"]:
        open(dst, "wb").write(bytes(raw)); return {"copiedAsItIs": True, "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip() for p in (src, dst)]}
    jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in G["nodes"] if n.get("name") == "head"][0]; mesh = G["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"])
    def lst(nm):
        ac = G["accessors"][pr["targets"][names.index(nm)]["POSITION"]]; assert "sparse" in ac and "bufferView" not in ac, "%s's moves are not a sparse list: not this tool's to change" % nm
        sp = ac["sparse"]; bi = G["bufferViews"][sp["indices"]["bufferView"]]; bv = G["bufferViews"][sp["values"]["bufferView"]]; o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int); return ix, o
    def counts(g, through):
        out = {}
        for f in FACES:
            rows, _ = through(A.lay(g, FACES[f])); out[f] = {"through": len(rows), "deeperThanDeeperThanM": sum(r[0][0] > C["deeperThanM"] for r in rows), "deepestMm": round(rows[0][0][0] * 1000, 3) if rows else 0.0}
        return out
    g = LT.load(src); pt = A.parts(g); part, P0 = g["part"], g["P"]; num = g["extras"]["partNumbers"]; n = len(P0); st, through = reader(g); before = counts(g, through)
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == num["skin"])[0]: grp[i] = key.setdefault(tuple(np.round(P0[i] * 1e6).astype(np.int64)), i)
    moved = {}; left = []; mends = []; tmp = dst + ".tmp"; open(tmp, "wb").write(bytes(raw))
    for rnd in range(C["rounds"]):
        did = False
        for f in FACES:
            g = LT.load(tmp); T = g["T"]; rows, P = through(A.lay(g, FACES[f]))
            for (d, k, q), i in rows:
                if d <= C["deeperThanM"]: continue
                ix = st[k]; into = [s for s in C["into"] if FACES[f].get(s, 0) > 0]
                if not ((part[ix] == num["skin"]).all() and pt["sb"][ix].all()): left.append({"face": f, "point": i, "depthMm": round(d * 1000, 3), "why": "the nearest soft triangle is not wholly skin behind the lips", "triangle": [int(v) for v in ix]}); continue
                u = (P[i] - q) / d * (d - C["leaveDepthM"]); places = np.unique(grp[ix]); pts = np.nonzero(np.isin(grp, places) & (part == num["skin"]))[0]; ls = {s: lst(s) for s in into}
                size = np.array([np.linalg.norm(T[s][pts], axis=1) * np.isin(pts, ls[s][0]) for s in into])
                if not into or (size.sum(0) <= 0).any(): left.append({"face": f, "point": i, "depthMm": round(d * 1000, 3), "why": "a place of the triangle is in none of the lists of into", "triangle": [int(v) for v in ix]}); continue
                share = size / size.sum(0)
                for s, sh in zip(into, share):
                    ixs, o = ls[s]; slot = np.full(n, -1); slot[ixs] = np.arange(len(ixs)); val = np.frombuffer(bytes(raw), "<f4", len(ixs) * 3, o).reshape(-1, 3).copy()
                    for p_, h_ in zip(pts, sh):
                        if h_ > 0: val[slot[p_]] += (u * h_ / FACES[f][s]).astype("<f4")
                    raw[o:o + val.nbytes] = val.astype("<f4").tobytes()
                for p_ in pts: moved[int(p_)] = moved.get(int(p_), 0.0) + float(np.linalg.norm(u))
                mends.append({"round": rnd, "face": f, "point": i, "part": [k_ for k_, v in num.items() if v == part[i]][0], "depthBeforeMm": round(d * 1000, 3), "triangle": [int(v) for v in ix], "pointsMovedWithTheirCopies": [int(v) for v in pts], "moveAtTheFaceMm": [round(float(v) * 1000, 4) for v in u], "into": into}); did = True
                open(tmp, "wb").write(bytes(raw)); break
        if not did: break
    os.replace(tmp, dst); g = LT.load(dst); _, through = reader(g)
    return {"facesBefore": before, "facesAfter": counts(g, through), "mends": mends, "left": left, "pointsMoved": len(moved), "greatestMoveAtItsFaceMm": round(max(moved.values()) * 1000, 4) if moved else 0.0, "restPlacesMoved": 0, "coloursChanged": 0,
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip() for p in (src, dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    out = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "step": dict(C)}
    for t in ("film", "rough"): out[t] = one(os.path.join(src, "vince-head.%s.glb" % t), os.path.join(dst, "vince-head.%s.glb" % t), t)
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "what"}))
