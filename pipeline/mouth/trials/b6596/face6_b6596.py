#!/usr/bin/env python3
# face6_b6596.py (B6596 (2)), by file, no draw; WORDS_b6596.md pushed first. For each of the six nearest edges of edge.out (B6587): does the
# triangle across it face the eye or away at the instant, and is the edge an open side. Added beyond the letter, and said so in the words: for
# each cell the nearest edge of the skin's own outline in the lay (an edge of a wholly-skin triangle that faces the eye, with no wholly-skin
# triangle facing the eye across it). The lay: the rough head's file, the page's printed weights and matrixWorld at frame 46 (b6537's probe) and
# an eye MADE from setCamera's arguments (made, not read from the page). Also prints the file's own material entry of the head (for (3)).
import json, struct, math, numpy as np
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; W = 1080; MISS = 1.21; GREAT = 5.39
CELLS = [("c2_seat_r20", 504, 545, 3990, 1755, 1744), ("c3_seat_l20", 497, 527, 1535, 68, 1712), ("c3_seat_l20", 502, 562, 2556, 122, 120),
         ("c3_seat_l20", 528, 556, 1559, 1784, 1757), ("c3_seat_l20", 529, 526, 2554, 49, 75), ("c4_draws_seat", 540, 566, 1566, 1790, 1695)]
PN = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
def say(s): print("face6_b6596.py | " + s)
r74 = json.load(open("/dev/shm/mi/b6374/draw/print.json")); pr = json.load(open("/dev/shm/mi/b6537/draw/probe.json"))
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc(i, w):
    a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
    out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
    if "sparse" in a:
        sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0))
        out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
    return out
d = [x for x in pr["draws"] if x["name"] == "head"][0]; m = [x for x in j["meshes"] if x.get("name") == "head"][0]; p = m["primitives"][0]
R32 = acc(p["attributes"]["POSITION"], 3); R0 = R32.astype(float); TR = acc(p["indices"], 1).ravel().astype(np.int64).reshape(-1, 3); assert len(R0) == d["points"]
M = np.array(d["matrixWorld"], float).reshape(4, 4).T; names = m["extras"]["targetNames"]; MOVE = np.zeros_like(R0); used = 0
for k, tg in enumerate(p["targets"]):
    w = float(d["weights"].get(names[k], 0.0))
    if w != 0: MOVE += acc(tg["POSITION"], 3).astype(float) * w; used += 1
part = np.rint(acc(p["attributes"]["_PART"], 1).ravel()).astype(int)
tp = np.where((part[TR[:, 0]] == part[TR[:, 1]]) & (part[TR[:, 1]] == part[TR[:, 2]]), part[TR[:, 0]], -2); KIND = np.array([PN.get(int(k), "mixed") for k in tp]); SKIN = tp == 0
V = (R0 + MOVE) @ M[:3, :3].T + M[:3, 3]; A, B, C = V[TR[:, 0]], V[TR[:, 1]], V[TR[:, 2]]; NRM = np.cross(B - A, C - A); det = float(np.linalg.det(M[:3, :3])); sgn = 1.0 if det > 0 else -1.0
say(f"the head: {len(R0):,} rows, {len(TR):,} triangles ({int(SKIN.sum()):,} wholly skin, {int((tp == -2).sum()):,} mixed), {used} shapes with a weight, the instant frame {r74['frame']['index']} tick {r74['frame']['tick']}; the head's matrix keeps the winding (its determinant {det:.6f} is {'over' if det > 0 else 'UNDER'} 0)")
mat = j["materials"][p["material"]]; say(f"the file's own material entry of the head's one draw (for (3)): {json.dumps(mat)[:700]}")
say(f"   so by the file: doubleSided {mat.get('doubleSided', 'not written (the format reads that as false: one side)')}; alphaMode {mat.get('alphaMode', 'not written (the format reads that as OPAQUE)')}; alphaCutoff {mat.get('alphaCutoff', 'not written')}")
_, PK = np.unique(R32, axis=0, return_inverse=True); PK = PK.ravel()
EI = TR[:, [0, 1, 2]].ravel(); EJ = TR[:, [1, 2, 0]].ravel(); ET = np.repeat(np.arange(len(TR)), 3); E_ROW = {}; E_PLACE = {}
for t, i, jj in zip(ET.tolist(), EI.tolist(), EJ.tolist()):
    E_ROW.setdefault(frozenset((i, jj)), []).append(t); E_PLACE.setdefault(frozenset((int(PK[i]), int(PK[jj]))), []).append(t)
def proj(eye):
    aim = np.array(r74["setup"]["aim"], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2)
    vv = V - eye; Z = vv @ f; return (vv @ r / Z / t + 1) / 2 * W, (1 - vv @ u / Z / t) / 2 * W, Z
def pt_seg(pt, a, bb):
    ab = bb - a; L2 = float(ab @ ab); s = 0.0 if L2 == 0 else min(1.0, max(0.0, float((pt - a) @ ab) / L2)); return float(np.linalg.norm(pt - (a + s * ab)))
def cross2(o, a, bb): return (a[0] - o[0]) * (bb[1] - o[1]) - (a[1] - o[1]) * (bb[0] - o[0])
def seg_hit(p1, p2, p3, p4): return (cross2(p3, p4, p1) * cross2(p3, p4, p2) <= 0) and (cross2(p1, p2, p3) * cross2(p1, p2, p4) <= 0)
def sq_seg(x, y, a, bb):
    c = [np.array(q, float) for q in ((x, y), (x + 1, y), (x + 1, y + 1), (x, y + 1))]
    if any(x <= q[0] <= x + 1 and y <= q[1] <= y + 1 for q in (a, bb)) or any(seg_hit(a, bb, c[k], c[(k + 1) % 4]) for k in range(4)): return 0.0
    return min([pt_seg(q, a, bb) for q in c] + [pt_seg(q, c[k], c[(k + 1) % 4]) for q in (a, bb) for k in range(4)])
tally = {"faces": 0, "away": 0, "open": 0, "o121": 0, "o539": 0, "osq0": 0}
for n, (key, x, y, T, na, nb) in enumerate(CELLS, 1):
    eye = np.array([c for c in r74["cells"] if c["key"] == key][0]["eye"], float); X, Y, Z = proj(eye); to = eye - A; dot = (NRM * to).sum(1) * sgn; F = dot > 0
    ang = np.degrees(np.arccos(np.clip(np.abs(dot) / (np.linalg.norm(NRM, axis=1) * np.linalg.norm(to, axis=1) + 1e-30), 0, 1)))
    ar = np.abs((X[TR[:, 1]] - X[TR[:, 0]]) * (Y[TR[:, 2]] - Y[TR[:, 0]]) - (X[TR[:, 2]] - X[TR[:, 0]]) * (Y[TR[:, 1]] - Y[TR[:, 0]])) / 2
    def tline(t): return f"triangle {t} ({KIND[t]}), rows {TR[t].tolist()}: {'faces the eye' if F[t] else 'faces AWAY from the eye'}, its flat lies {ang[t]:.1f} degrees off full-on (90 is edge-on), {ar[t]:.2f} px2 in the view"
    assert na in TR[T] and nb in TR[T]; mid = np.array([x + 0.5, y + 0.5]); P2 = lambda i: np.array([X[i], Y[i]])
    say(f"CELL {n}: {key} px ({x}, {y}). The eye {eye.tolist()} is MADE from setCamera's arguments, not read from the page; every line below rests on it.")
    say(f"  the front triangle: {tline(T)}")
    across = [t for t in E_ROW[frozenset((na, nb))] if t != T]; byplace = [t for t in E_PLACE[frozenset((int(PK[na]), int(PK[nb])))] if t != T and t not in across]
    say(f"  the nearest edge, rows {na} and {nb} ({pt_seg(mid, P2(na), P2(nb)):.3f} px from the px's middle): triangles across it by row {len(across)}, by place alone {len(byplace)}; an open side: {'YES' if not across and not byplace else 'no'}")
    for t in across + byplace: say(f"    across: {tline(t)}")
    allf = bool(across or byplace) and all(F[t] for t in across + byplace)
    if not across and not byplace: tally["open"] += 1; say("  -> the edge is an open side: the px lies on the skin's own outline and a mixed px is what 4 samples give.")
    elif allf: tally["faces"] += 1; say("  -> the triangle across faces the eye and the edge is not an open side: by its nearest edge this px does NOT lie on the skin's own outline in the lay.")
    else: tally["away"] += 1; say("  -> the triangle across faces away: the px lies on the skin's own outline and a mixed px is what 4 samples give.")
    # added: the nearest edge of the skin's own outline in the lay
    tx = X[TR]; ty = Y[TR]; cand = np.where(SKIN & F & (Z[TR].min(1) > 0.05) & (tx.max(1) >= x - 40) & (tx.min(1) <= x + 41) & (ty.max(1) >= y - 40) & (ty.min(1) <= y + 41))[0]; outl = []; seen = set()
    for t in cand.tolist():
        for k in range(3):
            a, bb = int(TR[t, k]), int(TR[t, (k + 1) % 3]); pk = frozenset((int(PK[a]), int(PK[bb])))
            if (t, pk) in seen: continue
            seen.add((t, pk)); oth = [q for q in E_PLACE[pk] if q != t]
            if any(SKIN[q] and F[q] for q in oth): continue
            why = "an open side (no triangle across)" if not oth else "the skin triangle across faces away" if any(SKIN[q] and not F[q] for q in oth) else "the triangle across is not wholly skin: " + ", ".join(f"{q} ({KIND[q]}, {'faces the eye' if F[q] else 'faces away'})" for q in oth)
            outl.append((pt_seg(mid, P2(a), P2(bb)), sq_seg(x, y, P2(a), P2(bb)), t, a, bb, why))
    if outl:
        outl.sort(); dm, ds, t, a, bb, why = outl[0]; dsq = min(q[1] for q in outl); n121 = sum(1 for q in outl if q[1] < MISS); tally["o121"] += dm < MISS; tally["o539"] += dm < GREAT; tally["osq0"] += dsq == 0.0
        say(f"  ADDED, the nearest edge of the skin's own outline in the lay (not tested for being hidden by nearer skin): rows {a} and {bb} of triangle {t}, {dm:.3f} px from the px's middle; {why}")
        say(f"     from the px's square the nearest outline edge is {dsq:.3f} px (0 means one crosses the px); outline edges nearer than {MISS} px to the square: {n121}; {dm:.3f} px is {'nearer than' if dm < MISS else 'NOT nearer than'} the {MISS} px miss at the 95th in c3 and {'nearer than' if dm < GREAT else 'NOT nearer than'} c3's greatest miss {GREAT} px (B6510 (1))")
    else: say("  ADDED: no edge of the skin's own outline within 40 px in the lay")
say(f"THE COUNT, of the six nearest edges: the triangle across faces the eye {tally['faces']}, faces away {tally['away']}, an open side {tally['open']}")
say(f"THE COUNT, added, of six cells: an edge of the skin's own outline nearer the px's middle than {MISS} px: {tally['o121']}; nearer than {GREAT} px: {tally['o539']}; one crossing the px's square: {tally['osq0']}")
