# B7802 (xv): the SPREAD of the ends in the ring and the GAP, with FORM A at 400 choosing its places anew for each. By sum, weak. No engine, no line of the repo run.
# The places: sum16's cast, rule "A400" (8f1ae744's form), given the ends of each gap. The ways and the pairs: sum19's tally (the second road's own outlines and way).
# "Spread" = the step of money.ts l.111 (0.018 x root n); the cap of that line (the disc's 125 mm less half a stack's width, 93.5 mm) is KEPT: the ring stays.
import io,contextlib,math,sys
from fractions import Fraction as F
sys.argv=['x']; import sum19 as S
src=open('/dev/shm/b7782/sum16.py').read().replace('if __name__=="__main__":','if False:')
a='held.add(pick)'; assert src.count(a)==1; src=src.replace(a,'held.add(pick); PICKS.append(pick)')
G={'PICKS':[]}
with contextlib.redirect_stdout(io.StringIO()): exec(src,G)
g9={}
with contextlib.redirect_stdout(io.StringIO()): exec(open('/dev/shm/b7760/sum9.py').read().split('def place')[0],g9)
valueAt=g9['valueAt']; STEP=[0.018]
def place(seed,n):
    a=n*2.399963+valueAt(seed,n,11)*0.6; r=min(0.125-0.063/2,STEP[0]*math.sqrt(n)); yaw=valueAt(seed,n,12)*math.pi*2; yaw=math.atan2(math.sin(yaw),math.cos(yaw))
    return (math.cos(a)*r,math.sin(a)*r,yaw)
assert all(abs(u-v)<1e-12 for n in range(60) for u,v in zip(place(1987,n),G['place'](1987,n)))   # the same places as sum9's at 18 mm
G['place']=place; S.place=place
base=S.pieces; OFF=[0]
def pieces(picks,gapc):
    ps=base(picks,gapc)
    for p in ps: p['T0']+=OFF[0]*p['man']; p['end']+=OFF[0]*p['man']
    return ps
S.pieces=pieces
def one(gapc,step,after=False):
    STEP[0]=step/1000; OFF[0]=(4*gapc+31) if after else 0
    G['PICKS'].clear()
    sends=[[[F(gapc*i+OFF[0]*m)+F(m,100) for i in range(5)]] for m in range(3)] if after else [[[F(gapc*i)+F(m,100) for i in range(5)] for m in range(3)]]
    r=G['cast'](sends,[],"A400","as sent"); picks=list(G['PICKS']); t=S.tally(picks,gapc)
    far=max(math.hypot(*place(1987,k)[:2]) for k in picks)*1000
    return picks,r.split(';')[0].strip(),t,far
if __name__=="__main__":
    print("THREE MEN ON ONE COUNT. gap (counts), spread (mm): both on their way of 105 (one man's of 30; two men's of 75) | in a piece that lies, pairs (piece-counts) | at rest, levels | farthest end from the middle, mm | added to a push of five, counts | places")
    for gapc in (3,6,9,12,16,20,24,30):
        for step in (18,27,36,54):
            picks,r,t,far=one(gapc,step)
            print(f"  gap {gapc:2} spread {step}: {t[2]:2} ({t[3]:2}; {t[4]:2}) | {t[0]:2} ({t[1]:3}) | {r} | {far:5.1f} | +{4*gapc-12:3} | {picks}")
    print("THE MEN ONE AFTER ANOTHER (each man's push begun the count after the last man's last piece has landed):")
    for gapc in (3,6,9,12,16,20,24,30):
        for step in (18,27,36,54):
            picks,r,t,far=one(gapc,step,True)
            print(f"  gap {gapc:2} spread {step}: {t[2]:2} ({t[3]:2}; {t[4]:2}) | {t[0]:2} ({t[1]:3}) | {r} | {far:5.1f} | +{4*gapc-12:3} | {picks}")
