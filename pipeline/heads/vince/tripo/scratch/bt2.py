# breakdown of eyeball-through-lid by mix kind, from head.npz as it stands (after finish_head)
import sys; sys.path.insert(0,'/tmp/vh')
from bt import *
def lk(nm, a, b, s): return {('eyeLook%s%s'%(x,nm)): s for x in (a,b) if x}
nm='Left'
ex={'':{}, 'squint':{'eyeSquint'+nm:1}, 'blink.25':{'eyeBlink'+nm:.25}, 'blink.5':{'eyeBlink'+nm:.5}, 'blink.75':{'eyeBlink'+nm:.75}, 'blink1':{'eyeBlink'+nm:1}, 'wide':{'eyeWide'+nm:1}, 'browDown':{'browDown'+nm:1}, 'cheekSq':{'cheekSquint'+nm:1}}
print('%-12s'%'look\\with', *['%-12s'%k for k in ex])
for a in ('Up','Down',None):
    for b in ('In','Out',None):
        for s in (1.0, 0.5):
            row=[]
            for k,e in ex.items():
                w=lk(nm,a,b,s); w.update(e); n,dp=through(w); row.append('%3d/%.2f'%(n,dp))
            print('%-12s'%((a or '-')+(b or '-')+' %.1f'%s), *['%-12s'%x for x in row])
