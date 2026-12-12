#!/usr/bin/env python3
# c136.py <the same seven arguments as c134.py>
# B6650, after c135: by file. Writes nothing. c135 printed that all 466 rows stand apart by exactly 90.0 deg. My measure gives
# 90 deg for a normal of length 0 against any other. So this tool reads the lengths: how many of the base's and of the trial's
# stored head normals have length 0, whether they are the same rows, and the largest difference between the two files' stored
# normals number by number. It runs c134.py's own lines down to its group prints, drops their prints, adds its own.
import sys
SC = open('/tmp/l99/c134.py').read().split('\n')
a4 = [k for k, s in enumerate(SC) if s.strip() == 'import sys'][0]; b4 = [k for k, s in enumerate(SC) if s.startswith('a3 = ')][0]
exec('\n'.join(SC[a4:b4]))
del lines[:]
RB = np.asarray(hd['N'], dtype=float); RT = acc2(p2['attributes']['NORMAL'])
lb = np.linalg.norm(RB, axis=1); lt = np.linalg.norm(RT, axis=1); zb = lb < 1e-6; zt = lt < 1e-6; df = np.abs(RB - RT).max(1)
d = dg(NS, N0); ch = d > 0.1
out('STORED HEAD NORMALS, the lengths: the base has %d rows of length 0, the trial %d; the same rows: %s; of the 466 rows c134 and c135 named, rows where both are of length 0: %d. Number by number, the base\'s against the trial\'s over all %d rows: the largest difference %.6f; rows that differ by over 0.0001: %d. Rows of length 0 by part: marked skin %d, my piece\'s parts %d; in my fit\'s box %d' % (
    int(zb.sum()), int(zt.sum()), 'YES' if np.array_equal(zb, zt) else 'NO', int((ch & zb & zt).sum()), len(RB), float(df.max()), int((df > 1e-4).sum()),
    int((zb & (part == 0)).sum()), int((zb & (part != 0)).sum()), int((zb & np.all((P0 >= np.array([-0.048, -0.116, -0.005])) & (P0 <= np.array([0.048, -0.066, 0.045])), axis=1)).sum())))
done()
