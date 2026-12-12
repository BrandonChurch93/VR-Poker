# B6695 (5): the standing build d13ae142 beside the third trial ff957454 on nights 16, 21, 28, 29: the fall by whole step, its plain changes.
import re
def rd(f):
    o={}
    for l in open(f):
        m=re.search(r"S age (-?\d+) tick (\d+): lean ([\d.-]+) deg.*?the head's fall ([\d.-]+) \(step [\d.-]+\), the face's pitch ([\d.-]+).*?the hold from the plan's place ([\d.NaN-]+) mm",l)
        if m: o[int(m[1])]=(float(m[3]),float(m[4]),float(m[5]),m[6],int(m[2]))
    return o
out=[]
for n in (16,21,28,29):
    s=rd('/dev/shm/b6695/o/l.standing.seed%d.txt'%n); t=rd('/dev/shm/b6681/o3/l.trial3b.seed%d.txt'%n)
    ks=sorted(s); same=[];diff=[]
    out.append('NIGHT %d: the keys\' first tick %d (standing) / %d (trial 3); steps %d / %d; the lean\'s most %.2f / %.2f; the fall\'s most %.2f / %.2f; the face\'s pitch at its lowest %.2f / %.2f'%(n,s[0][4],t[0][4],len(s),len(t),max(v[0] for v in s.values()),max(v[0] for v in t.values()),max(v[1] for v in s.values()),max(v[1] for v in t.values()),min(v[2] for v in s.values()),min(v[2] for v in t.values())))
    out.append('| age | lean s / t | fall s / t | change s / t | face\'s pitch s / t | hold from the plan\'s place s / t |')
    p=None; os_=[];ot=[]; s1bad=[]
    for k in ks:
        ds='' if p is None else '%+.2f'%(s[k][1]-s[p][1]); dt='' if p is None else '%+.2f'%(t[k][1]-t[p][1])
        if p is not None:
            if abs(s[k][1]-s[p][1])>2.0: os_.append('%s at %+d'%(ds,k))
            if abs(t[k][1]-t[p][1])>2.0: ot.append('%s at %+d'%(dt,k))
        if t[k][1]<29.995 and abs(s[k][1]-t[k][1])>0.011: s1bad.append('%+d: %.2f / %.2f'%(k,s[k][1],t[k][1]))
        out.append('| %+d | %.2f / %.2f | %.2f / %.2f | %s / %s | %.2f / %.2f | %s / %s |'%(k,s[k][0],t[k][0],s[k][1],t[k][1],ds,dt,s[k][2],t[k][2],s[k][3],t[k][3]))
        p=k
    out.append('changes over 2.0 deg, standing: %d: %s'%(len(os_),', '.join(os_) or 'none'))
    out.append('changes over 2.0 deg, trial 3:  %d: %s'%(len(ot),', '.join(ot) or 'none'))
    out.append('S1 (where the trial\'s fall is under 30.00 the standing fall is the same to 0.01): %s'%('HELD on every such step' if not s1bad else 'FELL at '+'; '.join(s1bad)))
    out.append('')
open('/dev/shm/b6695/p/standing.b6695.txt','w').write('\n'.join(out)+'\n')
print('\n'.join(l for l in out if not l.startswith('|')))
