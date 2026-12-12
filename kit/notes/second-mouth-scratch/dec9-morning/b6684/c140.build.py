#!/usr/bin/env python3
# c140.build.py <print limit> <x0> <x1> <y0> <y1>  -- B6684 (4): one film draw of the trial with the page's own still printed.
# It runs c129.build.py as it stands with the name of a lamp that no light has ("no-lamp-b6684"): c129's probe then prints
# the lamps' names, the px block of the test's own first still (x 774..905, y 518..558) and "p3 no still"; it sets nothing
# and takes NO still more. No lamp is touched. Then this tool adds ONE line to that copy: a second px block of the SAME first
# still, the screen box given (x0..x1, y0..y1), named "p3 block loop". The still is read by no row.
# Writes /tmp/l99/c129lay/mp.ts (by c129.build.py) and /tmp/l99/c140lay/mp.ts only. No src file, no head file, no test of the
# branch, no fit key, no paint, no lamp.
import os, sys, subprocess
lim = int(sys.argv[1]); x0, x1, y0, y1 = [int(v) for v in sys.argv[2:6]]
assert 0 <= x0 <= x1 <= 1599 and 0 <= y0 <= y1 <= 899 and (x1 - x0 + 1) * (y1 - y0 + 1) <= 6000
r = subprocess.run([sys.executable, '-B', '/tmp/l99/c129.build.py', str(lim), 'no-lamp-b6684'], capture_output=True, text=True)
print('c129.build.py: exit %d; %s' % (r.returncode, (r.stdout.strip().split('\n') or [''])[0][:200]))
assert r.returncode == 0
src = open('/tmp/l99/c129lay/mp.ts').read()
a = '            all126.push(`p3 block first: ${blk(lamps)}`);\n'
assert src.count(a) == 1
n = ('            { const s2: string[] = []; for (let y = %d; y <= %d; y++) for (let x = %d; x <= %d; x++) { const o = 4 * (y * 1600 + x); s2.push(hx(lamps[o]) + hx(lamps[o + 1]) + hx(lamps[o + 2])); } '
     'all126.push(`p3 block loop %d %d %d %d: ${s2.join("")}`); } // SCRATCH c140\n') % (y0, y1, x0, x1, x0, x1, y0, y1)
out = src.replace(a, a + n)
os.makedirs('/tmp/l99/c140lay', exist_ok=True); open('/tmp/l99/c140lay/mp.ts', 'w').write(out)
print('written /tmp/l99/c140lay/mp.ts: %d letters against c129\'s copy\'s %d; 1 line added; the box x %d..%d, y %d..%d, %d px; "setRGB" stands in it %d time(s), reached only for a light named no-lamp-b6684' % (len(out), len(src), x0, x1, y0, y1, (x1 - x0 + 1) * (y1 - y0 + 1), out.count('setRGB')))
print('(0 lines left out of 2)')
