# SCRATCH B4379 (2): sal.action.fold.1 in the two tiers' body files, channel by channel.
import json, struct, sys, numpy as np
def glb(p):
    b=open(p,'rb').read(); assert b[:4]==b'glTF'
    o=12; jl,_=struct.unpack('<II',b[o:o+8]); j=json.loads(b[o+8:o+8+jl]); o+=8+jl; bl,_=struct.unpack('<II',b[o:o+8]); bn=b[o+8:o+8+bl]
    return j,bn
CT={5126:('<f4',4),5123:('<u2',2),5125:('<u4',4),5121:('u1',1),5120:('i1',1),5122:('<i2',2)}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,bn,i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; dt,sz=CT[a['componentType']]; n=NC[a['type']]
    off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0)
    if st and st!=sz*n: return np.array([np.frombuffer(bn,dt,n,off+k*st) for k in range(a['count'])])
    return np.frombuffer(bn,dt,a['count']*n,off).reshape(a['count'],n) if n>1 else np.frombuffer(bn,dt,a['count'],off)
def clip(p,name):
    j,bn=glb(p); an=[a for a in j['animations'] if a['name']==name][0]; out={}
    for c in an['channels']:
        s=an['samplers'][c['sampler']]; nm=j['nodes'][c['target']['node']].get('name'); out[(nm,c['target']['path'])]=(acc(j,bn,s['input']).copy(),acc(j,bn,s['output']).copy(),s.get('interpolation','LINEAR'))
    return out,j
name=sys.argv[1] if len(sys.argv)>1 else 'sal.action.fold.1'
F,jf=clip('public/assets/men/sal-body.film.glb',name); R,jr=clip('public/assets/men/sal-body.rough.glb',name)
print(name,': film channels',len(F),'rough channels',len(R),'; only film',sorted(set(F)-set(R))[:6],'only rough',sorted(set(R)-set(F))[:6])
same=0
for k in sorted(set(F)&set(R)):
    tf,vf,_=F[k]; tr,vr,_=R[k]
    if tf.shape!=tr.shape or vf.shape!=vr.shape: print(k,'shapes differ',tf.shape,tr.shape,vf.shape,vr.shape); continue
    if np.array_equal(tf,tr) and np.array_equal(vf,vr): same+=1; continue
    d=np.abs(vf-vr); steps=np.nonzero(d.reshape(len(tf),-1).max(1)>0)[0]
    if k[1]=='rotation':
        dot=np.abs((vf*vr).sum(1)).clip(0,1); ang=np.degrees(2*np.arccos(dot)); extra=f'angle between the two, most {ang.max():.3f} deg at step {int(ang.argmax())}'
    else: extra=f'most {d.max():.6f}'
    print(k,'times equal',np.array_equal(tf,tr),'; steps that differ',len(steps),'of',len(tf),'from',int(steps.min()),'to',int(steps.max()),';',extra)
print('channels the same number for number:',same,'of',len(set(F)&set(R)))
k=('hand_L','rotation')
if k in F: print('steps',len(F[k][0]),'times',F[k][0][:3],'...',F[k][0][-1])
# the rest pose of the left arm's chain in both files
for j,t in ((jf,'film'),(jr,'rough')):
    for n in j['nodes']:
        if n.get('name') in ('upper_arm_L','forearm_L','hand_L','sal_hold_L','shoulder_L'): print(t,n['name'],'t',[round(x,6) for x in n.get('translation',[])],'r',[round(x,6) for x in n.get('rotation',[])],'s',n.get('scale'))
