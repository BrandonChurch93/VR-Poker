# ridge.py <glb>: on vertical strips 4 mm wide down the cheek, the stored normal's tilt (up +, down -) every 1 mm under the eye's middle;
# where it turns most within 6 mm, and by how many degrees
import sys, json, struct, numpy as np
f=open(sys.argv[1],'rb').read()
jl=struct.unpack('<I',f[12:16])[0]; J=json.loads(f[20:20+jl]); B=f[20+jl+8:]
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=J['accessors'][i]; n=NC[a['type']]; dt=np.dtype('<'+CT[a['componentType']]); bv=J['bufferViews'][a['bufferView']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(B,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n)
Ps=[];Ns=[]
for m in J['meshes']:
    for p in m['primitives']:
        if J['materials'][p['material']]['name']!='clay_head': continue
        Ps.append(acc(p['attributes']['POSITION']).astype(float)); Ns.append(acc(p['attributes']['NORMAL']).astype(float))
P=np.vstack(Ps); N=np.vstack(Ns); N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
print('points',len(P),'box',P.min(0).round(3),P.max(0).round(3))
for side,xs in (('his right',(-0.035,-0.045,-0.055,-0.065)),('his left',(0.035,0.045,0.055,0.065))):
    for x0 in xs:
        m=(np.abs(P[:,0]-x0)<0.002)&(N[:,2]>0.1)&(P[:,2]>0.02)&(P[:,1]<-0.008)&(P[:,1]>-0.060)
        d=-P[m,1]*1000; tilt=np.degrees(np.arcsin(N[m,1]))
        bins=np.arange(8,60,1.0); t=np.array([np.median(tilt[np.abs(d-b)<1.0]) if (np.abs(d-b)<1.0).any() else np.nan for b in bins])
        ok=~np.isnan(t); t=np.interp(bins,bins[ok],t[ok])
        turn=t[6:]-t[:-6]; i=int(np.argmin(turn)); turn3=t[3:]-t[:-3]; j=int(np.argmin(turn3))
        print(side,'x %+.3f'%x0,'tilt at 10..50 mm under the eye',[int(round(t[int(b-8)])) for b in (10,15,20,25,30,35,40,45,50)],'| most turn down within 6 mm: %.0f deg at %d..%d mm; within 3 mm: %.0f deg at %d..%d mm'%(turn[i],bins[i],bins[i+6],turn3[j],bins[j],bins[j+3]))
