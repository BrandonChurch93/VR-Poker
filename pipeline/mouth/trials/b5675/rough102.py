#!/usr/bin/env python3
"""rough102.py (WORDS_c4.md, pushed before this tool): rough's lower row's two patches at the widest speech close, by the two draws in hand (today's lmB_r13 with
the grey; VT98r's v98B_r13 with [30, 7, 6]). (i) the forecast's rule checked on a draw; (ii) the colour by the words' rule; (iii) rule (R1) forecast with it.
The lay, the patches and (R1) are b5648/rough/read98.py's own lines, run as they stand. No build, no draw, no bar."""
import sys, os, struct, json, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); RS = open(f"{D}/../b5648/rough/read98.py").read(); keep = sys.argv; exec(RS[RS.index("import sys, math"):RS.index("mode = sys.argv[1]")]); sys.argv = keep
def lin(v): v = np.asarray(v, float) / 255.0; return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
def srgb(l): l = np.clip(l, 0, 1); return 255.0 * np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
def colours(glb):
    b = open(glb, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = b[20 + n + 8:]; pr = [x for x in j["meshes"] if x.get("name") == "head"][0]["primitives"][0]; a = j["accessors"][pr["attributes"]["COLOR_0"]]; v = j["bufferViews"][a["bufferView"]]
    assert a["componentType"] == 5121 and not v.get("byteStride"); return np.frombuffer(bn, "u1", count=a["count"] * 4, offset=v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, 4)[:, :3].astype(float)
C95 = colours("/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"); C98 = colours("/dev/shm/mi/vt98/VT98r/vince-head.rough.glb"); P = np.array([30.0, 7.0, 6.0]); rgb = lambda v: "[" + ", ".join(f"{x:.0f}" for x in v) + "]"
F0 = still("lmB_r13"); F1 = still("v98B_r13"); B0 = F0[box[1]:box[3] + 1, box[0]:box[2] + 1]; B1 = F1[box[1]:box[3] + 1, box[0]:box[2] + 1]; WL = np.array([0.2126, 0.7152, 0.0722])
hold = np.where(np.isin(T, ROWS).any(1))[0]; cells = np.isin(tid, hold); share = cells.reshape(K.shape[0] // S, S, K.shape[1] // S, S).mean((1, 3))
print(f"rough102.py (WORDS_c4.md): rough, the widest speech close; today's still lmB_r13 (VT95r 27ea6640) and VT98r's still v98B_r13; the 9 rows' stored colour today: " + "; ".join(f"{i} {rgb(C95[i])}" for i in ROWS) + f"; in VT98r: {rgb(C98[ROWS[0]])} on all 9: {'yes' if (C98[ROWS] == P).all() else 'NO'}")
print(f"   triangles that hold one of the 9 rows {len(hold)}; px with a cell of one {int((share > 0).sum())}; patches {len(patches)}")
plan = []
for pi, m in enumerate(patches):
    core = m & (sh3 >= 8); ring = ndi.binary_dilation(m, structure=E8, iterations=3) & ~m & (sh3 == 0); tr = np.unique(tid[np.repeat(np.repeat(m, S, 0), S, 1) & cells]); rows = sorted(set(np.unique(T[tr]).tolist()) & set(ROWS)); g = np.median(C95[rows], 0)
    f = srgb(np.median(lin(B0[core]), 0) * P / g); d = np.median(B1[core], 0)
    print(f"patch {pi + 1}: {int(m.sum())} px at {where(m)}; core {int(core.sum())} px; ring {int(ring.sum())} px; its seen triangles {tr.tolist()}; its rows of the 9: {rows}; their stored middle today {rgb(g)}")
    print(f"   (i) the rule checked on a draw: the core's middle today {rgb(np.median(B0[core], 0))}; forecast for [30, 7, 6] by the rule {rgb(f)}; as drawn (VT98r) {rgb(d)}; drawn less forecast {rgb(d - f)} levels; in linear light drawn over forecast [" + ", ".join(f"{x:.2f}" for x in lin(d) / lin(f)) + "]")
    rl = np.median(lin(B1[ring]), 0); cl = np.median(lin(B1[core]), 0); c = np.clip(np.round(P * rl / cl), 0, 255)
    print(f"   (ii) VT98r's still: the ring's middle {rgb(srgb(rl))}, the core's middle {rgb(srgb(cl))}; ring over core in linear light [" + ", ".join(f"{x:.2f}" for x in rl / cl) + f"]; the colour by the rule: {rgb(c)}")
    plan.append((pi, m, core, ring, rows, c))
F2 = lin(B1).copy()
for pi, m, core, ring, rows, c in plan:
    near = ndi.binary_dilation(m, structure=E8, iterations=3); w = (share * near)[:, :, None]; F2 = F2 * (1 - w) + F2 * w * (c / P)
F2 = srgb(F2); L = F2 @ WL; Q = F2[:, :, 0] / np.maximum(F2[:, :, 1], 1.0); ok = True
for pi, m, core, ring, rows, c in plan:
    la, lb = np.percentile(L[ring], [10, 90]); qa, qb = np.percentile(Q[ring], [10, 90]); ml, mq = np.median(L[core]), np.median(Q[core]); out = int(((L[core] < L[ring].min()) | (L[core] > L[ring].max()) | (Q[core] < Q[ring].min()) | (Q[core] > Q[ring].max())).sum())
    A, B, C_ = la <= ml <= lb, qa <= mq <= qb, out <= core.sum() / 10; da, db = min(ml - la, lb - ml), min(mq - qa, qb - mq); road = bool(A and B and C_ and da >= 10 and db >= 0.2); ok &= road
    print(f"   (iii) patch {pi + 1} FORECAST with {rgb(c)} on rows {rows}: the core's mean {rgb(F2[core].mean(0))} (the ring's {rgb(F2[ring].mean(0))}); (a) luminance {ml:.1f} against {la:.1f}..{lb:.1f}: {'inside' if A else 'OUTSIDE'}, {da:.1f} from the nearer edge; (b) red over green {mq:.3f} against {qa:.3f}..{qb:.3f}: {'inside' if B else 'OUTSIDE'}, {db:.3f} from the nearer edge; (c) {out} of {int(core.sum())} core px outside: {'inside' if C_ else 'OUTSIDE'}; by the words' line 3: {'a road' if road else 'NO road'}")
d = np.abs(F2 - B1).max(2) > 2; print(f"   px that move against VT98r's still by over 2 of 255 in the forecast: {int(d.sum())}" + (f" at {where(d)}" if d.any() else "") + f"; the ring's px moved by the forecast: {int(sum((d & r).sum() for _, _, _, r, _, _ in plan))}")
print(f"BY THE WORDS' LINE 3: {'A ROAD: both patches inside with the margins asked' if ok else 'NO ROAD by this rule'}; the colours: " + "; ".join(f"rows {r}: {rgb(c)}" for _, _, _, _, r, c in plan))
# ONE ADDITION after the first print (rough102.first.out; nothing above changed): (iv) the same forecast with the colour taken by the ring's MEAN over the core's MEAN
# (linear light) in place of the middles. A rule named AFTER the read: printed for the lead's eye alone; by the words' line 3 no road is taken by it.
G2 = lin(B1).copy(); cs = []
for pi, m, core, ring, rows, c in plan:
    c4 = np.clip(np.round(P * lin(B1[ring]).mean(0) / lin(B1[core]).mean(0)), 0, 255); cs.append(c4); near = ndi.binary_dilation(m, structure=E8, iterations=3); w = (share * near)[:, :, None]; G2 = G2 * (1 - w) + G2 * w * (c4 / P)
G2 = srgb(G2); L4 = G2 @ WL; Q4 = G2[:, :, 0] / np.maximum(G2[:, :, 1], 1.0)
for (pi, m, core, ring, rows, c), c4 in zip(plan, cs):
    la, lb = np.percentile(L4[ring], [10, 90]); qa, qb = np.percentile(Q4[ring], [10, 90]); ml, mq = np.median(L4[core]), np.median(Q4[core]); out = int(((L4[core] < L4[ring].min()) | (L4[core] > L4[ring].max()) | (Q4[core] < Q4[ring].min()) | (Q4[core] > Q4[ring].max())).sum())
    print(f"   (iv) AFTER the read, no road by it: patch {pi + 1} with the ring's mean's colour {rgb(c4)} on rows {rows}: the core's mean {rgb(G2[core].mean(0))} (the ring's {rgb(G2[ring].mean(0))}); (a) luminance {ml:.1f} against {la:.1f}..{lb:.1f}, {min(ml - la, lb - ml):.1f} from the nearer edge; (b) red over green {mq:.3f} against {qa:.3f}..{qb:.3f}, {min(mq - qa, qb - mq):.3f} from the nearer edge; (c) {out} of {int(core.sum())} core px outside; the ring's own middle red over green {np.median(Q4[ring]):.3f}")
