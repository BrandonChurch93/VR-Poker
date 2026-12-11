import re
op=[]; near=[]; lu=[]; back=0; nopl=0; tk=[0,0,0]
for l in open('/tmp/wp/fo50/circle_places.txt'):
    m=re.match(r"UNIT (\w+) (\d+) (left|right): the way ([0-9.]+) mm, a reach of (\d+) to (\d+) ticks, (\d+) ways; ticks with the wrist under 500 mm (\d+), 500 to 560 mm (\d+), at or past 560 mm (\d+); the wrist is last under 560 mm (\d+) to (\d+) ticks before the reach ends; ticks under 560 mm after a tick past it (\d+); ticks with no allowed place on the circle (\d+); (.*)",l)
    if not m: continue
    u="%s %s %s"%m.group(1,2,3); lu+=[int(m.group(11)),int(m.group(12))]; back+=int(m.group(13)); nopl+=int(m.group(14))
    for i in range(3): tk[i]+=int(m.group(8+i))
    for w in re.finditer(r"(\S+(?: [-0-9.]+\])?) (OPEN|IN AT SOME) \(the least ([-+0-9.]+) mm; under 500 mm ([-+0-9.]+), 500 to 560 mm ([-+0-9.]+); in at some place on (\d+) ticks, at every place on (\d+)\)",m.group(15)): op.append((u,)+w.groups())
    n=re.search(r"the nearest of them (.+) by ([-+0-9.]+) mm",m.group(15)); near.append((float(n.group(2)),u,n.group(1)))
print("units",len(near),"; ticks under 500 mm",tk[0],", 500 to 560 mm",tk[1],", at or past",tk[2],"; ticks back under 560 after past it",back,"; ticks with no allowed place",nopl,"; last under 560 mm",min(lu),"to",max(lu),"ticks before the reach ends")
print("OPEN or IN words",len(op))
for x in op: print("  ",x)
print("the nearest OUT things, least 6:",sorted(near)[:6])
