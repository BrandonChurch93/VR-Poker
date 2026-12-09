#!/usr/bin/env python3
"""rough_edge_form.py <pair folder in> <pair folder out> <out record json>          (run from pipeline/heads/vince/tripo)

ONE trial (lead's B4681; the form is the one rough_edge_forms_print.py read with the bar met and no folded triangle;
it is NOT the one point on the side 1756 - 1782 the lead named, which that print read moving the edge by 0 px), placed
nowhere: on ROUGH alone, at the lower lip's upper edge of the picture's left quarter,
  1. point 1781 takes film's edge point 5951: its rest place and its row in every shape (its facing, its place in the
     picture and its tangent stay as they are);
  2. ONE new point (the last, 7439) on the side 1756 - 1781: the two triangles on that side are cut in two. It stands
     at film's edge point 5966's rest place and carries film's rows of every shape there and film's facing there; its
     place in rough's own picture is the side's own at the nearest place of the side as it stood (rough's picture is
     not laid as film's); its tangent is made by fit_head.py's own rule over its own triangles; colour, part and the
     second picture place are the side's ends';
  3. the side 1756 - 1782 is turned to 7439 - 1761 (the two triangles on it become the two on the other diagonal);
  4. the fold's line point behind that edge, 1780, and its copy 7348 (the same place and rows, the other side of the
     picture's seam) take film's fold line point 5964: its rest place and its row in every shape (facing, picture
     place and tangent stay). Without it the gate's own row reads the two 1.50 mm over the lowered rim in the laugh
     with jawOpen at 0.50 (bar 0.5), and in the laugh's still the point stands 5.3 px over the edge (1.2 as placed).
     5964 is film's nearest point of the lower lip's fold line to 1780 at rest (1.66 mm).
The triangles keep their numbers: a cut triangle's first half lies where the triangle lay and its second half is laid
last (tripo.json names the hairline's 40 rows by their numbers).
Film is copied byte for byte; fit_head.json is copied if the folder holds one. Every other point, triangle, row,
picture and number of rough keeps its bytes; the file is packed anew in the same order (each piece on a 4-byte place).
The packer is proved first: the file as it came, packed again with nothing changed, must be the file byte for byte
(the file as it came may carry 4 spaces after its list where none are needed; the new file carries none there).
A shape's written least and greatest are written anew only where the rows change them; two shapes of the file as it
came carry a written least that is not their stored rows' (named in the record): they are not mended here.
A row is stored for a point as film stores it (where film's row there is not 0), so a row of 1781 can come or go.
The print and the record say: points, triangles, bytes and git blobs before and after; the shapes whose stored rows
grew or shrank; what the laid file reads against the form laid in the points alone (must be equal)."""
import json, os, shutil, struct, subprocess, sys, numpy as np
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import lip_teeth_row as LT
src, dst, recp = sys.argv[1:4]; PA, PB, PC, PD, F_MOVE, F_NEW = 1756, 1781, 1782, 1761, 5951, 5966; FOLD, F_FOLD = (1780, 7348), 5964; MOVES = {PB: F_MOVE, FOLD[0]: F_FOLD, FOLD[1]: F_FOLD}
root = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True).strip(); now = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip(); ch = len(subprocess.check_output(["git", "status", "--porcelain"], cwd=root, text=True).splitlines())
os.makedirs(dst, exist_ok=True); blob = lambda f: subprocess.check_output(["git", "hash-object", f], text=True).strip()
for name in ("vince-head.film.glb", "fit_head.json"):
    if os.path.exists(os.path.join(src, name)): shutil.copyfile(os.path.join(src, name), os.path.join(dst, name))
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}; DT = {5126: "<f4", 5123: "<u2", 5121: "u1", 5125: "<u4"}
def read(f):
    raw = open(f, "rb").read(); assert raw[:4] == b"glTF"; jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); bl = struct.unpack_from("<I", raw, 20 + jl)[0]; B = raw[28 + jl:28 + jl + bl]; assert 28 + jl + bl == len(raw) and len(G["buffers"]) == 1
    V = [B[b.get("byteOffset", 0):b.get("byteOffset", 0) + b["byteLength"]] for b in G["bufferViews"]]; return raw, G, V
def pack(G, V, spaces=0):
    out = bytearray()
    for b, v in zip(G["bufferViews"], V):
        out += b"\0" * (-len(out) % 4); b["byteOffset"] = len(out); b["byteLength"] = len(v); out += v
    out += b"\0" * (-len(out) % 4); G["buffers"][0]["byteLength"] = len(out); js = json.dumps(G, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4 + spaces)
    return b"glTF" + struct.pack("<II", 2, 28 + len(js) + len(out)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(out)) + b"BIN\0" + bytes(out)
def head(G):
    mesh = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]; assert len(mesh["primitives"]) == 1; return mesh, mesh["primitives"][0]
def arr(G, V, i):
    a = G["accessors"][i]; assert "sparse" not in a and not a.get("byteOffset") and not G["bufferViews"][a["bufferView"]].get("byteStride"); return np.frombuffer(V[a["bufferView"]], DT[a["componentType"]]).reshape(a["count"], NC[a["type"]]).copy()
def rows(G, V, pr, k):
    a = G["accessors"][pr["targets"][k]["POSITION"]]
    if "sparse" not in a: assert "bufferView" not in a; return np.zeros(0, "<u2"), np.zeros((0, 3), "<f4")
    s = a["sparse"]; assert s["indices"]["componentType"] == 5123 and not s["indices"].get("byteOffset") and not s["values"].get("byteOffset"); return np.frombuffer(V[s["indices"]["bufferView"]], "<u2").copy(), np.frombuffer(V[s["values"]["bufferView"]], "<f4").reshape(-1, 3).copy()
fi, fo = os.path.join(src, "vince-head.rough.glb"), os.path.join(dst, "vince-head.rough.glb"); raw, G, V = read(fi); jl0 = struct.unpack_from("<I", raw, 12)[0]; more = jl0 - len(raw[20:20 + jl0].rstrip(b" ")) - (-len(raw[20:20 + jl0].rstrip(b" ")) % 4)
assert more in (0, 4) and pack(json.loads(json.dumps(G)), V, more) == raw, "the packer does not give the file back as it came"
_, Gf, Vf = read(os.path.join(src, "vince-head.film.glb")); mf, pf = head(Gf); mesh, pr = head(G); names = list(mesh["extras"]["targetNames"]); assert names == list(mf["extras"]["targetNames"])
node = [n for n in G["nodes"] if n.get("name") == "head"][0]; assert all(G["accessors"][i]["count"] != G["accessors"][pr["attributes"]["POSITION"]]["count"] or i in list(pr["attributes"].values()) + [t["POSITION"] for t in pr["targets"]] for i in range(len(G["accessors"]))), "another accessor holds the head's point count"
At = {k: arr(G, V, i) for k, i in pr["attributes"].items()}; Af = {k: arr(Gf, Vf, i) for k, i in pf["attributes"].items()}; n0 = len(At["POSITION"]); NEW = n0; tri = arr(G, V, pr["indices"]).reshape(-1, 3).astype(int).tolist(); t0 = len(tri)
assert sorted(At) == ["COLOR_0", "NORMAL", "POSITION", "TANGENT", "TEXCOORD_0", "TEXCOORD_1", "_PART"] and n0 == 7439, (sorted(At), n0)
sb = set(node["extras"]["skinBehindTheLips"]); sbf = set([n for n in Gf["nodes"] if n.get("name") == "head"][0]["extras"]["skinBehindTheLips"]); assert set(FOLD) <= sb and F_FOLD in sbf and float(Af["_PART"][F_FOLD, 0]) == 0 and all(np.array_equal(At[k][FOLD[0]], At[k][FOLD[1]]) for k in ("POSITION", "NORMAL", "_PART")) and not ({PA, PB, PC, PD} & sb) and all(float(At["_PART"][p, 0]) == 0 for p in (PA, PB, PC, PD)) and float(Af["_PART"][F_MOVE, 0]) == 0 and float(Af["_PART"][F_NEW, 0]) == 0
# 1. the point that takes film's place
a_, b_ = At["POSITION"][PA].astype(float), At["POSITION"][PB].astype(float); pn = Af["POSITION"][F_NEW].astype(float); tt = float(np.clip((pn - a_) @ (b_ - a_) / ((b_ - a_) @ (b_ - a_)), 0, 1)); old_b = At["POSITION"][PB].copy(); At["POSITION"][PB] = Af["POSITION"][F_MOVE]
old_f = At["POSITION"][FOLD[0]].copy()
for p in FOLD: At["POSITION"][p] = Af["POSITION"][F_FOLD]              # 4. the fold's line point and its copy
# 2. the new point and the cut of the side PA - PB
add = {"POSITION": Af["POSITION"][F_NEW], "NORMAL": Af["NORMAL"][F_NEW], "TEXCOORD_0": ((1 - tt) * At["TEXCOORD_0"][PA].astype(float) + tt * At["TEXCOORD_0"][PB].astype(float)).astype("<f4")}
for k in ("COLOR_0", "_PART", "TEXCOORD_1"): assert np.array_equal(At[k][PA], At[k][PB]), k; add[k] = At[k][PA]
out = []; cut = []; last = []
for q in tri:
    if PA in q and PB in q:
        k = [j for j in range(3) if {q[j], q[(j + 1) % 3]} == {PA, PB}][0]; p0, p1, p2 = q[k], q[(k + 1) % 3], q[(k + 2) % 3]; out.append([p0, NEW, p2]); last.append([NEW, p1, p2]); cut.append(q)
    else: out.append(q)
assert len(cut) == 2, cut
tri = out + last
# 3. the side PA - PC turned to NEW - PD
two = [q for q in tri if PA in q and PC in q]; assert len(two) == 2 and sorted(set(two[0]) ^ set(two[1])) == sorted((NEW, PD)), two
q1 = [q for q in two if NEW in q][0]; q2 = [q for q in two if PD in q][0]; k = q1.index(NEW); s0, s1 = q1[(k + 1) % 3], q1[(k + 2) % 3]; i1, i2 = [i for i, q in enumerate(tri) if q is q1][0], [i for i, q in enumerate(tri) if q is q2][0]; tri[i1] = [NEW, s0, PD]; tri[i2] = [NEW, PD, s1]; turned = [q1, q2]
P = np.vstack([At["POSITION"], add["POSITION"][None]]); NR = add["NORMAL"].astype(float); UV = np.vstack([At["TEXCOORD_0"], add["TEXCOORD_0"][None]]).astype(float); tan = np.zeros(3)
for q in tri:                                                           # fit_head.py's rule for a point's tangent, over the new point's own triangles
    if NEW in q:
        e1, e2 = P[q[1]].astype(float) - P[q[0]], P[q[2]].astype(float) - P[q[0]]; d1, d2 = UV[q[1]] - UV[q[0]], UV[q[2]] - UV[q[0]]; tan += (e1 * d2[1] - e2 * d1[1]) * np.sign(d1[0] * d2[1] - d2[0] * d1[1])
tan -= NR * (tan @ NR); assert np.linalg.norm(tan) > 1e-12; add["TANGENT"] = np.r_[tan / np.linalg.norm(tan), 1.0].astype("<f4")
for k, i in pr["attributes"].items():
    a = G["accessors"][i]; At[k] = np.vstack([At[k], np.asarray(add[k], At[k].dtype)[None]]); V[a["bufferView"]] = At[k].tobytes(); a["count"] = n0 + 1
    if k == "POSITION": a["min"] = [float(x) for x in At[k].min(0)]; a["max"] = [float(x) for x in At[k].max(0)]
ia = G["accessors"][pr["indices"]]; assert ia["componentType"] == 5123 and n0 + 1 < 65535; V[ia["bufferView"]] = np.array(tri, "<u2").tobytes(); ia["count"] = len(tri) * 3
# the rows: point PB takes film's F_MOVE's, the fold's two film's F_FOLD's, the new point film's F_NEW's
grew = {}; stale = []; bounds = []
for k, name in enumerate(names):
    a = G["accessors"][pr["targets"][k]["POSITION"]]; ix, val = rows(G, V, pr, k); fx_, fv = rows(Gf, Vf, pf, k); frow = lambda p: fv[np.nonzero(fx_ == p)[0][0]] if (fx_ == p).any() else None; was = len(ix)
    fits = (not len(ix)) or (np.array_equal(np.array(a["min"], "<f4"), np.minimum(val.min(0), 0)) and np.array_equal(np.array(a["max"], "<f4"), np.maximum(val.max(0), 0)))
    if not fits: stale.append(name)
    twins = [val[np.nonzero(ix == p)[0][0]].tobytes() if (ix == p).any() else None for p in FOLD]; assert twins[0] == twins[1], "the fold's point and its copy do not move alike in " + name
    keep = ~np.isin(ix, list(MOVES)); had = sorted(int(p) for p in ix[~keep]); ix, val = ix[keep], val[keep]; rn = frow(F_NEW); laid = [r_ for r_ in (frow(F_MOVE), frow(F_FOLD)) if r_ is not None]; has = []
    for p, fp in sorted(MOVES.items()):
        rb = frow(fp)
        if rb is not None: at = int(np.searchsorted(ix, p)); ix = np.insert(ix, at, p); val = np.insert(val, at, rb, axis=0); has.append(p)
    if rn is not None: ix = np.append(ix, NEW).astype("<u2"); val = np.vstack([val, rn[None]])
    a["count"] = n0 + 1
    if "sparse" not in a:
        assert not has and rn is None, "a shape with no stored row would get one: " + name; continue
    assert len(ix) and (np.diff(ix.astype(int)) > 0).all(); s = a["sparse"]; s["count"] = int(len(ix)); V[s["indices"]["bufferView"]] = ix.astype("<u2").tobytes(); V[s["values"]["bufferView"]] = val.astype("<f4").tobytes()
    lo_, hi_ = np.minimum(val.min(0), 0), np.maximum(val.max(0), 0)
    if not fits: two_ = np.array(laid + [r_ for r_ in (rn,) if r_ is not None] + [np.zeros(3, "<f4")]); lo_, hi_ = np.minimum(two_.min(0), np.array(a["min"], "<f4")), np.maximum(two_.max(0), np.array(a["max"], "<f4"))      # a shape whose written least and greatest were not its stored rows' as it came: only widened, never mended here
    if not (np.array_equal(np.array(a["min"], "<f4"), lo_) and np.array_equal(np.array(a["max"], "<f4"), hi_)): a["min"] = [float(x) for x in lo_]; a["max"] = [float(x) for x in hi_]; bounds.append(name)
    if len(ix) != was or had != has: grew[name] = {"storedRowsBefore": was, "after": int(len(ix)), "ofThePointsMovedHadARow": had, "haveOneNow": has, "theNewPointHasOne": rn is not None}
new = pack(G, V); open(fo, "wb").write(new)
# the laid file against the form in the points alone
ga, gb, gf = LT.load(fi), LT.load(fo), LT.load(os.path.join(src, "vince-head.film.glb")); assert len(gb["P"]) == n0 + 1 and len(gb["tri"]) == t0 + 2 and np.array_equal(gb["part"][:n0], ga["part"]) and gb["part"][NEW] == 0 and gb["extras"]["skinBehindTheLips"] == ga["extras"]["skinBehindTheLips"]
same = np.ones(n0, bool); same[list(MOVES)] = False; assert np.array_equal(gb["P"][:n0][same], ga["P"][same]) and all(np.array_equal(gb["P"][p], gf["P"][fp]) for p, fp in MOVES.items()) and np.array_equal(gb["P"][NEW], gf["P"][F_NEW])
for k in ga["T"]: assert np.array_equal(gb["T"][k][:n0][same], ga["T"][k][same]) and all(np.array_equal(gb["T"][k][p], gf["T"][k][fp]) for p, fp in MOVES.items()) and np.array_equal(gb["T"][k][NEW], gf["T"][k][F_NEW]), k
ta = {tuple(q) for q in ga["tri"].tolist()}; tb = {tuple(q) for q in gb["tri"].tolist()}; gone = sorted(ta - tb); come = sorted(tb - ta); assert len(gone) == 3 and len(come) == 5, (gone, come); la, lb = ga["tri"].tolist(), gb["tri"].tolist(); assert len(lb) == len(la) + 2 and sum(1 for i in range(len(la)) if la[i] != lb[i]) == 3 and all(tuple(la[i]) in set(map(tuple, gone)) for i in range(len(la)) if la[i] != lb[i]), "a triangle that stays does not keep its number"
_, G2, V2 = read(fo); _, G0, V0 = read(fi); touched = [i for i in range(len(V0)) if V0[i] != V2[i]]; assert len(V0) == len(V2) and len(G0["accessors"]) == len(G2["accessors"]) and G0["images"] == G2["images"] and G0["materials"] == G2["materials"] and G0["nodes"] == G2["nodes"]
rec = {"commit": now, "changes": "zero +changes" if ch == 0 else "%d +changes" % ch, "headMirrored": False, "trial": "rough's lower lip's upper edge at the left quarter (lead's B4681), placed nowhere",
       "what": {"pointThatTakesFilmsPlaceAndRows": {"rough": PB, "film": F_MOVE, "movedAtRestMm": round(float(np.linalg.norm(At["POSITION"][PB].astype(float) - old_b) * 1000), 3)},
                "newPoint": {"rough": NEW, "onTheSide": [PA, PB], "atTheSidesShare": round(tt, 4), "film": F_NEW, "restMm": [round(float(x) * 1000, 3) for x in add["POSITION"]], "facing": [round(float(x), 4) for x in add["NORMAL"]], "pictureplace": [round(float(x), 5) for x in add["TEXCOORD_0"]], "tangent": [round(float(x), 4) for x in add["TANGENT"]]},
                "foldsLinePointsThatTakeFilmsPlaceAndRows": {"rough": list(FOLD), "film": F_FOLD, "movedAtRestMm": round(float(np.linalg.norm(At["POSITION"][FOLD[0]].astype(float) - old_f) * 1000), 3)}, "everyTriangleThatStaysKeepsItsNumber": True, "trianglesCut": cut, "sideTurned": {"from": [PA, PC], "to": [NEW, PD], "theTwoBefore": turned}, "trianglesGone": [list(q) for q in gone], "trianglesCome": [list(q) for q in come]},
       "shapesWhoseStoredRowsChangedInCount": grew, "shapesWhoseWrittenLeastOrGreatestChanged": bounds, "shapesWhoseWrittenLeastAndGreatestWereNotTheirStoredRowsAsTheFileCame_notMendedHere": stale, "piecesOfTheFileThatChanged": len(touched), "ofAllPieces": len(V0),
       "rough": {"before": {"points": n0, "triangles": t0, "bytes": len(raw), "blob": blob(fi)}, "after": {"points": n0 + 1, "triangles": len(tri), "bytes": len(new), "blob": blob(fo)}},
       "film": {"before": {"bytes": os.path.getsize(os.path.join(src, "vince-head.film.glb")), "blob": blob(os.path.join(src, "vince-head.film.glb"))}, "after": {"bytes": os.path.getsize(os.path.join(dst, "vince-head.film.glb")), "blob": blob(os.path.join(dst, "vince-head.film.glb"))}}}
json.dump(rec, open(recp, "w"), indent=1); print(json.dumps(rec, indent=1))
