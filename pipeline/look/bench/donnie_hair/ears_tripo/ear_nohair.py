"""A copy of a head file with its hair near the ears not drawn, for the still that tells a hole from a dark hair triangle (B1299 (3)).

    python3 -B ear_nohair.py <head>.glb --his <folder of his arrays> --hairKept <name>.hair.kept.npz --frames frames.json --key sal.film --out <copy>.glb [--box z0,y0,z1,y1 mm --xLeast 35]

A triangle of the head mesh whose middle lies in the box (both sides, |x| over --xLeast) and whose nearest place on Brandon's surface is his hair (the hair as
it was brought, his hair, his brow) is made a triangle of no area (its three corners one point), in place: same points, same bytes. Drawn against a bright
backdrop, a dark mark that was a hair triangle shows what lies behind it: skin, or the backdrop. The copy is for a still only and goes nowhere else.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tripo'))
import ear_glbio as g, ear_surf, tripo_kinds as TK
a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); J, B = g.load(sys.argv[1]); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); Q = M['P'] * 1000.0; HT = M['T']
z0, y0, z1, y1 = [float(v) for v in arg.get('--box', '-185,-100,-55,40').split(',')]; XL = float(arg.get('--xLeast', 35))
P0 = np.load(arg['--his'] + '/P.npy').astype(np.float64); I0 = np.load(arg['--his'] + '/I.npy').astype(np.int64); kind0 = np.load(arg['--his'] + '/kinds.npy'); kept0 = np.unpackbits(np.load(arg['--hairKept'])['kept'])[:len(I0)].astype(bool)
H = ear_surf.to_head_mm(P0, ear_surf.frame(arg['--key'], arg['--frames'])); mid0 = H[I0].mean(1)
reg = (np.abs(mid0[:, 0]) > XL - 25) & (mid0[:, 1] > y0 - 25) & (mid0[:, 1] < y1 + 25) & (mid0[:, 2] > z0 - 25) & (mid0[:, 2] < z1 + 25); u, inv = np.unique(I0[reg], return_inverse=True); S = ear_surf.Surf(H[u], inv.reshape(-1, 3))
hair = kept0[reg] | (kind0[reg] == TK.K['hair']) | (kind0[reg] == TK.K['brow'])
cm = Q[HT].mean(1); inb = (np.abs(cm[:, 0]) > XL) & (cm[:, 1] > y0) & (cm[:, 1] < y1) & (cm[:, 2] > z0) & (cm[:, 2] < z1); ti = np.nonzero(inb)[0]; d, cp, tr = S.closest(cm[ti]); hide = ti[hair[tr]]
T2 = HT.copy(); T2[hide, 1] = T2[hide, 0]; T2[hide, 2] = T2[hide, 0]; g.put(J, B, pr['indices'], T2.reshape(-1, 1)); g.save(arg['--out'], J, B)
print(json.dumps(dict(tool='ear_nohair.py', file=os.path.basename(sys.argv[1]), headTriangles=int(len(HT)), inTheBox=int(len(ti)), madeOfNoAreaBecauseHisHairIsNearestThere=int(len(hide)), out=arg['--out'])))
