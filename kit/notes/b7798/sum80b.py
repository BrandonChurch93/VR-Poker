# B7902 6 (a), (c): by sum, no engine, no vitest, no line of the repo run. sum15's caster (kit/notes/b7777/sum15.py.txt) carried whole,
# with two changes made in the text as it is read, none in the file: (1) the count of places asked by "A400"/"A400low" is TT (400 or 96);
# (2) what lies at the end is kept (LAIN) so that levels and pairs are counted a second time below by another road.
# SETTINGS: the pot's bound DISC (sum9's place(): r = min(DISC - 31.5 mm, 18 mm * sqrt(n))) at 125, 145, 165 mm.
# FILLS: 15 = the test's fifteen on one count; 16, 28, 34, 40, 45 = fours, ends as sent (A) and turned round (B, not at 45);
# the keys' 45 = three fifteens, each after the last lies, 3 mm off the keys' outline (a circle of 45 mm). ASSUMED, not the night's sends.
import io,contextlib,math,time
from fractions import Fraction as F
src=open('/dev/shm/b7777/sum15.py').read()
a='\nif __name__=="__main__":\n'; b='T=400 if rule in ("A400","A400low") else 96'; c='    L=max(x[2] for x in lain)\n'
assert src.count(a)==1 and src.count(b)==1 and src.count(c)==1
src=src.replace(a,'\nif False:\n').replace(b,'T=TT if rule in ("A400","A400low") else 96').replace(c,"    globals()['LAIN']=lain\n"+c)
S={'TT':400}
with contextlib.redirect_stdout(io.StringIO()): exec(src,S)
N9=S['g']['g']; assert N9['DISC']==0.125
SX,SZ=0.134,0.063
def mid_in(g,x,z):  # another road: the middle (x, z) inside the box g = (x, z, yaw), by its own two axes
    c,s=math.cos(g[2]),math.sin(g[2]); dx,dz=x-g[0],z-g[1]
    return abs(dx*c-dz*s)<=SX/2 and abs(dx*s+dz*c)<=SZ/2
def recount(lain):
    lv=[]; pairs=0
    for i,(g,o,l) in enumerate(lain):
        mine=1+max([lv[j] for j in range(i) if mid_in(lain[j][0],g[0],g[1])],default=0); lv.append(mine)
        pairs+=sum(1 for j in range(i) if lv[j]==mine and N9['clip'](o,lain[j][1])>1e-9)
    return pairs,max(lv),sum(1 for v in lv if v==1)
def fours(N,sign): return [[[F(sign*3*(j-s)) for j in range(s,min(N,s+4))]] for s in range(0,N,4)]
fifteen=S['fifteen']; KEYS=S['KEYS']
FILLS=[("15, the test's fifteen, one count",fifteen,[])]
for N in (16,28,34,40): FILLS+=[(f"{N}, fours, A",fours(N,1),[]),(f"{N}, fours, B",fours(N,-1),[])]
FILLS+=[("45, fours, A, no keys",fours(45,1),[]),("45, the keys' row, three fifteens",fifteen*3,[KEYS])]
RULES=[("today's rule","today",96),("FORM A, first free of 400","A400",400),("lowest free of 400","A400low",400),("first free of 97","A400",96),("lowest free of 97","A400low",96)]
t0=time.time(); differ=0; rows=0
for disc in (0.125,0.145,0.165):
    N9['DISC']=disc
    print(f"BOUND {disc*1000:.0f} mm")
    for tag,sends,nots in FILLS:
        print(f" {tag}")
        for name,rule,tt in RULES:
            S['TT']=tt; r=S['cast'](sends,nots,rule,"as sent"); p2,l2,felt=recount(S['LAIN']); rows+=1
            same=r.startswith(f"{p2:2} pairs, {l2:2} levels"); differ+=0 if same else 1
            print(f"  {name:26}: {r}; A's own fall-back {S['FA']}; on the felt {felt}; second count {p2} pairs, {l2} levels{'' if same else '  DIFFERS'}")
    print(f" seconds so far {time.time()-t0:.1f}")
print(f"ROWS {rows}; rows where the second count differs {differ}")
