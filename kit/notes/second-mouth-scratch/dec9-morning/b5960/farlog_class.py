#!/usr/bin/env python3
"""SCRATCH farlog_class.py <glbio dir> <tool dir> <model piece npz> <fitted glb> <far-dots log> <tier>: joins farlog.py's reading of a kept
log (the near class's px by the triangle the log names) to the file: for each named triangle, is it the band my fit sews (one or two
loop copies; the copies are the last L part-5 rows) or the hollow's own, its copies' places round the mouth (fit_mouth.loop_turns
as it lies), its ring point's ring and turn by the model's arrays, and its height over its longest edge at rest. Nothing is written."""
import re, sys, numpy as np
sys.path.insert(0, sys.argv[1]); sys.path.insert(0, sys.argv[2]); import glbio, fit_mouth
z = np.load(sys.argv[3], allow_pickle=True); pp = z['part']; ring = z['ring']; pt = z['turn']; i5 = np.nonzero(pp == 5)[0]
D = glbio.read_draw(*glbio.load(sys.argv[4]), 'head'); P = D['attrs']['POSITION'].astype(float); part = D['attrs']['_PART'].reshape(-1).astype(int); T = D['idx'].reshape(-1, 3)
if np.abs(P).max() < 2.0: P = P * 1000.0
p5 = np.nonzero(part == 5)[0]; L = len(p5) - len(i5); cp = p5[-L:]; own = p5[:len(i5)]; turn, _ = fit_mouth.loop_turns(P[cp]); pos = {int(r): k for k, r in enumerate(cp)}; mod = {int(r): int(j) for r, j in zip(own, i5)}
s = re.sub(r'\x1b\[[0-9;]*m', '', open(sys.argv[5]).read()); tier = sys.argv[6]; tot = {}
for ln in s.split('\n'):
    if ln.startswith('[beforeskin] ' + tier):
        tick = re.search(r'tick (\d+)', ln).group(1)
        for x, y, t, mm in re.findall(r'(\d+),(\d+) \(triangle (\d+), parts [\d ]+, the skin ([\d.]+) mm behind', ln): tot.setdefault(int(t), {}).setdefault(tick, 0); tot[int(t)][tick] += 1
band = {}; 
for t in sorted(tot):
    q = T[t]; ks = [pos[int(r)] for r in q if int(r) in pos]; ot = [int(r) for r in q if int(r) not in pos]
    A, B, C = P[q]; lo = max(np.linalg.norm(B - A), np.linalg.norm(C - B), np.linalg.norm(A - C)); h = np.linalg.norm(np.cross(B - A, C - A)) / max(lo, 1e-12)
    kind = 'band' if 1 <= len(ks) <= 2 else ('own' if not ks else 'copies alone')
    for k, v in tot[t].items(): band.setdefault((kind, k), 0); band[(kind, k)] += v
    print('triangle %d: %s; px %s; copies %s at turns %s; ring points %s; longest edge %.2f mm, height %.3f mm at rest; x %s' % (t, kind, ' '.join('tick %s: %d' % kv for kv in sorted(tot[t].items(), key=lambda a: int(a[0]))), ks, [round(float(turn[k]), 3) for k in ks], ['row %d ring %d turn %.3f' % (r, ring[mod[r]], pt[mod[r]]) if r in mod else 'row %d part %d' % (r, part[r]) for r in ot], lo, h, np.round(P[q][:, 0], 1).tolist()))
print('in all: ' + '; '.join('%s, tick %s: %d px' % (k[0], k[1], v) for k, v in sorted(band.items(), key=lambda a: (int(a[0][1]), a[0][0]))))
