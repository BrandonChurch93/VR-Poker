import sys, math, collections; sys.path.insert(0,'out/work/men/b5798'); sys.path.insert(0,'out/work/men/b5762')
import model
from model import *
from final import NEW
import tally
def resample(P):            # P: list of points; return len(P) points at even arclength along the polyline
    seg=[dist(a,b) for a,b in zip(P,P[1:])]; tot=sum(seg); n=len(P)-1; out=[P[0]]
    for j in range(1,n):
        want=tot*j/n; acc=0
        for i,s in enumerate(seg):
            if acc+s>=want-1e-12:
                t=(want-acc)/s; out.append([P[i][k]+(P[i+1][k]-P[i][k])*t for k in range(3)]); break
            acc+=s
    out.append(P[-1]); return out
orig=model.prepare
def prepared(path,evenOut=True,evenHome=True):
    data=orig(path)
    for key,recs in list(data.items()):
        pass
    looks=sorted(set(k[0] for k in data))
    for look in looks:
        for sip in ('sip.1','sip.2'):
            W={r['i']:r for r in data[(look,sip,'W')]}
            new={}; W0={(st,k):list(W[st]['u'][k]) for st in W for k in 'RLH'}
            for parts in ((list(range(0,8)) if evenOut else []),(list(range(35,43)) if evenHome else [])):
                if not parts: continue
                for k in 'RLH':
                    pts=resample([W[s]['u'][k] for s in parts])
                    for s,p in zip(parts,pts): new[(s,k)]=p
            n=0;m=0
            for key,recs in data.items():
                if key[0]!=look or key[1]!=sip: continue
                for r in recs:
                    a,nm,step,mix=r['ch'][0]
                    if a=='PLAYS' and nm==sip and (step,'H') in new:
                        for k in 'RLH': r['u'][k]=[r['u'][k][j]+new[(step,k)][j]-W0[(step,k)][j] for j in range(3)]
                        n+=1
            if abs(look)<1e-6: print('  look 0',sip,'records moved',n,'left (going-over, not the whole sip\'s place)',m, 'even step H: out %.2f, home %.2f'%(dist(new[(0,'H')],new[(1,'H')]) if evenOut else 0, dist(new[(35,'H')],new[(36,'H')])))
    return data
if __name__=='__main__':
    for tier in ('rough','film'):
        tally.prepare=lambda p: prepared(p)
        for name,ls in (('bb21df51 lists + the form',NOW),('the list + the form',NEW)):
            tot,rows=tally.run(tier,ls,name)
            B=[r for r in rows if r['bar']]
            m=max(rows,key=lambda r:r['mm'])
            print(tier,name,'a cutter:',tot,'x44:',{k:v*44 for k,v in tot.items()},'longest %.2f (%s C%d e%d step %d->%d own %.2f clip %.2f)'%(m['mm'],m['sip'],m['last'],m['e'],m['frm'],m['step'],m['own'],m['clip']))
            if B:
                mb=max(B,key=lambda r:r['mm']); print('   longest over bar %.2f (%s C%d e%d step %d->%d own %.2f clip %.2f turn %+.3f)'%(mb['mm'],mb['sip'],mb['last'],mb['e'],mb['frm'],mb['step'],mb['own'],mb['clip'],mb['turn']))
                c=collections.Counter((r['sip'],r['last']) for r in B); print('   cuts over:',{s:sorted(l for (ss,l) in c if ss==s) for s in ('sip.1','sip.2')})
        # wrists on the 13 looks with the form: the sipyaw rows' bar by the model
        res=model.evaluate(prepared('out/work/men/b5762/yawpos.%s.txt'%tier),NOW,parts='RLH')
        for k in 'RL': print('  ',tier,'wrist',k,'over 60 at the 13 looks (bb21df51 lists + form):',sum(v['over'] for kk,v in res.items() if kk[1]==k),'longest %.2f'%max(v['longest'] for kk,v in res.items() if kk[1]==k), [ (round(kk[0],1),v['over']) for kk,v in sorted(res.items()) if kk[1]==k and v['over']])
