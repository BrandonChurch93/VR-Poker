"""scratch: the laugh's still drawn from the file (class by part), the two outlines' shift between two pairs; jawOpen laid as named."""
import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A, raster as R
from scipy.ndimage import distance_transform_edt, binary_erosion
CUT = (400, 330, 880, 690)
def grid(pair, tier, jaw, ss=1):
    w = json.load(open('/dev/shm/vh/w.laugh.json')); sh = dict(w['shapes']); sh['jawOpen'] = jaw
    g = LT.load('%s/vince-head.%s.glb' % (pair, tier)); pt = A.parts(g); cam = '0,1.25,0.898,-0.827,1.26,0,13.3'
    px = A.proj(A.lay(g, sh), w['world'], cam); C, TI, Z = R.draw(g, pt, px, CUT, ss); return C
def masks(C):
    op = (C >= 1) & (C <= 5); return op, op | (C == 8)
def shift(a, b):
    rim = np.zeros(a.shape, bool); rim[0, :] = rim[-1, :] = rim[:, 0] = rim[:, -1] = True
    ea = a & ~binary_erosion(a) & ~rim; eb = b & ~binary_erosion(b) & ~rim; da = distance_transform_edt(~eb); db = distance_transform_edt(~ea)
    return round(float(max(da[ea].max(), db[eb].max())), 2), [(int(x) + CUT[0], int(y) + CUT[1], round(float(d[y, x]), 2)) for e, d in ((ea, da), (eb, db)) for y, x in zip(*np.nonzero(e & (d > 2.0)))]
if __name__ == '__main__':
    before, trial, jaw = sys.argv[1], sys.argv[2], float(sys.argv[3]); tiers = sys.argv[4:] or ['film', 'rough']
    for t in tiers:
        C0 = grid(before, t, jaw); C1 = grid(trial, t, jaw); a0, b0 = masks(C0); a1, b1 = masks(C1); s1, o1 = shift(a0, a1); s2, o2 = shift(b0, b1)
        print(t, 'first', s1, len(o1), o1[:6], '| second', s2, len(o2), o2[:6], '| lining px', int((C0 == 5).sum()), int((C1 == 5).sum()), 'gums', int((C0 == 4).sum()), int((C1 == 4).sum()))
