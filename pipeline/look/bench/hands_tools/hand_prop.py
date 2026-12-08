"""Proportions of the built hand's skin in its bind pose (open hand), in the wrist's frame: fingers toward -z, x across.
Cuts the skin's triangles with planes of constant z and reads the pieces across x.  python3 pipeline/look/bench/hands_tools/hand_prop.py public/models/hands/right-hand.rough.glb"""
import json,struct,sys,numpy as np
def load(p):
    b=open(p,'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); return j,b[20+jl+8:]
def arr(j,bn,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0)
    n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; dt={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4'}[a['componentType']]
    st=v.get('byteStride'); w=n*np.dtype(dt).itemsize
    if st and st!=w:
        raw=np.frombuffer(bn,dtype='u1',count=st*(a['count']-1)+w,offset=o); idx=(np.arange(a['count'])[:,None]*st+np.arange(w)[None,:]); return raw[idx].copy().view(dt).reshape(a['count'],n)
    return np.frombuffer(bn,dtype=dt,count=a['count']*n,offset=o).reshape(a['count'],n)
j,bn=load(sys.argv[1]); T=[]
for m in j['meshes']:
    if 'shadow' in m['name']: continue
    for p in m['primitives']:
        P=arr(j,bn,p['attributes']['POSITION']).astype(float); I=arr(j,bn,p['indices'])[:,0].reshape(-1,3)
        if '_PART' in p['attributes']:
            part=arr(j,bn,p['attributes']['_PART'])[:,0]; keep=np.isin(part[I[:,0]],(0,2)); T.append(P[I[keep]])
        elif 'clay' in m['name'] or 'nail' in m['name']: T.append(P[I])
T=np.concatenate(T); sgn=-1 if 'right' in sys.argv[1] else 1
kx=[0.034,0.009,-0.016,-0.0385]; fx=[sgn*x for x in kx]; zk=-0.072
def cut(z):
    """x pieces of the skin on the plane z, as merged intervals"""
    zz=T[:,:,2]; hit=(zz.min(1)<z)&(zz.max(1)>z); xs=[]
    for t in T[hit]:
        pts=[]
        for a,b in ((0,1),(1,2),(2,0)):
            za,zb=t[a,2],t[b,2]
            if (za-z)*(zb-z)<0: f=(z-za)/(zb-za); pts.append(t[a,0]+f*(t[b,0]-t[a,0]))
        if len(pts)==2: xs.append((min(pts),max(pts)))
    xs.sort(); out=[]
    for a,b in xs:
        if out and a<=out[-1][1]+1e-5: out[-1][1]=max(out[-1][1],b)
        else: out.append([a,b])
    return out
def piece(z,x):
    for c in cut(z):
        if c[0]<=x<=c[1]: return c
    return None
V=T.reshape(-1,3)
tips=[V[np.abs(V[:,0]-x)<0.006][:,2].min() for x in fx]
webs=[]
for a,b in zip(fx[:-1],fx[1:]):
    m=(a+b)/2; w=None
    for z in np.arange(-0.15,-0.04,0.0005):
        if piece(z,m) is not None: w=z; break
    webs.append(w)
pal=piece(zk,0.0); pw=pal[1]-pal[0]
print('tips z index..pinky',np.round(tips,4).tolist(),'webs z',np.round(webs,4).tolist())
print('palm at the knuckles\' line z -0.072: from',round(pal[0],4),'to',round(pal[1],4),'width',round(pw*1000,1),'mm')
mw=(webs[0]+webs[1])/2
print('middle finger: knuckle to tip',round((zk-tips[1])*1000,1),'mm; web to tip',round((mw-tips[1])*1000,1),'mm; web lies',round((zk-mw)*1000,1),'mm past the knuckle')
print('RATIO web-to-tip over palm width',round((mw-tips[1])/pw,3),'; knuckle-to-tip over palm width',round((zk-tips[1])/pw,3))
names=['index','middle','ring','pinky']
for i,x in enumerate(fx):
    z=(tips[i]+zk)/2; c=piece(z,x); wl=[w for w in (webs[i-1] if i>0 else None, webs[i] if i<3 else None) if w is not None]; seen=np.mean(wl)-tips[i]
    print(' ',names[i],'web to tip',round(seen*1000,1),'mm; width at mid',round((c[1]-c[0])*1000,1) if c else None,'mm; length over width',round(seen/(c[1]-c[0]),2) if c else None)
