#!/usr/bin/env python3
# both.py: B5446 (4), ONE read, no build and no draw: the things the readers of sheet m466 find in both cells and not in the copy, at the laugh's peak
# on the close still (13.3 degrees) of the carried film file (e681627e; sheet 13's row 2 A and row 4): (a) the bright orange-red px at the mouth's
# corners, (b) the small checker on the tongue's back, (c) the thin orange-red line under the middle lower teeth. For each: which part of the file is
# nearest the eye there (files alone: the head's triangles drawn by part from the close camera, a triangle seen from its back left out as the page
# leaves it out, 2 x 2 sub-px a px), which rows, their rest place and stored colour. And (d): do the shadow passes draw the lining's rows that stand
# before the skin (Report 261): the side of those triangles the lights see, by the code's rule.
# The part numbers are the file's own (_PART): 0 skin (the head's), 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 lining (1 to 5 the mouth's).
# The stick is not in the head's mesh and is not drawn here; px it covers are named by what stands behind it.
import sys, json, math, io, numpy as np
from PIL import Image
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
S = 2; BX0, BY0, BX1, BY1 = 235, 195, 955, 645   # sheet 13's close laugh cell: still px = cell px + (235, 195)
W = (BX1 - BX0) * S; H = (BY1 - BY0) * S; NAMES = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
g = M.load("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"); h = g["head"]; T = h["T"]; part = h["part"]; R = h["P"] * 1000; J = g["json"]
pr = J["meshes"][h["node"]["mesh"]]["primitives"][0]; at = pr["attributes"]; C = g["acc"](at["COLOR_0"])[:, :3].astype(float); C = C * (255 if C.max() <= 1.0 else 255 / 65535 if C.max() > 255 else 1)
d = json.load(open("/dev/shm/mi/vh2/page_weights.laugh.film.placed.json")); P = M.posed(g, dict(d["shapes"])); Mw = np.array(d["world"], float).reshape(4, 4).T; Pw = P @ Mw[:3, :3].T + Mw[:3, 3]
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(13.3) / 2)
v = Pw - eye; Z = v @ f; X = ((v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 - BX0) * S; Y = ((1 - v @ u / Z / t) / 2 * 720 - BY0) * S
def raster(tris):
    depth = np.full((H, W), np.inf); tid = np.full((H, W), -1, np.int64)
    for i, (a, b, c) in enumerate(tris):
        xa, xb, xc = X[a], X[b], X[c]; ya, yb, yc = Y[a], Y[b], Y[c]; x0 = max(0, int(math.floor(min(xa, xb, xc)))); x1 = min(W - 1, int(math.ceil(max(xa, xb, xc)))); y0 = max(0, int(math.floor(min(ya, yb, yc)))); y1 = min(H - 1, int(math.ceil(max(ya, yb, yc))))
        if x1 < x0 or y1 < y0: continue
        den = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc)
        if abs(den) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); l1 = ((yb - yc) * (gx - xc) + (xc - xb) * (gy - yc)) / den; l2 = ((yc - ya) * (gx - xc) + (xa - xc) * (gy - yc)) / den; l3 = 1 - l1 - l2
        m = (l1 >= 0) & (l2 >= 0) & (l3 >= 0); z = 1 / (l1 / Z[a] + l2 / Z[b] + l3 / Z[c]); sub = depth[y0:y1 + 1, x0:x1 + 1]; st = tid[y0:y1 + 1, x0:x1 + 1]; m &= z < sub; sub[m] = z[m]; st[m] = i
    return depth, tid
tr = T[(part[T] <= 5).all(1)]; tr = tr[((X[tr] > -20) & (X[tr] < W + 20) & (Y[tr] > -20) & (Y[tr] < H + 20)).any(1) & (Z[tr] > 0).all(1)]
a, b, c = tr[:, 0], tr[:, 1], tr[:, 2]; sg = np.sign((X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]))
sk = tr[part[tr[:, 0]] == 0]; _, t0 = raster(sk); sks = sg[part[tr[:, 0]] == 0]; skin_sign = np.sign(np.median(sks[t0[t0 >= 0]])); front = tr[sg == skin_sign]; dep, tid = raster(front)
pp = np.where(tid >= 0, part[front[np.maximum(tid, 0), 0]], -1)   # the part nearest the eye at each sub-px, back sides left out
UV = g["acc"](at["TEXCOORD_0"]).astype(float); _buf = open("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb", "rb").read(); _n0 = int.from_bytes(_buf[12:16], "little"); _bin = _buf[20 + _n0 + 8:]; _im = J["images"][J["textures"][J["materials"][pr["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; _bv = J["bufferViews"][_im["bufferView"]]; BASE = np.asarray(Image.open(io.BytesIO(_bin[_bv.get("byteOffset", 0):_bv.get("byteOffset", 0) + _bv["byteLength"]])).convert("RGB")).astype(float)
A = np.asarray(Image.open("/dev/shm/mi/lit/vt94c_twin/vince_film_cam_laugh.png").convert("RGB")).astype(float)[BY0:BY1, BX0:BX1]; rr, gg, bb = A[..., 0], A[..., 1], A[..., 2]; L = 0.2126 * rr + 0.7152 * gg + 0.0722 * bb
px_part = pp[0::S, 0::S]; px_tid = tid[0::S, 0::S]
tooth = (L > 172) & (rr - bb < 65); print(f"the close cell 720 x 450 (still px = cell px + ({BX0}, {BY0})); how well the drawing by part sits on the still: of the px drawn as teeth ({int(((px_part == 1) | (px_part == 2)).sum())}) tooth-coloured by rq3's rule (Lum over 172, R-B under 65): {(tooth[(px_part == 1) | (px_part == 2)]).mean():.3f}; of the tooth-coloured px inside x 240..470, y 185..280 ({int(tooth[185:281, 240:471].sum())}) drawn as teeth: {((px_part == 1) | (px_part == 2))[185:281, 240:471][tooth[185:281, 240:471]].mean():.3f}")
def who(name, m):
    n = int(m.sum()); print(f"== {name}: {n} px")
    if not n: return
    ys, xs = np.nonzero(m); print(f"   cell x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; middle colour ({', '.join(str(int(q)) for q in np.median(A[m], 0))}), middle luma {float(np.median(L[m])):.1f}")
    for k in sorted(set(px_part[m].tolist()), key=lambda k: -int((px_part[m] == k).sum())):
        mk = m & (px_part == k); line = f"   {NAMES.get(k, 'nothing of the head (the stick, or past the head)')}: {int(mk.sum())} px ({mk.sum() / n:.3f})"
        if k >= 0:
            rows = np.unique(front[px_tid[mk]]); ys_, xs_ = np.nonzero(mk); line += f", cell x {xs_.min()}..{xs_.max()}, y {ys_.min()}..{ys_.max()}; lit middle colour ({', '.join(str(int(q)) for q in np.median(A[mk], 0))}); rows {len(rows)} ({rows.min()}..{rows.max()}), rest place mm x {R[rows, 0].min():+.1f}..{R[rows, 0].max():+.1f}, y {R[rows, 1].min():+.1f}..{R[rows, 1].max():+.1f}, z {R[rows, 2].min():+.1f}..{R[rows, 2].max():+.1f}; stored colour middle ({', '.join(str(int(q)) for q in np.median(C[rows], 0))}), least ({', '.join(str(int(q)) for q in C[rows].min(0))}), greatest ({', '.join(str(int(q)) for q in C[rows].max(0))})"
            if k == 0 and BASE is not None: bc = BASE[np.clip((UV[rows, 1] * BASE.shape[0]).astype(int), 0, BASE.shape[0] - 1), np.clip((UV[rows, 0] * BASE.shape[1]).astype(int), 0, BASE.shape[1] - 1)]; line += f"; the head's base colour picture at those rows' places: middle ({', '.join(str(int(q)) for q in np.median(bc, 0))}), R over G middle {float(np.median(bc[:, 0] / np.maximum(bc[:, 1], 1))):.2f}"
        print(line)
orange = (rr > 180) & (rr / np.maximum(gg, 1) > 1.9); box = np.zeros(orange.shape, bool)
who("(a) bright orange-red px by rq3's rule (R over 180 and R over G over 1.9), the whole cell", orange)
box[:, :320] = True; who("(a) the same, the picture's left of cell x 320 (the left corner)", orange & box); box[:] = False; box[:, 440:] = True; who("(a) the same, right of cell x 440 (the right corner)", orange & box)
box[:] = False; box[172:229, 180:236] = True; who("(a) the same, the readers' left place alone (cell x 180..235, y 172..228)", orange & box); box[:] = False; box[162:193, 500:526] = True; who("(a) the same, the readers' right place alone (cell x 500..525, y 162..192)", orange & box)
box[:] = False; box[268:279, 336:400] = True; who("(c) the line under the middle lower teeth: bright orange-red px by the same rule in cell x 336..399, y 268..278", orange & box)
lo = (rr / np.maximum(gg, 1) > 1.9) & (rr > 140); who("(c) the same box, a wider rule said here (R over 140 and R over G over 1.9)", lo & box)
box[:] = False; box[240:253, 330:401] = True; who("(b) the checker's place, the tongue's back: every px of cell x 330..400, y 240..252", box)
def grain(y0, y1, x0, x1):
    q = L[y0:y1, x0:x1]; d1 = np.abs(q[:, 1:] - q[:, :-1]).mean(); d2 = np.abs(q[:, 2:] - q[:, :-2]).mean(); v1 = np.abs(q[1:] - q[:-1]).mean(); v2 = np.abs(q[2:] - q[:-2]).mean(); dg = np.abs(q[1:, 1:] - q[:-1, :-1]).mean(); return d1, d2, v1, v2, dg
for nm, bx in (("the checker's place (cell x 330..400, y 240..252)", (240, 253, 330, 401)), ("the tongue's front beside it (cell x 330..400, y 256..266)", (256, 267, 330, 401)), ("the lower lip's skin under it (cell x 330..400, y 282..292)", (282, 293, 330, 401))):
    d1, d2, v1, v2, dg = grain(*bx); print(f"   grain, {nm}: mean luma step to the next px sideways {d1:.2f}, two px sideways {d2:.2f} (ratio {d1 / max(d2, 1e-9):.2f}); to the next px down {v1:.2f}, two px down {v2:.2f} (ratio {v1 / max(v2, 1e-9):.2f}); to the next px diagonally {dg:.2f}. A checker of one px gives a ratio well over 1 and a small diagonal step.")
print("   the checker's place, luma of cell x 352..375, y 242..249 (one line a row): " + " | ".join(" ".join(f"{int(q)}" for q in L[y, 352:376]) for y in range(242, 250)))
tg = np.where(part == 3)[0]
if "TEXCOORD_0" in at:
    uv = g["acc"](at["TEXCOORD_0"]).astype(float); u0, u1, v0, v1 = uv[tg, 0].min(), uv[tg, 0].max(), uv[tg, 1].min(), uv[tg, 1].max(); print(f"   the tongue's {len(tg)} rows' place on the head's pictures (TEXCOORD_0): u {u0:.4f}..{u1:.4f}, v {v0:.4f}..{v1:.4f}; different places {len(np.unique(np.round(uv[tg], 5), axis=0))}")
    buf = open("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb", "rb").read(); n0 = int.from_bytes(buf[12:16], "little"); binb = buf[20 + n0 + 8:]; mat = J["materials"][pr["material"]]
    for nm, ti in (("base colour", mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]), ("normal", mat["normalTexture"]["index"]), ("metal and roughness", mat["pbrMetallicRoughness"]["metallicRoughnessTexture"]["index"])):
        im_ = J["images"][J["textures"][ti]["source"]]; bv = J["bufferViews"][im_["bufferView"]]; img = np.asarray(Image.open(io.BytesIO(binb[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(float); hh, ww = img.shape[:2]
        x0_, x1_ = int(u0 * ww), min(ww - 1, int(u1 * ww) + 1); y0_, y1_ = int(v0 * hh), min(hh - 1, int(v1 * hh) + 1); patch = img[y0_:y1_ + 1, x0_:x1_ + 1]
        print(f"      the {nm} picture {ww} x {hh} ({im_.get('mimeType')}): the tongue's place is px x {x0_}..{x1_}, y {y0_}..{y1_} ({patch.shape[1]} x {patch.shape[0]} px); values there least ({', '.join(str(int(q)) for q in patch.reshape(-1, 3).min(0))}), greatest ({', '.join(str(int(q)) for q in patch.reshape(-1, 3).max(0))}), different values {len(np.unique(patch.reshape(-1, 3), axis=0))}")
# (d) the shadow passes. The code's rule (node_modules/three/src/renderers/webgl/WebGLShadowMap.js, three 0.185: for a shadow map that is not VSM, a material with shadowSide unset and side Front is drawn with its BACK side); src sets no shadowSide; capture/api.ts sets PCFShadowMap; on film the head casts.
tl = T[(part[T] == 5).all(1)]; nl = np.cross(Pw[tl[:, 1]] - Pw[tl[:, 0]], Pw[tl[:, 2]] - Pw[tl[:, 0]]); cl = Pw[tl].mean(1)
lin2 = np.load("/dev/shm/mi/gap/lin2.laugh.rows.npy") if len(sys.argv) > 1 else None
ne = np.cross(Pw[tr[:, 1]] - Pw[tr[:, 0]], Pw[tr[:, 2]] - Pw[tr[:, 0]]); fr_eye = np.sign(((eye - Pw[tr].mean(1)) * ne).sum(1)); front_3d = np.sign(np.median(fr_eye[sg == skin_sign]))   # the sign of normal . toEye for a triangle the eye sees from its front
if lin2 is not None:
    band = np.isin(tl, lin2).all(1); print(f"== (d) the lining's triangles all of whose rows are among the {len(lin2)} rows that stand before the skin at the laugh (lin2.py): {int(band.sum())} of {len(tl)}")
    # the lights' places at rest, STATED from the code: the lamp's light at (0, 1.61, 0) (src/scenes/room/layout.ts: rimY 1.53 + bulbAboveRim 0.08, over the table's middle); Vince's top light at the lamp's rest + (ux * dr, dy, uz * dr) = (-0.76, 2.51, 0) (src/world/lights.ts placeMenSpot, config/look.json men.top dr 0.76, dy 0.9; SEAT_DIRECTIONS vince (-1, 0)). The lamp's swing at the laugh's tick is not read.
    for nm, lp in (("the lamp, at rest (0, 1.61, 0)", (0, 1.61, 0)), ("Vince's top light, at rest (-0.76, 2.51, 0)", (-0.76, 2.51, 0)), ("seat 1's eye", tuple(eye))):
        sdot = np.sign(((np.array(lp) - cl[band]) * nl[band]).sum(1)) * front_3d; print(f"   seen from {nm}: from their back {int((sdot < 0).sum())} (drawn into that light's shadow picture by the rule), from their front {int((sdot > 0).sum())}")
sk0 = np.where(part == 0)[0]; dark = sk0[(C[sk0] < 250).any(1)]; print(f"== the skin's rows whose stored colour is not white: {len(dark)} of {len(sk0)}; rest place mm x {R[dark, 0].min():+.1f}..{R[dark, 0].max():+.1f}, y {R[dark, 1].min():+.1f}..{R[dark, 1].max():+.1f}, z {R[dark, 2].min():+.1f}..{R[dark, 2].max():+.1f}; rows {dark.min()}..{dark.max()}; stored colour middle ({', '.join(str(int(q)) for q in np.median(C[dark], 0))}). Which tool wrote them is not read here.")
np.save("/dev/shm/mi/gap/both.part.npy", px_part); np.save("/dev/shm/mi/gap/both.orange.npy", orange)
