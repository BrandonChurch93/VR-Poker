# /dev/shm/b7107/vince1987.py: 45.34. By file: hand_R on the first tick of clip steps 1, 2, 3 of Vince's top ups, seed 1987 (two) and seed 3,
# on scratch 37c5b713, against seed 3 on 0743e0b4. Road 1: the printed step. Road 2: differences of printed places a step of 4 ticks apart.
import re, numpy as np
D = '/home/user/wt/kit/notes/b6759/'
def rd(f):
    W = {}
    for l in open(D + f, errors='replace'):
        m = re.match(r'^ZZW (\d+) Vince .*?drawn (\S+) step (\d+) \| hand_R (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) \| step ([\d.]+)', l)
        if m: W[int(m.group(1))] = (m.group(2), int(m.group(3)), np.array([float(m.group(i)) for i in (4, 5, 6)]), float(m.group(7)))
    return W
S = {'s3 0743e0b4': (rd('n.0743e0b4.s3.Vince.txt'), 28624), 's3 37c5b713': (rd('d.37c5b713.s3.Vince.out.txt'), 28624),
     's1987 ante 37c5b713': (rd('d.37c5b713.s1987.Vince.ante.out.txt'), 68312), 's1987 call 37c5b713': (rd('d.37c5b713.s1987.Vince.call.out.txt'), 93680)}
ref = S['s3 37c5b713']
for k, (W, t0) in S.items():
    print(k, '(lines with a place: %d)' % len(W))
    for n in (1, 2, 3):
        t = t0 + 4 * n; c, st, p, s = W[t]; pr = ref[0][ref[1] + 4 * n][2]; r2 = np.linalg.norm(p - W[t - 4][2]) if t - 4 in W else float('nan')
        print('   tick %d %s step %d: hand_R (%.1f, %.1f, %.1f); %.1f mm from seed 3 on 37c5b713; step into it %.1f mm printed, %.1f by places; r %.1f, %+.1f against 740'
              % (t, c.split('.')[-2] if c.count('.') > 1 else c, st, *p, np.linalg.norm(p - pr), s, r2, np.hypot(p[0], p[2]), p[1] - 740))
    m = max(W[t][3] for t in range(t0 + 4, t0 + 28, 4) if t in W); print('   the most printed step on the top up after its first: %.1f mm' % m)
