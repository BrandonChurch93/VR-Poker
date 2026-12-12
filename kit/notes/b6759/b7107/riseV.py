# /dev/shm/b7107/riseV.py: B7133 (1) part (c). Vince's top up of seed 3 on 0743e0b4 (print n.0743e0b4.s3.Vince.txt): the wrist's steps as drawn, and
# as they would be were the hand higher by the row-1 depths (3.7, 15.0, 12.3 mm) on clip steps 1, 2, 3. Road 1: the print's own step parts.
# Road 2: differences of the printed hand_R places.
import re, numpy as np
rise = {28628: 3.7, 28632: 15.0, 28636: 12.3}
W = {}
for l in open('/home/user/wt/kit/notes/b6759/n.0743e0b4.s3.Vince.txt'):
    m = re.match(r'^ZZW (\d+) Vince .*step (\d+) \| hand_R (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) \| step ([\d.]+) parts (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)', l)
    if m and 28620 <= int(m.group(1)) <= 28648: W[int(m.group(1))] = (np.array([float(m.group(i)) for i in (3, 4, 5)]), float(m.group(6)), np.array([float(m.group(i)) for i in (7, 8, 9)]))
for t in (28624, 28628, 28632, 28636, 28640, 28644, 28648):
    p, s, parts = W[t]; r0 = rise.get(t - 4, 0); r1 = rise.get(t, 0)
    a = np.linalg.norm(parts + np.array([0, r1 - r0, 0])); b = np.linalg.norm((p + np.array([0, r1, 0])) - (W[t - 4][0] + np.array([0, r0, 0])))
    print('into %d: as drawn %.1f mm; with the rise (%.1f then %.1f): %.1f mm by the parts, %.1f mm by the places; wrist %.1f from the middle, %+.1f against 740' % (t, s, r0, r1, a, b, np.hypot(p[0], p[2]), p[1] - 740))
