import re,collections
F='/tmp/wp/fo53/pointscloth.ad2d9f1e.txt'
for hand in ('right','left'):
    at=set(); hold=[]; off=[]; tried=set(); inside=collections.Counter()
    for l in open(F,errors='replace'):
        m=re.match(r"PLACESCLOTH dice place 24 %s (\d+): the thing (\S+) at \[([-\d.]+), ([-\d.]+)\], ([\d.]+) mm from the place's landing \((LAID|[^;]*); (\d+) places tried on the tick of the buy\); held on tick (\d+); the cloth inside: ([^;]*);"%hand,l)
        if m: at.add((m[3],m[4])); off.append(float(m[5])); tried.add(m[7]); hold.append(int(m[8])); inside[m[9][:40]]+=1
        elif re.match(r"PLACESCLOTH dice place 24 %s \d+:"%hand,l): print("UNPARSED",l[:200])
    print("point 4, %s hand: start lines %d; the die taken at %s; %.2f to %.2f mm from the landing; places tried %s; hold tick %d to %d; the cloth inside: %s"%(hand,len(hold),sorted(at),min(off),max(off),sorted(tried),min(hold),max(hold),dict(inside)))
