# rows.py <log>...: the stick's rows of a run's log, short (film and rough)
import re, sys
F2 = {'laugh': (10/185, 56.4/185, 30.2), 'rest': (10.2/159, 66/159, 32.0), 'scowl': (9/135, 63.2/135, 34.7), 'sideEye': (9.9/162.5, 70/162.5, 31.0)}
for f in sys.argv[1:]:
    s = open(f).read(); print('==', f.split('/')[-1], '|', s.strip().split('\n')[-1])
    for tier in ('film', 'rough'):
        out = []; red = 0
        bad = []
        for m in re.finditer(r"Vince's %s head, (laugh|rest|scowl|sideEye): the seat's eye .*?thickness ([\d.]+) of it .*?outside the lips ([\d.]+) .*?slope ([\d.]+)" % tier, s):
            n, th, o, sl = m.group(1), float(m.group(2)), float(m.group(3)), float(m.group(4)); ok = abs(th - F2[n][0]) <= 0.015 and abs(o - F2[n][1]) <= 0.06 and abs(sl - F2[n][2]) <= 5
            out.append('%s out %.3f (F2 %.3f, %+.3f)%s' % (n, o, F2[n][1], o - F2[n][1], '' if ok else ' RED')); 
            if not ok: bad.append(n)
        r1 = not bad
        m = re.search(r"Vince's %s head, the laugh with jawOpen 0.50: .*?stands (-?[\d.]+) mm clear of the lower jaw's skin at ([\d.]+)" % tier, s); c = float(m.group(1)); r2 = -0.3 <= c <= 0.5
        m3 = re.search(r"Vince's %s head, the faces' own laugh's rise by tenths.*?times the toothpick's middle line passes through a row's surface.*?: (0\.0: .*)" % tier, s).group(1)
        sh = re.findall(r"(\d\.\d): upper (\d+).*?of which (\d+) show, lower (\d+).*?of which (\d+) show", m3); r3 = all(int(a[2]) == 0 and int(a[4]) == 0 for a in sh)
        m4 = re.search(r"Vince's %s head, the toothpick \([\d.]+ mm long, its inner end's radius.*?places of its inner end open to the seat's eye: (.*)" % tier, s).group(1)
        op = re.findall(r"(\d\.\d): (\d+) of 13", m4); r4 = all(int(b) == 0 for a, b in op)
        cl = re.findall(r"Vince's %s head, (rest|scowl|sideEye|smile): the toothpick .*?within ([\d.]+) mm of the upper lip's showing skin \(at ([\d.]+) mm along\) and ([\d.]+) mm of the lower lip's \(at ([\d.]+) mm\); radius ([\d.]+) mm; past the lips it stays (-?[\d.]+) mm clear" % tier, s)
        r5 = all(float(a[1]) <= float(a[5]) and float(a[3]) <= float(a[5]) and float(a[6]) >= 0 for a in cl)
        print(' %s: reds %d | (i) %s: %s | (ii) %s %.2f | (iii) %s shown %s | (iv) %s open %s | (v) %s %s' % (tier, 5 - sum([r1, r2, r3, r4, r5]), 'ok' if r1 else 'RED', '; '.join(out), 'ok' if r2 else 'RED', c, 'ok' if r3 else 'RED',
              ' '.join('%s:%s+%s' % (a[0], a[2], a[4]) for a in sh if int(a[2]) or int(a[4])) or 'none', 'ok' if r4 else 'RED', ' '.join('%s:%s' % x for x in op if int(x[1])) or 'none', 'ok' if r5 else 'RED',
              '; '.join('%s up %s lo %s past %s' % (a[0], a[1], a[3], a[6]) for a in cl)))
