# A SECOND ROAD for sum24's numbers (the way out of a split pot). By sum, weak. sum21's road: sum18's way ("at"), sat, the piles laid stack by stack.
import math,sys
sys.argv=['x']; import sum21 as W
at,corners,sat,topmid,H,SPOTS,MEN=W.at,W.corners,W.sat,W.topmid,W.H,W.SPOTS,W.MEN
def split(picks,winners):
    heap=sorted(W.pot(picks),key=lambda t:t[3]); share=len(heap)//len(winners); ps=[]; piles={}; pidx={}
    for man in winners:
        mine=heap[:share]; heap=heap[share:]; spots=SPOTS[MEN[man]]; piles[man]=[]; pidx[man]=[]
        for m in range(10):
            (x,z),deg=spots[m%2]; pg=(x,z,math.radians(deg)); piles[man].append((pg,corners(*pg),m//2+1)); pidx[man].append(m%2)
        have=[5,5]; sends=[]
        for n,t in enumerate(mine):
            pile=0 if have[0]<=have[1] else 1; have[pile]+=1; sends.append((t,pile,n))
        sends.sort(key=lambda s:(-s[0][2],s[2]))
        for k,(t,pile,n) in enumerate(sends):
            (tx,tz),deg=spots[pile]; fx,fz,fyaw=t[0]; far=math.hypot(tx-fx,tz-fz); sm=min(0.07,far*0.4); ux,uz=(tx-fx)/far,(tz-fz)/far
            ps.append(dict(t0=3*k,fly=max(1,round(max(0.22,(far-sm)*0.55)*60)),slide=17,frm=(fx,(t[2]-0.5)*H,fz),land=(tx-ux*sm,tz-uz*sm),to=(tx,tz),yaw0=fyaw,yaw1=math.radians(deg),arc=0.12*far+0.02,pile=pile,src=t,man=man))
    done=set(); a=set(); b=set(); c=set()
    for tick in range(0,600):
        for k,p in enumerate(ps):
            if k not in done and tick-p['t0']>=p['fly']+p['slide']:
                pg=(p['to'][0],p['to'][1],p['yaw1']); L=piles[p['man']]; L.append((pg,corners(*pg),1+topmid(L,*p['to']))); pidx[p['man']].append(p['pile']); done.add(k)
        now=[]
        for k,p in enumerate(ps):
            if k in done: continue
            r=at(p,tick,piles[p['man']],"as the lines stand")
            if r: now.append((k,corners(r[0],r[2],r[3]),r[1]))
        for i,(k,po,y) in enumerate(now):
            for k2,q in enumerate(ps):
                if tick<=q['t0'] and H-abs(y-q['frm'][1])>0.001 and sat(po,q['src'][1]): a.add((k,k2))
            for t in heap:
                if H-abs(y-(t[2]-0.5)*H)>0.001 and sat(po,t[1]): a.add((k,t[3]))
            for man,L in piles.items():
                for j,s in enumerate(L):
                    if H-abs(y-(s[2]-0.5)*H)>0.001 and sat(po,s[1]): b.add((k,man,j))
            for (k2,po2,y2) in now[:i]:
                if H-abs(y-y2)>0.001 and sat(po,po2): c.add((k2,k))
        if len(done)==len(ps): break
    n=len(ps)
    return f"in the pot {len(a)}; both on their way {len(c)} of {n*(n-1)//2}; in a stack of a winner's pile {len(b)}"
if __name__=="__main__":
    P=W.PICKS['8f1ae744 (FORM A at 400)']
    for w in ((0,1),(1,0),(0,2),(2,0),(1,2),(2,1),(0,1,2)): print(f"to {' and '.join(MEN[i] for i in w):24}: {split(P,w)}")
    for name in ("bad9bef0 as typed","LOWEST"): print(f"{name}, to Donnie and Vince: {split(W.PICKS[name],(0,1))}")
