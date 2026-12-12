# B6758 (4): every whole step over 2.0 deg that the third trial ff957454 keeps, twelve nights, worst first, with the terms by the unit prints.
import re,glob
F={14:'b6681/o3/l.trial3.seed14.txt',27:'b6681/o3/l.trial3.seed27.txt'}
for n in (11,16,26,21,28,13,29): F[n]='b6681/o3/l.trial3b.seed%d.txt'%n
for n in (12,7,3): F[n]='b6758/o3/l.trial3c.seed%d.txt'%n
rows=[]
for n,f in F.items():
    o={}
    for l in open('/dev/shm/'+f):
        m=re.search(r"S age (-?\d+) tick (\d+): lean ([\d.-]+) deg.*?the trunk under the neck pitches ([\d.-]+) \(from before the part ([\d.-]+)\).*?the head's fall ([\d.-]+) \(step [\d.-]+\), the face's pitch ([\d.-]+)",l)
        if m: o[int(m[1])]=(float(m[3]),float(m[5]),float(m[6]),float(m[7]))
    ks=sorted(o)
    for a,b in zip(ks,ks[1:]):
        d=o[b][2]-o[a][2]
        if abs(d)>2.0: rows.append((abs(d),n,b,d,o[a],o[b]))
rows.sort(reverse=True)
out=['| # | night | step | fall before to after | change | lean before to after | the trunk under the neck, change | the face\'s pitch before to after, change | rest |','|---|---|---|---|---|---|---|---|---|']
for i,(ad,n,b,d,x,y) in enumerate(rows,1):
    dt=y[1]-x[1]; dp=y[3]-x[3]
    out.append('| %d | %d | %+d | %.2f to %.2f | %+.2f | %.2f to %.2f | %+.2f | %.2f to %.2f, %+.2f | %+.2f |'%(i,n,b,x[2],y[2],d,x[0],y[0],dt,x[3],y[3],dp,d-dt-dp))
open('/dev/shm/b6758/p/steps.b6758.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
