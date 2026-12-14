# B7798: A SECOND ROAD for sum20's numbers (the way OUT). By sum, weak. No engine, no vitest, no line of the repo run.
# sum18's way ("at") and sum11's corners, sat, holds; his piles laid stack by stack; the pot as sum18's own run lays it. No line of sum20 or sum19 but the picks.
import io,contextlib,math
src=open('/dev/shm/b7798/sum18.py').read().replace('if __name__=="__main__":','if False:')
G={}
with contextlib.redirect_stdout(io.StringIO()): exec(src,G)
place,corners,holds,sat,paths,at,topmid,SEED,H,SPOTS=(G[k] for k in ('place','corners','holds','sat','paths','at','topmid','SEED','H','SPOTS'))
PICKS={"bad9bef0 as typed":[0,1,2,4,6,9,14,27,44,15,28,36,23,48,49],"8f1ae744 (FORM A at 400)":[0,1,2,4,6,31,43,7,9,14,47,89,28,15,18],"LOWEST":[0,31,43,3,39,47,114,14,182,351,67,26,41,13,17]}
MEN=("Donnie","Vince","Sal")
def pot(picks):   # the way in, as sum18 lays it: first what comes to lie on a count, in sum18's order, then on
    ps=paths(picks); lain=[]; ids=[]; done=set()
    for tick in range(0,400):
        for k,p in enumerate(ps):
            if k not in done and tick-p['t0']>=p['fly']+p['slide']:
                x,z=p['to']; pg=(x,z,p['yaw1']); lain.append((pg,corners(*pg),1+topmid(lain,x,z))); ids.append(f"stack.{MEN[p['id'][0]]}.{p['id'][1]}"); done.add(k)
        if len(done)==15: break
    return [l+(i,) for l,i in zip(lain,ids)]
def out(picks,man):
    heap=sorted(pot(picks),key=lambda t:t[3]); spots=SPOTS[MEN[man]]
    piles=[]; pidx=[]   # his ten, stack by stack: (pg, outline, level)
    for m in range(10):
        (x,z),deg=spots[m%2]; pg=(x,z,math.radians(deg)); piles.append((pg,corners(*pg),m//2+1)); pidx.append(m%2)
    have=[5,5]; sends=[]
    for n,t in enumerate(heap):
        pile=0 if have[0]<=have[1] else 1; have[pile]+=1; sends.append((t,pile,n))
    sends.sort(key=lambda s:(-s[0][2],s[2])); ps=[]
    for k,(t,pile,n) in enumerate(sends):
        (tx,tz),deg=spots[pile]; fx,fz,fyaw=t[0]; far=math.hypot(tx-fx,tz-fz); sm=min(0.07,far*0.4); ux,uz=(tx-fx)/far,(tz-fz)/far
        ps.append(dict(t0=3*k,fly=max(1,round(max(0.22,(far-sm)*0.55)*60)),slide=17,frm=(fx,(t[2]-0.5)*H,fz),land=(tx-ux*sm,tz-uz*sm),to=(tx,tz),yaw0=fyaw,yaw1=math.radians(deg),arc=0.12*far+0.02,pile=pile,src=t))
    done=set(); a=set(); b=set(); c=set()
    for tick in range(0,600):
        for k,p in enumerate(ps):
            if k not in done and tick-p['t0']>=p['fly']+p['slide']:
                pg=(p['to'][0],p['to'][1],p['yaw1']); piles.append((pg,corners(*pg),1+topmid(piles,*p['to']))); pidx.append(p['pile']); done.add(k)
        now=[]
        for k,p in enumerate(ps):
            if k in done: continue
            r=at(p,tick,piles,"as the lines stand")
            if r: now.append((k,corners(r[0],r[2],r[3]),r[1]))
        for i,(k,po,y) in enumerate(now):
            for k2,q in enumerate(ps):
                if tick<=q['t0'] and H-abs(y-q['frm'][1])>0.001 and sat(po,q['src'][1]): a.add((k,k2))
            for j,s in enumerate(piles):
                if H-abs(y-(s[2]-0.5)*H)>0.001 and sat(po,s[1]): b.add((k,j))
            for (k2,po2,y2) in now[:i]:
                if H-abs(y-y2)>0.001 and sat(po,po2): c.add((k2,k))
        if len(done)==15: break
    def pile_of(j): return pidx[j]
    own=sum(1 for (k,j) in b if pile_of(j)==ps[k]['pile'])
    return f"in the pot {len(a):2}; in a stack of his piles {len(b):2} (of the pile it goes to {own}, of the other {len(b)-own}); both on their way {len(c):2} of 105; the last lands on count {tick}"
if __name__=="__main__":
    for name,picks in PICKS.items():
        for man in (0,1,2): print(f"{name:26} to {MEN[man]:6}: {out(picks,man)}")
