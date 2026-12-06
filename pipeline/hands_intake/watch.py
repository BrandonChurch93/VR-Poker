#!/usr/bin/env python3
"""The watch's intake (ruling B1033, 3c). One unrigged GLB of a watch (closed solids: case, strap and whatever face it
has) goes in; the watch comes out as ITS OWN OBJECT, in its own frame, with a face made by the tool:
  - the file is laid onto the built left watch (scale, axes, place; the built case, face and strap are what it is
    fitted to), then the bezel's rim is found on the file itself and the frame is set by it;
  - the frame: the middle of the face is the origin, +z out of the face, +x toward the fingers (3 o'clock, the
    crown's side), +y across the wrist (12 o'clock). That is the page's watch frame (src/ui/watch3d.ts) and the built
    face's own; on the left arm +y is the side AWAY from the thumb (the three cannot all hold in a right-handed
    frame with the thumb's side at 12; the tool prints which side the thumb is on);
  - the face: a flat disc 27.2 mm across, 0.3 mm or more under the bezel's rim all round, with the built face's
    picture, 12 along +y and 3 along +x. What the file has there (a domed glass, hands, marks) is cut away where it
    stands higher than the disc, and the cut is walled;
  - the body is taken down to --film-tris and --rough-tris, its own pictures kept as they are.
No Blender. No bone is moved, no hand file is written. The tool writes into --out-dir only.

  python3 pipeline/hands_intake/watch.py --in <watch.glb> --out-dir <folder> [--hands public/models/hands]
      [--turn-deg 180] [--film-tris 12000] [--rough-tris 1500] [--report r.json]
"""
import argparse, copy, json, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from glb import Glb, write_glb
from rig import mesh_of
import intake as I
from sleeve import sample, clip, join, weld

say = lambda *a: print("[watch]", *a, flush=True)
mm = lambda x: round(float(x) * 1000, 3)
DIAL_M = 0.0272                 # across (B1033 3c; WATCH_SEAT.dialDiameterMm)
UNDER_M = 0.0003                # the face under the bezel's rim, or more
HAIR_M = 0.00002                # what the tool keeps beyond a bar's number
SEAT_BUILT = np.array([0.0, 0.0205, 0.0125])    # src/hands/watch-seat.ts, WATCH_SEAT.atM, in the built file's frame
B2W = np.array([[0.0, 0, -1.0], [-1.0, 0, 0], [0, 1.0, 0]])   # the built file's axes to the watch's: x fingers, y across, z out
BINS = 72


def crest(S, r_in, r_out):
    """The highest of the surface's samples in each of 72 slices round the axis, between two radii: the rim."""
    r = np.hypot(S[:, 0], S[:, 1])
    k = (r >= r_in) & (r <= r_out)
    b = (np.floor((np.arctan2(S[k, 1], S[k, 0]) + np.pi) / (2 * np.pi) * BINS).astype(int)) % BINS
    top = np.full(BINS, -np.inf)
    at = np.zeros((BINS, 3))
    z = S[k, 2]
    order = np.argsort(z)
    top[b[order]] = z[order]
    at[b[order]] = S[k][order]
    return top, at


def circle(xy):
    A = np.c_[2 * xy, np.ones(len(xy))]
    sol, *_ = np.linalg.lstsq(A, (xy ** 2).sum(axis=1), rcond=None)
    return sol[:2], float(np.sqrt(sol[2] + sol[:2] @ sol[:2]))


def to_z(n):
    """The turn that carries the unit vector n onto +z."""
    n = n / np.linalg.norm(n)
    v = np.cross(n, [0, 0, 1.0]); s, c = np.linalg.norm(v), n[2]
    if s < 1e-12:
        return np.eye(3)
    k = v / s
    K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + s * K + (1 - c) * K @ K


def carry_materials(src_g, used, out, blobs):
    """The file's materials (those its triangles use) with their pictures, into the new file. Returns old -> new."""
    sj = src_g.json
    tex_of, img_of, smp_of, new = {}, {}, {}, {}

    def tex(i):
        if i in tex_of:
            return tex_of[i]
        t = copy.deepcopy(sj["textures"][i])
        if "source" in t:
            s = t["source"]
            if s not in img_of:
                im = sj["images"][s]
                if "bufferView" not in im:
                    raise SystemExit("watch: a picture of the file lies outside it (a uri): export the GLB with its pictures inside")
                blobs[len(blobs)] = bytes(src_g.view(im["bufferView"]))
                out.setdefault("images", []).append({"name": im.get("name", f"file_picture_{s}"), "mimeType": im.get("mimeType", "image/png"), "_blob": len(blobs) - 1})
                img_of[s] = len(out["images"]) - 1
            t["source"] = img_of[s]
        if "sampler" in t:
            s = t["sampler"]
            if s not in smp_of:
                out.setdefault("samplers", []).append(copy.deepcopy(sj["samplers"][s])); smp_of[s] = len(out["samplers"]) - 1
            t["sampler"] = smp_of[s]
        out.setdefault("textures", []).append(t); tex_of[i] = len(out["textures"]) - 1
        return tex_of[i]

    def walk(d):
        if isinstance(d, dict):
            if "index" in d and isinstance(d["index"], int) and ("texCoord" in d or set(d) <= {"index", "scale", "strength", "extensions", "texCoord"}):
                d["index"] = tex(d["index"])
            for v in d.values():
                walk(v)
        elif isinstance(d, list):
            for v in d:
                walk(v)
    for m in used:
        if m < 0:
            out["materials"].append({"name": "watch_body", "pbrMetallicRoughness": {"metallicFactor": 0.2, "roughnessFactor": 0.6}})
        else:
            mat = copy.deepcopy(sj["materials"][m]); walk(mat); out["materials"].append(mat)
            for e in mat.get("extensions", {}):
                if e not in out.setdefault("extensionsUsed", []):
                    out["extensionsUsed"].append(e)
        new[m] = len(out["materials"]) - 1
    return new


def write(path, bodies, dial, src_g, built_g):
    """bodies: {the file's material: mesh}; dial: the made face. One node `watch` with `watch_body` and `watch_dial`."""
    out = {"asset": {"version": "2.0", "generator": "hands_intake watch"}, "scene": 0, "scenes": [{"nodes": [0]}],
           "nodes": [{"name": "watch", "children": [1, 2]}, {"name": "watch_body", "mesh": 0}, {"name": "watch_dial", "mesh": 1}],
           "meshes": [{"name": "watch_body_mesh", "primitives": []}, {"name": "watch_dial_mesh", "primitives": []}], "accessors": [], "materials": []}
    arrays, blobs = {}, {}

    def acc(arr, typ, target, minmax=False):
        key = f"a{len(arrays)}"
        arrays[key] = (arr, target)
        out["accessors"].append({"type": typ, "_data": key, **({"_minmax": True} if minmax else {})})
        return len(out["accessors"]) - 1

    def prim(m, material):
        return {"attributes": {"POSITION": acc(m["P"].astype(np.float32), "VEC3", 34962, True), "NORMAL": acc(m["N"].astype(np.float32), "VEC3", 34962),
                               "TEXCOORD_0": acc(m["UV"].astype(np.float32), "VEC2", 34962)},
                "indices": acc(m["F"].astype(np.uint32 if len(m["P"]) > 65535 else np.uint16).reshape(-1), "SCALAR", 34963), "material": material}
    new = carry_materials(src_g, sorted(bodies), out, blobs)
    for m_id in sorted(bodies):
        out["meshes"][0]["primitives"].append(prim(bodies[m_id], new[m_id]))
    # the built face's material and picture, as the built file has them
    bj = built_g.json
    bmat = copy.deepcopy(next(m for m in bj["materials"] if m["name"] == "watch_dial"))
    info = bmat["pbrMetallicRoughness"]["baseColorTexture"]
    bt = bj["textures"][info["index"]]
    bim = bj["images"][bt["source"]]
    blobs[len(blobs)] = bytes(built_g.view(bim["bufferView"]))
    out.setdefault("images", []).append({"name": bim.get("name", "watch_dial"), "mimeType": bim.get("mimeType", "image/png"), "_blob": len(blobs) - 1})
    smp = {}
    if "sampler" in bt:
        out.setdefault("samplers", []).append(copy.deepcopy(bj["samplers"][bt["sampler"]])); smp = {"sampler": len(out["samplers"]) - 1}
    out.setdefault("textures", []).append({"source": len(out["images"]) - 1, **smp})
    info["index"] = len(out["textures"]) - 1
    out["materials"].append(bmat)
    out["meshes"][1]["primitives"].append(prim(dial, len(out["materials"]) - 1))
    return write_glb(path, out, arrays, blobs)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--in", dest="src", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--hands", default="public/models/hands")
    ap.add_argument("--turn-deg", type=float, default=0.0)
    ap.add_argument("--film-tris", type=int, default=12000)
    ap.add_argument("--rough-tris", type=int, default=1500)
    ap.add_argument("--report", default=None)
    a = ap.parse_args()
    os.makedirs(a.out_dir, exist_ok=True)
    rng = np.random.default_rng(20261205)
    rep = {"in": a.src, "hands": a.hands, "bars": []}

    def bar(name, ok, value):
        rep["bars"].append({"bar": name, "pass": bool(ok), "value": value})
        say(("PASS " if ok else "MISS ") + name + ": " + str(value))

    src_g, mesh, read = I.read_unrigged(a.src)
    mats = np.unique(mesh["M"])
    rep["read"] = {**read, "points": int(len(mesh["P"])), "triangles": int(len(mesh["F"])), "materials": int(len(mats))}
    say(f"read {a.src}: {len(mesh['P'])} points, {len(mesh['F'])} triangles, {len(mats)} materials")
    built_g = Glb(os.path.join(a.hands, "left-hand.film.glb"))
    bp, bf, off = [], [], 0
    for part in ("case", "dial", "strap"):       # the built case carries no UVs: points and triangles only
        m = mesh_of(built_g, f"left_watch_{part}_mesh")
        bp.append(m["P"]); bf.append(m["F"] + off); off += len(m["P"])
    built = {"P": np.vstack(bp), "F": np.vstack(bf)}
    names = [built_g.json["nodes"][k]["name"] for k in built_g.json["skins"][0]["joints"]]
    ibm = built_g.acc(built_g.json["skins"][0]["inverseBindMatrices"]).reshape(-1, 4, 4)
    thumb_b = np.linalg.inv(ibm[names.index("thumb-tip")].T)[:3, 3]

    # 1. onto the built watch
    src, ref = sample(mesh["P"], mesh["F"], 12000, rng), sample(built["P"], built["F"], 12000, rng)
    ca, cb = src.mean(axis=0), ref.mean(axis=0)
    s0 = np.sqrt(((ref - cb) ** 2).sum(axis=1).mean() / ((src - ca) ** 2).sum(axis=1).mean())
    fit = I.Fit(src, ref)
    ai, bi = rng.choice(len(src), 1500, replace=False), rng.choice(len(ref), 1500, replace=False)
    tries = sorted((fit.run((s0, t, cb - s0 * t @ ca), ai, bi, 12)[::-1] for t in I.axis_turns()), key=lambda t: t[0])
    ends = sorted((fit.run(t[1], np.arange(len(src)), np.arange(len(ref)), 80)[::-1] for t in tries[:4]), key=lambda t: t[0])
    err, (sc, r, t) = ends[0]
    if np.linalg.det(r) < 0:
        raise SystemExit("watch: the fit mirrors the file; that is not taken")
    rep["fit"] = {"scale": round(float(sc), 6), "leftMm": mm(err), "nextBestLeftMm": mm(ends[1][0]) if len(ends) > 1 else None}
    say(f"fit onto the built watch: scale {sc:.5f}, {mm(err)} mm left (the next way of laying it {rep['fit']['nextBestLeftMm']} mm)")
    lay = lambda P: (sc * P @ r.T + t)

    # 2. the bezel's rim on the file itself sets the frame
    centre_b = mesh_of(built_g, "left_watch_dial_mesh")["P"].mean(axis=0)
    turn = np.eye(3)
    if a.turn_deg:
        ang = np.radians(a.turn_deg)
        turn = np.array([[np.cos(ang), -np.sin(ang), 0], [np.sin(ang), np.cos(ang), 0], [0, 0, 1.0]])
    frame = lambda P, c, q: (lay(P) - c) @ B2W.T @ q.T
    S0 = sample(mesh["P"], mesh["F"], 300000, rng)
    c_b, q = centre_b.copy(), turn
    R = DIAL_M / 2
    for _ in range(4):
        S = frame(S0, c_b, q)
        top, at = crest(S, R, R + 0.0055)
        ok = np.isfinite(top)
        if ok.sum() < BINS // 2:
            raise SystemExit(f"watch: no rim found round the face ({int(ok.sum())} of {BINS} slices have a surface between {mm(R)} and {mm(R + 0.0055)} mm of the axis)")
        pts = at[ok]
        mid, r_rim = circle(pts[:, :2])
        A = np.c_[pts[:, :2], np.ones(len(pts))]
        pl, *_ = np.linalg.lstsq(A, pts[:, 2], rcond=None)
        nrm = np.array([-pl[0], -pl[1], 1.0]); nrm /= np.linalg.norm(nrm)
        tilt = float(np.degrees(np.arccos(np.clip(nrm[2], -1, 1))))
        if tilt > 12:
            raise SystemExit(f"watch: the rim found lies {tilt:.1f} degrees off the built face; the fit is not trusted")
        dq = to_z(nrm)
        # the new origin, back in the built file's frame
        c_b = c_b + (np.array([mid[0], mid[1], 0.0]) @ q) @ B2W
        q = dq @ q
    S = frame(S0, c_b, q)
    top, at = crest(S, R, R + 0.0055)
    rim_least, rim_most = float(top[np.isfinite(top)].min()), float(top[np.isfinite(top)].max())
    rs = np.hypot(S[:, 0], S[:, 1])
    over_face = S[(rs < R - 0.0002) & (S[:, 2] > rim_least - 0.006)]
    face_max = float(over_face[:, 2].max()) if len(over_face) else rim_least - 0.006
    z_d = min(rim_least - UNDER_M - HAIR_M, face_max + 0.00005)
    floor = z_d - 0.00005
    c_b = c_b + (np.array([0.0, 0.0, z_d]) @ q) @ B2W          # the origin goes to the face's middle
    rim_least, rim_most, face_max, floor = rim_least - z_d, rim_most - z_d, face_max - z_d, floor - z_d
    rep["rim"] = {"slicesWithARim": int(np.isfinite(top).sum()), "ofSlices": BINS, "circleAcrossMm": mm(2 * r_rim), "lastTiltDeg": round(tilt, 4),
                  "rimOverTheFaceMm": {"least": mm(rim_least), "most": mm(rim_most)}, "theFilesOwnFaceHighestOverTheMadeFaceMm": mm(face_max)}
    # which way the file's 3 o'clock lies: a crown stands farther from the axis on its side than the other side does
    near = S[np.abs(S[:, 2] - z_d) < 0.004]
    ang = np.degrees(np.arctan2(near[:, 1], near[:, 0])); rad_ = np.hypot(near[:, 0], near[:, 1])
    reach = {"+x": float(rad_[np.abs(ang) < 25].max(initial=0)), "-x": float(rad_[np.abs(ang) > 155].max(initial=0))}
    side = "none found" if abs(reach["+x"] - reach["-x"]) < 0.0005 else max(reach, key=reach.get)
    rep["rim"]["crown"] = {"side": side, "reachMm": {k_: mm(v) for k_, v in reach.items()}}
    say(f"rim: {rep['rim']}")
    thumb_w = (thumb_b - c_b) @ B2W.T @ q.T
    seat_w = (SEAT_BUILT - c_b) @ B2W.T @ q.T
    rep["frame"] = {"origin": "the middle of the made face", "x": "toward the fingers (3 o'clock)", "y": "across the wrist (12 o'clock)", "z": "out of the face",
                    "theLeftThumbsTipInItMm": [mm(v) for v in thumb_w], "thumbsSide": "+y" if thumb_w[1] > 0 else "-y",
                    "theSeatInItMm": [mm(v) for v in seat_w], "turnedByHandDeg": a.turn_deg}
    say(f"frame: the left thumb's tip at {rep['frame']['theLeftThumbsTipInItMm']} mm (the thumb's side is {rep['frame']['thumbsSide']}); the seat (watch-seat.ts) at {rep['frame']['theSeatInItMm']} mm")

    # 3. the file's own face cut away where it stands over the made face; the cut walled
    Pw, Nw = frame(mesh["P"], c_b, q), mesh["N"] @ r.T @ B2W.T @ q.T
    bodies, cut_tris, wall_tris = {}, 0, 0
    for m_id in mats:
        tri = mesh["F"][mesh["M"] == m_id]
        used = np.unique(tri)
        re = np.full(len(Pw), -1); re[used] = np.arange(len(used))
        part = {"P": Pw[used], "N": Nw[used], "UV": mesh["UV"][used], "F": re[tri]}
        d = np.maximum(np.hypot(part["P"][:, 0], part["P"][:, 1]) - R, floor - part["P"][:, 2])
        kept, on = clip(part, d)
        cut_tris += len(part["F"]) - int((d[part["F"]] > 0).all(axis=1).sum())
        # the wall: every open edge of the cut that stands over the floor goes straight down to it
        F = kept["F"]
        e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
        key = np.sort(e, axis=1)
        _, inv, cnt = np.unique(key, axis=0, return_inverse=True, return_counts=True)
        open_e = e[(cnt[inv.ravel()] == 1) & on[e[:, 0]] & on[e[:, 1]]]
        open_e = open_e[(kept["P"][open_e, 2] > floor + 2e-6).any(axis=1)]
        if len(open_e):
            n0 = len(kept["P"])
            ends_ = np.unique(open_e)
            low = np.full(n0, -1); low[ends_] = n0 + np.arange(len(ends_))
            lp = kept["P"][ends_].copy(); lp[:, 2] = floor
            rad = -kept["P"][ends_].copy(); rad[:, 2] = 0; rad /= np.maximum(np.linalg.norm(rad, axis=1, keepdims=True), 1e-12)
            top_n = np.full(n0, -1); top_n[ends_] = n0 + len(ends_) + np.arange(len(ends_))
            wall = {"P": np.vstack([lp, kept["P"][ends_]]), "N": np.vstack([rad, rad]), "UV": np.vstack([kept["UV"][ends_], kept["UV"][ends_]])}
            # the kept triangle runs a -> b along its open edge; the wall below it runs b -> a, facing the axis
            wf = np.vstack([np.c_[top_n[open_e[:, 1]], top_n[open_e[:, 0]], low[open_e[:, 0]]], np.c_[top_n[open_e[:, 1]], low[open_e[:, 0]], low[open_e[:, 1]]]])
            kept = {"P": np.vstack([kept["P"], wall["P"]]), "N": np.vstack([kept["N"], wall["N"]]), "UV": np.vstack([kept["UV"], wall["UV"]]), "F": np.vstack([kept["F"], wf])}
            wall_tris += len(wf)
        bodies[int(m_id)] = kept
    bar("the file's crown, if it has one, is on +x (3 o'clock, toward the fingers); if not, run again with --turn-deg 180", side != "-x", rep["rim"]["crown"])
    rep["cut"] = {"trianglesOfTheFileCutOrGone": int(cut_tris), "wallTriangles": int(wall_tris), "floorUnderTheFaceMm": mm(-floor)}
    say(f"cut: {rep['cut']}")

    # 4. the made face
    n = 64
    th = np.linspace(0, 2 * np.pi, n, endpoint=False)
    dP = np.vstack([[0.0, 0.0, 0.0], np.c_[R * np.cos(th), R * np.sin(th), np.zeros(n)]])
    bd = mesh_of(built_g, "left_watch_dial_mesh")
    A = np.c_[bd["UV"] - bd["UV"].mean(axis=0)]
    X, *_ = np.linalg.lstsq(A, bd["P"] - bd["P"].mean(axis=0), rcond=None)
    per_u, per_v = float(np.linalg.norm(X[0])), float(np.linalg.norm(X[1]))     # metres a whole picture, as the built face lays it
    dial = {"P": dP, "N": np.tile([0.0, 0.0, 1.0], (n + 1, 1)), "UV": np.c_[0.5 + dP[:, 0] / per_u, 0.5 - dP[:, 1] / per_v],
            "F": np.array([(0, 1 + k, 1 + (k + 1) % n) for k in range(n)])}
    rep["face"] = {"pictureAcrossMm": [mm(per_u), mm(per_v)], "builtFace": {"uTowardBuilt": [round(float(v), 3) for v in X[0] / per_u], "vTowardBuilt": [round(float(v), 3) for v in X[1] / per_v],
                   "flatToMm": mm(np.ptp(bd["P"] @ np.array([0, 1.0, 0])))}}

    # 5. the files
    for tier, budget in (("film", a.film_tris), ("rough", a.rough_tris)):
        total = sum(len(b["F"]) for b in bodies.values())
        outb = {}
        for m_id, b in bodies.items():
            w = weld(b)
            share = max(50, int(budget * len(b["F"]) / max(total, 1)))
            Fs = I.simplify(w["P"], w["UV"], w["F"], share) if len(w["F"]) > share else w["F"]
            Fs, Ps, Ns, UVs = I.compact(Fs, w["P"], w["N"], w["UV"])
            outb[m_id] = {"P": Ps, "N": Ns, "UV": UVs, "F": Fs}
        path = os.path.join(a.out_dir, f"watch.{tier}.glb")
        size = write(path, outb, dial, src_g, built_g)
        # read back and measured on the written file
        g = Glb(path)
        body = join(*[{"P": g.acc(p["attributes"]["POSITION"]).astype(np.float64), "N": g.acc(p["attributes"]["NORMAL"]).astype(np.float64),
                       "UV": g.acc(p["attributes"]["TEXCOORD_0"]).astype(np.float64), "F": g.acc(p["indices"]).astype(np.int64).reshape(-1, 3)} for p in g.json["meshes"][0]["primitives"]])
        dp = g.json["meshes"][1]["primitives"][0]
        DP, DN, DUV = (g.acc(dp["attributes"][k]).astype(np.float64) for k in ("POSITION", "NORMAL", "TEXCOORD_0"))
        DF = g.acc(dp["indices"]).astype(np.int64).reshape(-1, 3)
        Sb = sample(body["P"], body["F"], 300000, rng)
        tp, _ = crest(Sb, R, R + 0.0055)
        rb = np.hypot(Sb[:, 0], Sb[:, 1])
        over = int(((rb < R - 0.0001) & (Sb[:, 2] > 1e-6)).sum())
        fn = np.cross(DP[DF[:, 1]] - DP[DF[:, 0]], DP[DF[:, 2]] - DP[DF[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True)
        Au = np.c_[DUV - DUV.mean(axis=0)]
        Xd, *_ = np.linalg.lstsq(Au, DP - DP.mean(axis=0), rcond=None)
        u_dir, v_dir = Xd[0] / np.linalg.norm(Xd[0]), Xd[1] / np.linalg.norm(Xd[1])
        tris = int(len(body["F"]) + len(DF))
        draws = len(g.json["meshes"][0]["primitives"]) + 1
        pics = sum(len(g.view(im["bufferView"])) for im in g.json.get("images", []))
        rep[tier] = {"file": path, "bytes": int(size), "MB": round(size / 1e6, 3), "draws": draws, "triangles": tris, "bodyTriangles": int(len(body["F"])), "picturesInTheFileMB": round(pics / 1e6, 3),
                     "rimOverTheFaceMm": {"least": mm(tp[np.isfinite(tp)].min()), "most": mm(tp[np.isfinite(tp)].max()), "slices": int(np.isfinite(tp).sum())}}
        say(f"{tier}: {rep[tier]['MB']} MB, {draws} draws, {tris} triangles (the body {len(body['F'])} of {total} after the cut; the built watch 3 draws, {len(built['F'])} triangles); pictures {rep[tier]['picturesInTheFileMB']} MB")
        across = 2 * float(np.hypot(DP[:, 0], DP[:, 1]).max())
        bar(f"{tier}: the face {mm(DIAL_M)} mm across", abs(across - DIAL_M) < 1e-5, mm(across))
        bar(f"{tier}: the face flat to 0.1 mm", np.ptp(DP[:, 2]) <= 0.0001, mm(np.ptp(DP[:, 2])))
        bar(f"{tier}: the face 0.3 mm or more under the bezel's rim, all {BINS} slices round", np.isfinite(tp).all() and tp.min() >= UNDER_M, [mm(tp[np.isfinite(tp)].min()), int(np.isfinite(tp).sum())])
        bar(f"{tier}: the face's normal is +z", bool((fn[:, 2] > 0.999999).all() and (DN[:, 2] > 0.999999).all()), round(float(fn[:, 2].min()), 6))
        bar(f"{tier}: 3 along +x and 12 along +y (the picture's top; a GLB's v runs down the picture)", u_dir[0] > 0.9999 and v_dir[1] < -0.9999, [[round(float(v), 4) for v in u_dir], [round(float(v), 4) for v in v_dir]])
        bar(f"{tier}: nothing of the file over the made face", over == 0, over)
        bar(f"{tier}: no more draws than the built watch's 3", draws <= 3, draws)
    rep["pass"] = all(b["pass"] for b in rep["bars"])
    if a.report:
        with open(a.report, "w") as f:
            json.dump(rep, f, indent=1)
    say("ALL BARS PASS" if rep["pass"] else "A BAR IS MISSED: " + "; ".join(b["bar"] for b in rep["bars"] if not b["pass"]))
    sys.exit(0 if rep["pass"] else 2)


if __name__ == "__main__":
    main()
