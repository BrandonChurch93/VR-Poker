# Row (h), the other 33 steps: FLOORS ON PAPER from the rule-off prints of 6:12 to 6:13 AM (no run).
# For the elbow's joint and the shoulder, over the way in (ages 0 to 28), the carry (28 to 56) and the way home (56 to 84), 7 whole steps each:
# the steps as drawn; the WAY'S LENGTH (the sum of the steps); the STRAIGHT distance end to end; and each divided by 7:
# straight/7 is the least the largest step can be by ANY way between today's two ends in 7 steps; length/7 the least by any timing along today's way.
import re,math
def v(s): return tuple(float(x) for x in s.split(','))
d=lambda a,b: math.sqrt(sum((x-y)**2 for x,y in zip(a,b)))
out=[]; tot={}
for name,g in (("THE ELBOW'S JOINT",3),("THE SHOULDER",2),("THE WRIST",4)):
    out.append(f"\n{name}\n| night | span | steps as drawn, mm | over 60 | the way's length; /7 | straight end to end; /7 |\n|---|---|---|---|---|---|")
    for s in (3,7,11,12):
        P={}
        for l in open(f'/dev/shm/b6194/r/r.rule0.rough.seed{s}.txt'):
            m=re.search(r'age (\d+) "[^"]*" S (\S+) E (\S+) W (\S+) ',l); P[int(m.group(1))]=v(m.group(g))
        for nm,a,b in (("in, 0 to 28",0,28),("carry, 28 to 56",28,56),("home, 56 to 84",56,84)):
            st=[d(P[x],P[x-4]) for x in range(a+4,b+1,4)]; L=sum(st); D=d(P[a],P[b]); n=sum(1 for x in st if x>60)
            if g==3: tot[(s,nm)]=n
            out.append(f"| {s} | {nm} | {', '.join(f'{x:.1f}' for x in st)} | {n} | {L:.1f}; {L/7:.1f}{' OVER' if L/7>60 else ''} | {D:.1f}; {D/7:.1f}{' OVER' if D/7>60 else ''} |")
out.append("\nThe elbow's steps over 60 by span (in; carry; home): "+'; '.join(f"night {s}: {tot[(s,'in, 0 to 28')]}, {tot[(s,'carry, 28 to 56')]}, {tot[(s,'home, 56 to 84')]}" for s in (3,7,11,12))+f". Sum {sum(tot.values())}.")
open('/tmp/k/b6194/floor.md','w').write('\n'.join(out)+'\n'); print('\n'.join(out))

# PAPER 5, the CARRY alone (ages 28 to 56, where the plan's weight is 1 and the pose follows the hold's share of its way):
# the hold's pace made EVEN (share = (age-28)/28 in place of keys.ts `smooth` of it), today's places re-read at the even shares by a
# straight line between the two drawn whole steps beside each share. RECKONED; no pose the build makes.
sm=lambda u: u*u*(3-2*u)
o2=["\nPAPER 5: the carry at an even pace (RECKONED by lines between today's drawn steps)","| night | the wrist's steps, ages 28 to 56 | the elbow's steps | the elbow's over 60 (today) | the shoulder's steps |","|---|---|---|---|---|"]
for s in (3,7,11,12):
    P={}
    for l in open(f'/dev/shm/b6194/r/r.rule0.rough.seed{s}.txt'):
        m=re.search(r'age (\d+) "[^"]*" S (\S+) E (\S+) W (\S+) ',l); P[int(m.group(1))]=(v(m.group(2)),v(m.group(3)),v(m.group(4)))
    us=[sm(k/7) for k in range(8)]
    def at(u,g):
        for i in range(7):
            if us[i]<=u<=us[i+1]+1e-12:
                f=(u-us[i])/(us[i+1]-us[i]); a,b=P[28+4*i][g],P[32+4*i][g]; return tuple(x+(y-x)*f for x,y in zip(a,b))
    row=[]
    for g in (2,1,0):
        pts=[at(k/7,g) for k in range(8)]; row.append([d(pts[k],pts[k-1]) for k in range(1,8)])
    today=sum(1 for a in range(32,57,4) if d(P[a][1],P[a-4][1])>60)
    o2.append(f"| {s} | {', '.join(f'{x:.1f}' for x in row[0])} | {', '.join(f'{x:.1f}' for x in row[1])} | {sum(1 for x in row[1] if x>60)} ({today}) | {', '.join(f'{x:.1f}' for x in row[2])} |")
open('/tmp/k/b6194/floor.md','a').write('\n'.join(o2)+'\n'); print('\n'.join(o2))
