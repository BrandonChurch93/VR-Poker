import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A, raster as R
pair, tier = sys.argv[1:3]; w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); g["N"] = R.facings(g, pt)
cam = ",".join(str(v) for v in w["eye"] + w["aim"] + [13.3]); box = (540, 380, 760, 540)
def run(shapes, tag):
    px = A.proj(A.lay(g, shapes), w["world"], cam); C, TI, Z = R.draw(g, pt, px, box)
    print(tag, R.band2(C, TI, Z, g, pt, px, box, 3, -0.4)); return px, C
px, C = run(w["shapes"], 'as laid')
for nm in ('jawOpen', 'vince_toothpickBite', 'mouthPressLeft', 'mouthPressRight', 'noseSneerLeft', 'noseSneerRight'):
    s = dict(w["shapes"]); 
    if nm in s: s[nm] = 0; run(s, 'without ' + nm)
s = {k: v for k, v in w["shapes"].items() if k == 'jawOpen'}; run(s, 'jawOpen alone')
# the upper curtain's points
P = g["P"]; T = g["T"]; sb = pt["sb"] & ~pt["line"]; up = pt["upLine"]
print('points: skin behind the lips', int(pt["sb"].sum()), 'line', int(pt["line"].sum()), 'upper line', int(up.sum()))
# which sb points show (drawn in class 8 px over the teeth)? list sb points whose px is in box, y within 15 px under the upper line at their x
U = px[up]; o = np.argsort(U[:, 0]); 
ly = np.interp(px[:, 0], U[o, 0], U[o, 1])
cand = np.nonzero(sb & (px[:, 0] > 585) & (px[:, 0] < 690) & (px[:, 1] > ly - 6) & (px[:, 1] < ly + 30))[0]
print('upper line y at x 600..680', np.interp([600, 620, 640, 660, 680], U[o, 0], U[o, 1]).round(1), 'upper teeth px y', px[g["part"] == 1][:, 1].min().round(1), px[g["part"] == 1][:, 1].max().round(1))
print('cand', len(cand))
for i in cand[np.argsort(px[cand, 0])][:60]:
    print(i, 'px', px[i, :2].round(1), 'under the line by', round(px[i, 1] - ly[i], 1), 'rest', P[i].round(4), 'jawOpen move', T['jawOpen'][i].round(4), 'bite', T['vince_toothpickBite'][i].round(4) if 'vince_toothpickBite' in T else None)
print('upper line points: jawOpen move y min/max', T['jawOpen'][up][:, 1].min().round(4), T['jawOpen'][up][:, 1].max().round(4))
