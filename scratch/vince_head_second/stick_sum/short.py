import sys, re, subprocess
o = subprocess.run(['python3', 'rows.py'] + sys.argv[1:], capture_output=True, text=True).stdout
for l in o.split('\n'):
    if l.startswith('=='): print(l.split('|')[0].strip()); continue
    if not l.strip(): continue
    t = l.split(':')[0].strip(); p = l.split(' | ')
    i = 'ok' if '(i) ok' in p[1] else 'RED ' + ' '.join(re.findall(r'(\w+) out [\d.]+ \(F2 [\d.]+, ([+-][\d.]+)\) RED', p[1]) and ['%s%s' % x for x in re.findall(r'(\w+) out [\d.]+ \(F2 [\d.]+, ([+-][\d.]+)\) RED', p[1])])
    past = re.findall(r'past (-?[\d.]+)', p[5]); ups = re.findall(r'up ([\d.]+) lo ([\d.]+)', p[5])
    print('  %-5s %s | i %s | ii %s | iii %s | iv %s | v %s past %s maxup %s maxlo %s' % (t, p[0].split(':')[1].strip(), i, p[2][5:], p[3][6:], p[4][5:], 'ok' if '(v) ok' in p[5] else 'RED', ' '.join(past), max(float(a) for a, b in ups), max(float(b) for a, b in ups)))
