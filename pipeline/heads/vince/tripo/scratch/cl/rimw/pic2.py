import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A, raster as R, lip_rim_row as RIM
from PIL import Image
pair, tier, work, out = sys.argv[1:5]; w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); g["N"] = R.facings(g, pt)
cam = ",".join(str(v) for v in w["eye"] + w["aim"] + [13.3]); Q = A.lay(g, w["shapes"]); px = A.proj(Q, w["world"], cam)
row, Aim, M, bx = RIM.tier(work, tier); box = (505, 490, 625, 565); ss = 8; C, TI, Z = R.draw(g, pt, px, box, ss); C = np.roll(C, 2, 1); TI = np.roll(TI, 2, 1)
tri = g["tri"]; jd = g["T"]["jawOpen"][:, 1] * 1000; tj = jd[tri].mean(1); a, b, c = Q[tri[:, 0]], Q[tri[:, 1]], Q[tri[:, 2]]; n = np.cross(b - a, c - a); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
T = np.maximum(TI, 0); skin = (C == 0) | (C == 8)
def ramp(v, lo, hi): u = np.clip((v - lo) / (hi - lo), 0, 1); return np.stack([255 * u, 60 + 0 * u, 255 * (1 - u)], -1).astype(np.uint8)
i1 = np.full(C.shape + (3,), 30, np.uint8); i1[skin] = ramp(-tj[T], 0, 16)[skin]; i1[C == 8] = i1[C == 8] // 2 + 100
i2 = np.full(C.shape + (3,), 30, np.uint8); i2[skin] = ramp(n[T][..., 1], -1, 1)[skin]
for im in (i1, i2):
    im[C == 1] = (255, 255, 255); im[C == 5] = (0, 0, 0); im[C == 4] = (0, 120, 0)
    e = (TI != np.roll(TI, 1, 0)) | (TI != np.roll(TI, 1, 1)); im[e & skin] = (20, 20, 20)
Mb = np.kron(M[box[1]:box[3], box[0]:box[2]], np.ones((ss, ss), bool)); ed = Mb & ~(np.roll(Mb, 1, 0) & np.roll(Mb, -1, 0) & np.roll(Mb, 1, 1) & np.roll(Mb, -1, 1))
lit = np.asarray(Image.fromarray(Aim.astype(np.uint8)).crop(box).resize((C.shape[1], C.shape[0]), Image.NEAREST)).copy()
for im in (i1, i2, lit): im[ed] = (0, 255, 0)
S = Image.new('RGB', (C.shape[1], C.shape[0] * 3 + 12)); S.paste(Image.fromarray(lit), (0, 0)); S.paste(Image.fromarray(i1), (0, C.shape[0] + 6)); S.paste(Image.fromarray(i2), (0, 2 * C.shape[0] + 12)); S.save(out); print(S.size)
lp = pt["line"]; print('the line: x mm %.1f to %.1f' % (g["P"][lp][:, 0].min() * 1000, g["P"][lp][:, 0].max() * 1000))
