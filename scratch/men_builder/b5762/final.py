import sys; sys.path.insert(0,'out/work/men/b5762')
from model import *
FALL=[0.1959,0.165,0.1924,0.1666,0.0658,0.064,0.0755,0.0748]
RISE=[0.0631,0.0638,0.0642,0.0642,0.146,0.15,0.1487,0.15,0.15]
assert abs(sum(FALL)-1)<1e-9 and abs(sum(RISE)-1)<1e-9 and max(RISE)<=0.15, (sum(FALL),sum(RISE))
NEW=Lists(FALL,RISE)
if __name__=='__main__':
    for tier in ('rough','film'):
        data=prepare('out/work/men/b5762/yawpos.%s.txt'%tier)
        for name,ls in (('today',NOW),('the list',NEW)):
            res=evaluate(data,ls,'RLH')
            print(tier,name)
            for look in sorted({k[0] for k in res}):
                r,l,h=res[(look,'R')],res[(look,'L')],res[(look,'H')]
                print('  look %6.2f  R over %3d longest %.2f (%s) | L over %3d longest %.2f | hold over %4d longest %.2f (%s)'%(look,r['over'],r['longest'],r['where'],l['over'],l['longest'],h['over'],h['longest'],h['where']))
        # the hold's point against where it stood at `back` (the glass's place, a stand-in), flat distance, whole sips, -20
        for sip in ('sip.1','sip.2'):
            w={r['i']:r for r in data[(-20.0,sip,'W')]}
            g=w[34]['u']['H']
            for name,ls in (('today',NOW),('the list',NEW)):
                out=[]
                for s in range(34,43):
                    y=0.0 if w[s]['Y'] is None else w[s]['Y']*(1-eff(w[s]['ch'],ls,w[s]['Y'])); p=rot(w[s]['u']['H'],w[s]['C'],y)
                    out.append('%d: %.1f deg, %.0f mm flat, %+.0f up'%(s,y,math.hypot(p[0]-g[0],p[2]-g[2]),p[1]-g[1]))
                print(' ',tier,sip,name,' | '.join(out))
