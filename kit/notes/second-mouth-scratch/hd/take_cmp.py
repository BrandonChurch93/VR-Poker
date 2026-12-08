# SCRATCH (B2783 (2a)): two kinds' row.json side by side over the laugh's body (steps a..b)
import sys, json, numpy as np
t, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); R = {}
KINDS = sys.argv[4].split(',') if len(sys.argv) > 4 else ['uw1', 'tx5']
for n in KINDS:
    d = {o['step']: o for o in json.load(open(f'/tmp/take/{n}.{t}/row.json'))}; R[n] = d
    s = [d[i] for i in range(a, b + 1)]; w = np.array([o['row'] for o in s]); dn = np.abs(np.diff(w)); i = int(dn.argmax())
    print(f"{n} {t} steps {a}-{b}: row {w.min()} to {w.max()} px (across {w.max()-w.min()}), largest change between neighbours {dn.max()} px (step {a+i} {w[i]} to step {a+i+1} {w[i+1]}), neighbours changing by 3 px or more: {int((dn>=3).sum())} of {len(dn)}; "
          f"opening {min(o['open'] for o in s)} to {max(o['open'] for o in s)}; outermost tooth from the corner, picture's left {min(o['left'] for o in s)} to {max(o['left'] for o in s)} px, right {min(o['right'] for o in s)} to {max(o['right'] for o in s)} px; row's left end x {min(o['x0'] for o in s)} to {max(o['x0'] for o in s)}, right end x {min(o['x1'] for o in s)} to {max(o['x1'] for o in s)}")
u = np.array([R[KINDS[0]][i]['row'] for i in range(a, b + 1)]); x = np.array([R[KINDS[1]][i]['row'] for i in range(a, b + 1)]); q = u / x
print(f"{t}: {KINDS[0]}'s row over {KINDS[1]}'s, step by step: {q.min():.3f} to {q.max():.3f} (at steps {a+int(q.argmin())}, {a+int(q.argmax())}); {KINDS[0]} less {KINDS[1]} in px {int((u-x).min())} to {int((u-x).max())}")
sm = json.load(open(__import__('glob').glob(f'/tmp/take/{KINDS[0]}.{t}/steps.*.json')[0]))['steps']; ss = {o['step']: o['shapes'] for o in sm}
v = np.array([ss[i].get('mouthSmileLeft', 0) for i in range(a, b + 1)]); j = np.array([ss[i].get('jawOpen', 0) for i in range(a, b + 1)])
print(f"{t}: the page's mouthSmileLeft {v.min():.3f} to {v.max():.3f}, jawOpen {j.min():.3f} to {j.max():.3f}; correlation of {KINDS[0]}'s row with the smile {np.corrcoef(u, v)[0,1]:.2f}, {KINDS[1]}'s {np.corrcoef(x, v)[0,1]:.2f}, of the ratio {np.corrcoef(q, v)[0,1]:.2f}")
