import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A, raster as R, lip_rim_row as RIM
from PIL import Image
pair, tier, work, out = sys.argv[1:5]; w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); g["N"] = R.facings(g, pt)
cam = ",".join(str(v) for v in w["eye"] + w["aim"] + [13.3]); Q = A.lay(g, w["shapes"]); px = A.proj(Q, w["world"], cam)
row, Aim, M, bx = RIM.tier(work, tier); ys, xs = np.nonzero(M); box = (int(xs.min()) - 30, int(ys.min()) - 40, int(xs.max()) + 30, int(ys.max()) + 50); ss = 5; C, TI, Z = R.draw(g, pt, px, box, ss)
tri = g["tri"]; jm = np.linalg.norm(g["T"]["jawOpen"], axis=1) * 1000; tj = jm[tri].mean(1)
im = np.zeros(C.shape + (3,), np.uint8); pal = {-1: (40, 40, 40), 0: (200, 190, 190), 8: (0, 0, 255), 1: (255, 0, 0), 2: (0, 255, 0), 3: (255, 255, 0), 4: (255, 0, 255), 5: (255, 255, 255), 6: (0, 0, 0), 7: (0, 0, 0)}
for k, v in pal.items(): im[C == k] = v
sk = (C == 0); mv = np.where(TI >= 0, tj[np.maximum(TI, 0)], 0)
im[sk & (mv > 12)] = (120, 200, 120)   # skin before the line that goes with the jaw (over 12 mm)
im[sk & (mv > 3) & (mv <= 12)] = (230, 200, 120)
Mb = np.kron(M[box[1]:box[3], box[0]:box[2]], np.ones((ss, ss), bool)); edge = Mb & ~np.roll(Mb, 1, 0) | Mb & ~np.roll(Mb, -1, 0) | Mb & ~np.roll(Mb, 1, 1) | Mb & ~np.roll(Mb, -1, 1); im[edge] = (0, 0, 0)
lit = Image.fromarray(Aim.astype(np.uint8)).crop(box).resize((C.shape[1], C.shape[0]), Image.NEAREST)
S = Image.new('RGB', (C.shape[1], C.shape[0] * 2 + 6)); S.paste(lit, (0, 0)); S.paste(Image.fromarray(im), (0, C.shape[0] + 6)); S.save(out); print(box, S.size)
