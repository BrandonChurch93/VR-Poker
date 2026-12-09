import sys, json, struct, numpy as np
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A
def pick(path):
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin0=20+n+8
    nd=[x for x in j['nodes'] if x.get('name')=='toothpick'][0]; pr=j['meshes'][nd['mesh']]['primitives'][0]; ac=j['accessors'][pr['attributes']['POSITION']]; bv=j['bufferViews'][ac['bufferView']]
    off=bin0+bv.get('byteOffset',0)+ac.get('byteOffset',0); st=bv.get('byteStride',12); P=np.array([struct.unpack_from('<3f',b,off+i*st) for i in range(ac['count'])])
    hd=[x for x in j['nodes'] if x.get('name')=='head'][0]
    return nd, P, hd, j
for tier in ('film','rough'):
    f='/tmp/vh/fl/sh/s/vince-head.%s.glb'%tier; nd,P,hd,j=pick(f); g=LT.load(f)
    print(tier,'toothpick node', {k:nd.get(k) for k in ('translation','rotation','scale')}, 'head node',{k:hd.get(k) for k in ('translation','rotation','scale')}, 'children of head', hd.get('children'), 'pick pts',len(P))
    def quat(q,v):
        x,y,z,w=q; u=np.array([x,y,z]); return v+2*np.cross(u,np.cross(u,v)+w*v)
    R=nd.get('rotation',[0,0,0,1]); S=np.array(nd.get('scale',[1,1,1])); T0=np.array(nd.get('translation',[0,0,0]))
    skin=(g['part'][g['tri']]==0).all(1); tri=g['tri'][skin]
    for nm,wj in (('rest',None),('laugh','/dev/shm/vh/w.laugh.json'),('far','/dev/shm/vh/w.far.json')):
        sh=json.load(open(wj))['shapes'] if wj else {}
        ride=np.zeros(3)
        for k,v in sh.items():
            if k in nd['extras']['rideM']: ride+=v*np.array(nd['extras']['rideM'][k])
        Pw=quat(R,P*S)+T0+ride; Q=A.lay(g,sh)
        # axis of the pick
        c=Pw.mean(0); u,s,vt=np.linalg.svd(Pw-c); ax=vt[0]; t=(Pw-c)@ax; e0=Pw[t<t.min()+1e-4].mean(0); e1=Pw[t>t.max()-1e-4].mean(0)
        r0=np.linalg.norm((Pw[t<t.min()+0.003]-c)-np.outer((Pw[t<t.min()+0.003]-c)@ax,ax),axis=1).max(); r1=np.linalg.norm((Pw[t>t.max()-0.003]-c)-np.outer((Pw[t>t.max()-0.003]-c)@ax,ax),axis=1).max()
        blunt,sharp=(e0,e1) if r0>r1 else (e1,e0)
        # nearest skin point to the blunt end and whether the blunt end lies inside the head (behind the skin): nearest skin tri centre + normal
        ctr=Q[tri].mean(1); nrm=np.cross(Q[tri[:,1]]-Q[tri[:,0]],Q[tri[:,2]]-Q[tri[:,0]]); nrm/=np.maximum(np.linalg.norm(nrm,axis=1,keepdims=True),1e-12)
        d=np.linalg.norm(ctr-blunt,axis=1); k=d.argmin(); side=(blunt-ctr[k])@nrm[k]
        allp=np.linalg.norm(Q[:,None,:]-np.array([blunt])[None],axis=2).min()
        # how much of the pick's length lies before the skin: points of the pick whose nearest skin tri sees them from the front
        print(' %s %s: ride %.1f mm; blunt end %s, sharp end %s, length %.1f mm; blunt end to the nearest point of the head %.1f mm, to the nearest skin triangle centre %.1f mm, on its %s side by %.1f mm (part of nearest point %d)'%(tier,nm,np.linalg.norm(ride)*1000,np.round(blunt,4),np.round(sharp,4),np.linalg.norm(blunt-sharp)*1000,allp*1000,d[k]*1000,'front' if side>0 else 'back',abs(side)*1000,g['part'][np.linalg.norm(Q-blunt,axis=1).argmin()]))
