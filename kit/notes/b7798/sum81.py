# B7902 6 (a), one more table: HIS STACK IN THE RING (the counting file's five rows), at the three bounds, for today's rule,
# FORM A (first free of 400) and the lowest free of 400; the fifteen on one count, and 28 in fours (ends as sent).
# sum15's caster read as text with sum80b's three changes; no engine, no vitest, no line of the repo run.
import io,contextlib
from fractions import Fraction as F
src=open('/dev/shm/b7777/sum15.py').read()
a='\nif __name__=="__main__":\n'; b='T=400 if rule in ("A400","A400low") else 96'
assert src.count(a)==1 and src.count(b)==1
src=src.replace(a,'\nif False:\n').replace(b,'T=TT if rule in ("A400","A400low") else 96')
S={'TT':400}
with contextlib.redirect_stdout(io.StringIO()): exec(src,S)
N9=S['g']['g']; assert N9['DISC']==0.125
corners=S['corners']; fifteen=S['fifteen']
def fours(N,sign): return [[[F(sign*3*(j-s)) for j in range(s,min(N,s+4))]] for s in range(0,N,4)]
ROWS=(("nothing in the ring",None,False),("(0, 0.09), his own",(0.0,0.09,0.0),False),("(0, 0.09), taken",(0.0,0.09,0.0),True),("(0.11, 0.045), his own",(0.11,0.045,0.0),False),("(0.11, 0.045), taken",(0.11,0.045,0.0),True))
for disc in (0.125,0.145,0.165):
    N9['DISC']=disc; print(f"BOUND {disc*1000:.0f} mm (his stack lies at level 1 and is counted)")
    for ftag,sends in (("the fifteen, one count",fifteen),("28, fours, A",fours(28,1))):
        print(f" {ftag}")
        for tag,his,taken in ROWS:
            nots=[corners(*his)] if his else []; l0=[(his,corners(*his),1)] if his else []
            for name,rule in (("today's rule","today"),("FORM A at 400","A400"),("lowest of 400","A400low")):
                r=S['cast'](sends,nots,rule,"as sent",1 if taken else 0,l0).replace('to the keys','to his stack')
                print(f"  {tag:22} {name:14}: {r}; A's own fall-back {S['FA']}")
