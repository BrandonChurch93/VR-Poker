import json,sys,numpy as np
sys.path.insert(0,'/dev/shm/vh/op'); import rd
peak=json.load(open('/dev/shm/vh/op/peak.json'))
ref={}
for t in ('film','rough'):
    P,T,part,eyes,F=rd.load(f'/tmp/vh/fl/sh/m3/vince-head.{t}.glb'); ref[t]=T['jawOpen'][:,1].copy()
for d in sys.argv[1:]:
    for t in ('film','rough'):
        P,T,part,eyes,F=rd.load(f'{d}/vince-head.{t}.glb'); Q=P+sum(w*T[k] for k,w in peak.items()); jd=ref[t]
        S=rd.sets(P,T,part,eyes); ecy=S['ecy']
        out=[]
        for x0 in (-24,-16,-8,0,8,16,24):
            col=(np.abs(P[:,0]*1000-x0)<4)&(P[:,1]<ecy-0.045)&(P[:,1]>ecy-0.145)&(P[:,2]>0.03)
            sk=col&(part==0); up=sk&(jd>-0.004)&(P[:,2]>0.055); lo=sk&(jd<-0.008)&(P[:,2]>0.05)
            r=[x0]
            r.append(Q[up,1].min()*1000 if up.any() else np.nan)   # upper lip's lowest point (any facing)
            r.append(Q[lo,1].max()*1000 if lo.any() else np.nan)   # lower lip's highest
            for pid in sorted(set(part[col])-{0}):
                m=col&(part==pid); r.append((int(pid),round(Q[m,1].min()*1000,1),round(Q[m,1].max()*1000,1)))
            out.append(r)
        print(d.split('/')[-1],t)
        for r in out: print('   x %+d: upper lip lowest %.1f | lower lip highest %.1f | gap %.1f | parts(min,max y): %s'%(r[0],r[1],r[2],r[1]-r[2],r[3:]))
