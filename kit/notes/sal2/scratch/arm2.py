# B3618 (2) SCRATCH: by age of the take-off (ages 50 to 70), rough and film: the blend's share on the tick (takeoff.ts),
# the fingertips' step in the hand's frame with the fingers' line as it stands (serve.ts 1732, cell "arm") and cloned
# (cell "both"), and how far each tick's finger turns stand from the turns the blend runs from and to.
import json, math, sys
import numpy as np
def ss(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def gw(age):
    if age < 40: return 0.0
    if age < 48: return ss((age - 40) / 8) * 0.5
    if age < 60: return 0.5 + 0.5 * ss((age - 48) / 12)
    return 1.0
def ang(qa, qb):
    d = abs(float(np.dot(qa, qb))); return math.degrees(2 * math.acos(min(1.0, d)))
A0, A1 = int(sys.argv[1]) if len(sys.argv) > 1 else 50, int(sys.argv[2]) if len(sys.argv) > 2 else 70
for tier in ('rough', 'film'):
    cells = {c: json.load(open(f'arm2.{c}.{tier}.json')) for c in ('arm', 'both')}
    rows = {c: {r['age']: r for r in cells[c]['rows']} for c in cells}
    names = cells['arm']['names']
    tip = lambda r: np.array(r['bonesLocal']).reshape(5, 3, 3)[:, 2, :]   # <finger>_3 in the hand's frame
    quat = lambda r: np.array(r['bonesQ']).reshape(5, 3, 4)
    print(f'\n{tier}: age | share | carrying | largest fingertip step in the hand\'s frame, mm (finger): as it stands | cloned || largest turn of a finger bone in the tick, deg: as it stands | cloned || the two cells\' fingertips apart, mm')
    for age in range(A0, A1 + 1):
        out = []
        for c in ('arm', 'both'):
            st = np.linalg.norm(tip(rows[c][age]) - tip(rows[c][age - 1]), axis=1) * 1000
            k = int(st.argmax()); qa, qb = quat(rows[c][age]), quat(rows[c][age - 1])
            turn = max(ang(qa[f, j], qb[f, j]) for f in range(5) for j in range(3))
            out.append((st[k], names[k], turn))
        apart = np.linalg.norm(tip(rows['arm'][age]) - tip(rows['both'][age]), axis=1).max() * 1000
        print(f'  {age:3d} | {gw(age):.3f} | {"yes" if age >= 60 else "no "} | {out[0][0]:6.1f} ({out[0][1]:6s}) | {out[1][0]:6.1f} ({out[1][1]:6s}) || {out[0][2]:5.1f} | {out[1][2]:5.1f} || {apart:5.1f}')
    # what the blend runs from and to: the turns at age 39 (share 0: the clip's), at age 59 (share 0.996 by the print) and at age 60 (the solved hold)
    for c in ('arm', 'both'):
        q39, q59, q60, q61 = (quat(rows[c][a]) for a in (39, 59, 60, 61))
        d = lambda a, b: max(ang(a[f, j], b[f, j]) for f in range(5) for j in range(3))
        t = lambda a, b: (np.linalg.norm(tip(rows[c][a]) - tip(rows[c][b]), axis=1) * 1000).max()
        print(f'  {c}: largest turn of a finger bone between ages 39 and 59: {d(q39, q59):.1f} deg; 59 and 60: {d(q59, q60):.1f} deg; 60 and 61: {d(q60, q61):.1f} deg. Fingertips, largest: 39 to 59 {t(39, 59):.1f} mm; 59 to 60 {t(59, 60):.1f} mm; 47 to 48 {t(47, 48):.1f} mm')
    # per finger at age 60
    for c in ('arm', 'both'):
        st = np.linalg.norm(tip(rows[c][60]) - tip(rows[c][59]), axis=1) * 1000
        print(f'  {c} age 60 by finger: ' + ', '.join(f'{n} {s:.1f}' for n, s in zip(names, st)))
