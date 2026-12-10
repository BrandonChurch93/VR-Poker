import sys, math, collections; sys.path.insert(0,'out/work/men/b5798'); sys.path.insert(0,'out/work/men/b5762')
import model, tally
from model import *
from final import NEW
orig=model.prepare
def prepared(path,first=35,say=False):
    data=orig(path)
    for look in sorted(set(k[0] for k in data)):
        for sip in ('sip.1','sip.2'):
            W={r['i']:r for r in data[(look,sip,'W')]}
            o={s:[W[s]['u']['H'][j]-W[s]['u']['R'][j] for j in range(3)] for s in range(34,43)}
            new={}
            for s in range(first,43):
                q=38+(s-first)*4/(42-first); a=int(math.floor(q)); b=min(42,a+1); t=q-a
                v=[o[a][j]+(o[b][j]-o[a][j])*t for j in range(3)]
                L=math.sqrt(sum(x*x for x in v)); want=math.sqrt(sum(x*x for x in o[a]))*(1-t)+math.sqrt(sum(x*x for x in o[b]))*t
                v=[x*want/L for x in v]
                new[s]=[W[s]['u']['R'][j]+v[j] for j in range(3)]
            W0={s:list(W[s]['u']['H']) for s in new}
            if say and abs(look)<1e-6:
                print(' ',sip,'the hold from the wrist, mm, and how far it is from step 38\'s:',[(s,round(math.sqrt(sum(x*x for x in o[s])),1),round(dist(o[s],o[38]),1)) for s in range(34,43)])
                print(' ',sip,'clip alone, the hold\'s step now:',[(s,round(dist(W0[s-1] if s-1 in W0 else W[s-1]['u']['H'],W0[s]),2)) for s in range(first,43)],'wrist:',[(s,round(dist(W[s-1]['u']['R'],W[s]['u']['R']),2)) for s in range(first,43)])
                print(' ',sip,'clip alone, the hold\'s step with the form:',[(s,round(dist(new[s-1] if s-1 in new else W[s-1]['u']['H'],new[s]),2)) for s in range(first,43)])
            for key,recs in data.items():
                if key[0]!=look or key[1]!=sip: continue
                for r in recs:
                    a,nm,step,mix=r['ch'][0]
                    if a=='PLAYS' and nm==sip and step in new:
                        r['u']['H']=[r['u']['H'][j]+new[step][j]-W0[step][j] for j in range(3)]
    return data
if __name__=='__main__':
    for first in (35,36):
        print('== the hand\'s turn begun at step',first)
        for tier in ('rough','film'):
            tally.prepare=lambda p: prepared(p,first,tier=='rough')
            for name,ls in (('bb21df51 lists + the form',NOW),('the list + the form',NEW)):
                tot,rows=tally.run(tier,ls,name); B=[r for r in rows if r['bar']]; m=max(rows,key=lambda r:r['mm'])
                print(tier,name,'x44:',{k:v*44 for k,v in tot.items()},'longest %.2f (%s C%d e%d step %d->%d own %.2f clip %.2f turn %+.3f)'%(m['mm'],m['sip'],m['last'],m['e'],m['frm'],m['step'],m['own'],m['clip'],m['turn']))
                if B:
                    c=collections.Counter((r['sip'],r['last']) for r in B); print('   cuts over:',{s:sorted(l for (ss,l) in c if ss==s) for s in ('sip.1','sip.2')})
