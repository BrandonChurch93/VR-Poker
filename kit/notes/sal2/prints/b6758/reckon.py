# B6758 (4), RECKONED, no run: what a hold of the fall's change to 2.0 deg a whole step, laid on the face's pitch inside the keys' part
# (ages +4 to +80, where the keys' plan stands), would read, from the third trial's unit prints. Sum taken as plain: a deg off the fall is a
# deg off the face's pitch. Lift's most 20.00 (KEYS_HEAD_LIFT_MOST_RAD); the fall's most 30.00.
import re
F={14:'b6681/o3/l.trial3.seed14.txt',27:'b6681/o3/l.trial3.seed27.txt'}
for n in (11,16,26,21,28,13,29): F[n]='b6681/o3/l.trial3b.seed%d.txt'%n
for n in (12,7,3): F[n]='b6758/o3/l.trial3c.seed%d.txt'%n
out=['| night | steps over 2.0 now | left over 2.0 with the hold (age: change) | the fall at the touch +28: the look\'s / with the hold | at the let-go +56: the look\'s / with the hold | the most lift with the hold | the fall against the look\'s at +80, where the plan ends |','|---|---|---|---|---|---|---|']
tot0=tot1=0
for n in (14,27,11,16,26,21,28,13,29,12,7,3):
    o={}
    for l in open('/dev/shm/'+F[n]):
        m=re.search(r"S age (-?\d+) tick.*?the head's fall ([\d.-]+) \(step [\d.-]+\), the face's pitch ([\d.-]+)",l)
        if m: o[int(m[1])]=(float(m[2]),float(m[3]))
    ks=sorted(o); g={}; lift=0; left=[]; now=0
    for i,k in enumerate(ks):
        w,p=o[k]
        if i==0: g[k]=w; continue
        a=ks[i-1]
        if abs(w-o[a][0])>2.0: now+=1
        if 0<k<84:
            f=max(g[a]-2.0,min(g[a]+2.0,w)); pn=p+(f-w)
            if pn<-20.0: f+= -20.0-pn; pn=-20.0
            f=min(f,30.0)
            lift=max(lift,-pn)
        else: f=w
        g[k]=f
        if abs(g[k]-g[a])>2.005: left.append('%+d: %+.2f'%(k,g[k]-g[a]))
    tot0+=now; tot1+=len(left)
    out.append('| %d | %d | %d: %s | %.2f / %.2f | %.2f / %.2f | %.2f | %+.2f |'%(n,now,len(left),', '.join(left) or 'none',o[28][0],g[28],o[56][0],g[56],lift,g[80]-o[80][0]))
out.append('| all | %d | %d | | | | |'%(tot0,tot1))
open('/dev/shm/b6758/p/reckon.b6758.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
