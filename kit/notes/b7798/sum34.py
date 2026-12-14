# 45.345's sum, named and forecast there first. By sum, weak, one road, zero starts. The PLAYER's own push of five on the WORLD's path (cards.ts l.197 to l.227 as sum19
# wrote it again). You's spots as in sum26 (layout.ts). The five stacks 14, 12, 13, 10, 11 and 3 counts apart, as a man's: TAKEN. The picks: TAKEN (see 45.345).
import math,sys
sys.argv=['x']; import sum19 as S
TH=S.TH; YOU=[(-0.32,0.298,0),(-0.27,0.344,15)]
def pieces(picks,gapc=3):
    ps=[]
    for i,m in enumerate((14,12,13,10,11)):
        fx,fz,deg=YOU[m%2]; tx,tz,tyaw=S.place(S.SEED,picks[i]); far=math.hypot(tx-fx,tz-fz); sm=min(0.07,0.4*far)
        fly=max(1,round(60*max(0.22,(far-sm)*0.55))); T0=gapc*i
        ps.append(dict(m=m,T0=T0,fly=fly,end=T0+fly+17,t=(tx,tz),y1=tyaw,far=far))
    return ps
def run(name,picks,before):
    ps=pieces(picks); order=sorted(range(5),key=lambda k:(ps[k]['end'],ps[k]['m']))
    base=[]  # what lies at rest before the push, with its levels
    for b in before:
        x,z,yaw=S.place(S.SEED,b); base.append((S.rect(x,z,yaw),1+max([L for (R,L) in base if S.inside(R,x,z)],default=0)))
    def lying(tick):
        out=base[:]
        for k in order:
            p=ps[k]
            if p['end']<=tick: out.append((S.rect(p['t'][0],p['t'][1],p['y1']),1+max([L for (R,L) in out if S.inside(R,*p['t'])],default=0)))
        return out
    st=[]
    for k,p in enumerate(ps):
        prev=None
        for n in range(1,p['fly']+17):
            foot=max([L for (R,L) in lying(p['T0']+n) if S.inside(R,*p['t'])],default=0)
            if prev is not None and foot>prev: st.append((p['m'],"slide" if n>=p['fly'] else "flight",p['T0']+n,(foot-prev)*6))
            prev=foot
    sl=[x for x in st if x[1]=="slide"]
    print(f"{name}: flights (counts) {[p['fly'] for p in ps]}; far (mm) {[round(p['far']*1000) for p in ps]}; rests at counts {[p['end'] for p in ps]}")
    print(f"   rises on one count: {len(st)} ({len(sl)} in a slide, {len(st)-len(sl)} in a flight); sizes mm {sorted(set(x[3] for x in st))}; stacks risen {len(set(x[0] for x in st))}")
    for x in st: print("     ",x)
run("(a) into an empty pot, picks 0, 1, 2, 4, 6",[0,1,2,4,6],[])
run("(b) the first man's five at rest, picks 31, 43, 7, 9, 14",[31,43,7,9,14],[0,1,2,4,6])
