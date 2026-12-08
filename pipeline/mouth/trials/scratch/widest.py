import sys, json, glob, base64, numpy as np
sys.path.insert(0,'.')
import glbio
man, glb = sys.argv[1], sys.argv[2]
g,b=glbio.load(glb); d=glbio.read_draw(g,b,'head')
n=d['mesh']['extras']['mouthInside']['loopPoints']; N=len(d['attrs']['POSITION']); rows=np.arange(N-n,N)
P0=d['attrs']['POSITION'].astype(float)[rows]; names=d['names']
T=np.stack([t[rows] for t in d['targets']])
mid=np.abs(P0[:,0]-P0[:,0].mean())<0.008
up=mid&(P0[:,1]>np.median(P0[mid,1])); lo=mid&(P0[:,1]<=np.median(P0[mid,1]))
gap0=P0[up,1].mean()-P0[lo,1].mean()
dgap=T[:,up,1].mean(1)-T[:,lo,1].mean(1)
best=[]; kinds={}
for f in sorted(glob.glob('../../public/faces/*.json')):
    j=json.load(open(f))
    if j.get('man')!=man: continue
    kinds[j.get('kind')]=kinds.get(j.get('kind'),0)+1
    F=j['frames']
    C={k:(np.full(F,v/255.0) if isinstance(v,(int,float)) else np.frombuffer(base64.b64decode(v),np.uint8)/255.0) for k,v in j['curves'].items() if k in names}
    if not C: continue
    L=min(len(v) for v in C.values())
    gap=np.full(L,gap0)
    for k,v in C.items(): gap=gap+v[:L]*dgap[names.index(k)]
    i=int(gap.argmax()); best.append((round(gap[i]*1000,2),j['id'],j.get('kind'),i,{k:round(float(v[i]),3) for k,v in C.items() if v[i]>0.02}))
best.sort(key=lambda t:-t[0])
print('files',kinds,'rest gap mm',round(gap0*1000,2))
for t in best[:3]: print(t)
