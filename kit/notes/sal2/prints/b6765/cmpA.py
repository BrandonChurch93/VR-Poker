# B6765: the fourth trial (A, or C by env) beside the third trial ff957454 on twelve nights: the fall by whole step; steps over 2.0; the forecast's numbers.
import re,sys
tag=sys.argv[1]; d=sys.argv[2]; outf=sys.argv[3]
F={14:'b6681/o3/l.trial3.seed14.txt',27:'b6681/o3/l.trial3.seed27.txt'}
for n in (11,16,26,21,28,13,29): F[n]='b6681/o3/l.trial3b.seed%d.txt'%n
for n in (12,7,3): F[n]='b6758/o3/l.trial3c.seed%d.txt'%n
def rd(f):
    o={}
    for l in open(f):
        m=re.search(r"S age (-?\d+) tick (\d+): lean ([\d.-]+) deg.*?the trunk under the neck pitches [\d.-]+ \(from before the part ([\d.-]+)\).*?the head's fall ([\d.-]+) \(step [\d.-]+\), the face's pitch ([\d.-]+).*?the head bone moves ([\d.-]+) mm.*?the hold from the plan's place ([\d.NaN-]+) mm",l)
        if m: o[int(m[1])]=(float(m[3]),float(m[5]),float(m[6]),m[8],float(m[4]),float(m[7]))
    return o
out=[]; sums=['| night | steps over 2.0: third / %s | %s: which | the fall at +28: third / %s | at +56: third / %s | at +80: third / %s | the most lift: third / %s | the fall\'s most | the lean, trunk, head bone, hold: differ anywhere? |'%(tag,tag,tag,tag,tag,tag),'|---|---|---|---|---|---|---|---|---|']
T3=T4=0
for n in (14,27,11,16,26,21,28,13,29,12,7,3):
    t=rd('/dev/shm/'+F[n]); a=rd('%s/l.%s.seed%d.txt'%(d,tag,n)); ks=sorted(t)
    if sorted(a)!=ks: sums.append('| %d | STEPS DIFFER %d / %d |'%(n,len(t),len(a))); continue
    o3=[];o4=[];diff=[]
    out.append('NIGHT %d'%n); out.append('| age | lean | fall third / %s | change third / %s | face\'s pitch third / %s | hold from the plan\'s place third / %s |'%(tag,tag,tag,tag))
    p=None
    for k in ks:
        d3='' if p is None else '%+.2f'%(t[k][1]-t[p][1]); d4='' if p is None else '%+.2f'%(a[k][1]-a[p][1])
        if p is not None:
            if abs(t[k][1]-t[p][1])>2.0: o3.append('%s at %+d'%(d3,k))
            if abs(a[k][1]-a[p][1])>2.005: o4.append('%s at %+d'%(d4,k))
        if abs(t[k][0]-a[k][0])>0.005 or abs(t[k][4]-a[k][4])>0.005 or abs(t[k][5]-a[k][5])>0.05 or t[k][3]!=a[k][3]: diff.append('%+d'%k)
        out.append('| %+d | %.2f | %.2f / %.2f | %s / %s | %.2f / %.2f | %s / %s |'%(k,a[k][0],t[k][1],a[k][1],d3,d4,t[k][2],a[k][2],t[k][3],a[k][3]))
        p=k
    out.append('')
    T3+=len(o3);T4+=len(o4)
    sums.append('| %d | %d / %d | %s | %.2f / %.2f | %.2f / %.2f | %.2f / %.2f | %.2f / %.2f | %.2f | %s |'%(n,len(o3),len(o4),', '.join(o4) or 'none',t[28][1],a[28][1],t[56][1],a[56][1],t[80][1],a[80][1],-min(v[2] for v in t.values()),-min(v[2] for v in a.values()),max(v[1] for v in a.values()),', '.join(diff) or 'no'))
sums.append('| all | %d / %d | | | | | | | |'%(T3,T4))
open(outf,'w').write('\n'.join(sums)+'\n\n'+'\n'.join(out)+'\n'); print('\n'.join(sums))
