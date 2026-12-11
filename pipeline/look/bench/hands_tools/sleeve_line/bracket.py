# bracket.py: BY FILE (the take's phases), BY SUM (circle_places.txt) and BY PRINT (the cloth read): is the cloth's
# first tick in a thing at or after the wrist's first tick at or past 560 mm?
# BY FILE (src/hands/sources/scripted.ts): the take is eyesFirst (0.1 to 0.2 s), one reach (BY RECORD at place 1:
# from over in 0 of 110 takes), a pause of holdBeforeGrabSeconds (0.05 to 0.2 s: 3 to 12 ticks), then the phase
# that closes and holds; a phase's `holds` is set on its first tick (line 760). So the reach ends 4 ticks or more
# before the hold. BY SUM the wrist is last under 560 mm L ticks before the reach ends, L from Lmin to Lmax for
# the unit: its first tick at or past 560 mm is Lmin + 3 ticks or more before the hold.
# So: a start whose first tick with the cloth in a thing is X ticks before the hold with X <= Lmin + 3 has that
# tick at or after the wrist passed 560 mm (PAST). Otherwise NOT DECIDED: the file gives no firm most.
import re
from collections import defaultdict
L={}
for l in open('/tmp/wp/fo50/circle_places.txt'):
    m=re.match(r"UNIT (\w+) (\d+) (left|right): .*the wrist is last under 560 mm (\d+) to (\d+) ticks before the reach ends",l)
    if m: L[m.group(1,2,3)]=(int(m.group(4)),int(m.group(5)))
tot=[0,0]; byt=defaultdict(lambda:[0,0]); units=defaultdict(lambda:[0,0,99,0])
for b in ("b1","b2","b3"):
    for l in open("/tmp/wp/fo44/placescloth.ad2d9f1e.%s.txt"%b,errors="replace"):
        m=re.match(r"PLACESCLOTH (\w+) place (\d+) (left|right) (\d+): ",l)
        if not m: continue
        u=m.group(1,2,3); h=int(re.search(r"held on tick (\d+)",l).group(1))
        inside=l.split("the cloth inside: ")[1].split("; glass.You: the least way")[0]
        for a in re.finditer(r"(\S+) on (\d+) ticks \((\d+) to (\d+)\)",inside):
            X=h-int(a.group(3)); past=X<=L[u][0]+3; i=0 if past else 1
            tot[i]+=1; byt[a.group(1)][i]+=1; q=units[(u,a.group(1))]; q[i]+=1; q[2]=min(q[2],X); q[3]=max(q[3],X)
print("thing-starts with the cloth in a thing: %d; PAST %d; NOT DECIDED %d"%(tot[0]+tot[1],tot[0],tot[1]))
for t in sorted(byt): print("  %s: PAST %d, NOT DECIDED %d"%(t,byt[t][0],byt[t][1]))
for (u,t),q in units.items(): print("UNIT %s %s %s, %s: X %d to %d ticks before the hold; Lmin + 3 = %d; PAST %d, NOT DECIDED %d"%(u+(t,q[2],q[3],L[u][0]+3,q[0],q[1])))
