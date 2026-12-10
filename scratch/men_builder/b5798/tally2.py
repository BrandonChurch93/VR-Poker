import sys; sys.path.insert(0,'out/work/men/b5798'); sys.path.insert(0,'out/work/men/b5762')
from tally import *
import collections
for name,ls in (('bb21df51 (records as written)',NOW),('the list, by the arithmetic',NEW)):
    tot,rows=run('rough',ls,name); B=[r for r in rows if r['bar']]
    print('==',name,len(B),'steps over the bar a cutter in',tot['overCuts'],'cuts')
    c=collections.Counter((r['sip'],r['last']) for r in B); print(' cuts over, by sip and the cut\'s step:',{s:sorted(l for (ss,l) in c if ss==s) for s in ('sip.1','sip.2')})
    c=collections.Counter((r['sip'],r['frm'],r['step']) for r in B); print(' steps over, by the sip\'s own step drawn:',sorted(c.items()))
    c=collections.Counter(r['e'] for r in B); print(' by drawn step after the cut:',sorted(c.items()))
    for r in sorted(B,key=lambda r:-r['mm'])[:12]:
        print('  %.2f mm  %s cut after %d, drawn step %d after (tick %d -> %d), sip step %d -> %d; whole sip there %.2f; clip alone %.2f; turn in the cut %+.3f deg (yaw %.2f), in the whole sip %+.3f (yaw %.2f)'%(r['mm'],r['sip'],r['last'],r['e'],r['tick']-4,r['tick'],r['frm'],r['step'],r['own'],r['clip'],r['turn'],r['yaw'],r['wturn'],r['wyaw']))
    near=[r for r in rows if not r['bar'] and r['mm']>59.5]; print(' not over, within 0.5 mm:',[(r['sip'],r['last'],r['e'],r['step'],round(r['mm'],2),round(r['own'],2)) for r in near][:12])
    marg=[r for r in B if r['mm']<60.3 or r['mm']<r['own']+1.3]; print(' over by under 0.3 mm:',[(r['sip'],r['last'],r['e'],r['step'],round(r['mm'],2),round(r['own'],2)) for r in marg][:12])
