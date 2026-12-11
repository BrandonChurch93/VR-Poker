# sw2_pairs.py: from t_sw2_lay.txt, each of the bar's pairs: on how many of the 16 changed lays the slide lies inside the bar (0.002 W or under in size).
import re
for l in open('/tmp/wp/lay/t_sw2_lay.txt'):
    m = re.match(r'\s+(\w+) (\w+) (\w+), \w+ against the middle, by the ([\w ]+): as found ([-+0-9.]+) W \(likeness [0-9.]+\) \| (.*)', l)
    if not m: continue
    v = [float(x) for x in re.findall(r'([-+][0-9.]+)\[', m.group(6))]
    print('%s %s %s, %s: as found %+.3f; the 16 lays %+.3f to %+.3f; inside the bar on %d of 16; as the as-found on %d; off it by 0.001 on %d, by 0.002 or more on %d' % (m.group(1), m.group(2), m.group(3), m.group(4), float(m.group(5)), min(v), max(v), sum(abs(x) < 0.0025 for x in v), sum(abs(x - float(m.group(5))) < 0.0005 for x in v), sum(0.0005 < abs(x - float(m.group(5))) < 0.0015 for x in v), sum(abs(x - float(m.group(5))) > 0.0015 for x in v)))
