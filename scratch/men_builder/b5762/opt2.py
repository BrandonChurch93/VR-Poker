import sys, math, time, random; sys.path.insert(0,'out/work/men/b5762')
from model import *
D={t:prepare('out/work/men/b5762/yawpos.%s.txt'%t) for t in ('rough','film')}
U=[]; seen=set()
r4=lambda v: None if v is None else round(v,4)
for tier,data in D.items():
    for key,recs in data.items():
        for a,b in zip(recs,recs[1:]):
            sig=(key[0],key[1],a['drawn'],b['drawn'],r4(a['Y']),r4(b['Y']),tuple(round(x,2) for x in a['u']['R']+b['u']['R']+a['u']['L']+b['u']['L']))
            if sig in seen: continue
            seen.add(sig)
            pa,pb=place(a['ch']),place(b['ch'])
            if pa=='between' and pb=='between' and len(a['ch'])==1 and len(b['ch'])==1: continue
            U.append(((tier,key[0],key[1],key[2],b['i']),a,b,pb if pb!='rest' else pa))
def yawof(r,ls): return 0.0 if r['Y'] is None else r['Y']*(1-eff(r['ch'],ls,r['Y']))
def longest(ls):
    worst={}
    for k,a,b,pl in U:
        ya=yawof(a,ls); yb=yawof(b,ls)
        for w in 'RL':
            d=dist(rot(a['u'][w],a['C'],ya),rot(b['u'][w],b['C'],yb))
            if d>worst.get(pl,(0,))[0]: worst[pl]=(d,k,w,round(ya,2),round(yb,2))
    return worst
def norm(v,cap=None):
    s=sum(v); return [x/s for x in v]
if __name__=='__main__':
    print('transitions read',len(U))
    random.seed(5762)
    fall=[0.195,0.174,0.191,0.1645,0.0645,0.0625,0.0745,0.074]; rise=[0.0633,0.0642,0.0646,0.0639,0.1458,0.15,0.1482,0.15,0.15]
    def score(f,r):
        w=longest(Lists(f,r)); return w['beforeGrab'][0], max(w['afterBack'][0],w.get('rest',(0,))[0])
    t=time.time(); bi,bo=score(fall,rise); print('start in %.3f out %.3f, one read %.2f s'%(bi,bo,time.time()-t)); print(longest(Lists(fall,rise)))
    for step in (0.008,0.003,0.001,0.0004):
        for it in range(150):
            i,j=random.sample(range(8),2); f=list(fall); f[i]+=step; f[j]-=step
            if min(f)>=0:
                s=score(f,rise)
                if s[1]<bo-1e-9: fall,bo=f,s[1]
        for it in range(60):
            i,j=random.sample(range(9),2); r=list(rise); r[i]+=step; r[j]-=step
            if min(r)>=0 and max(r)<=0.15+1e-12:
                s=score(fall,r)
                if s[0]<bi-1e-9: rise,bi=r,s[0]
        print(step,'in %.3f out %.3f'%(bi,bo),[round(x,4) for x in fall],[round(x,4) for x in rise],flush=True)
    print(longest(Lists(fall,rise)))
