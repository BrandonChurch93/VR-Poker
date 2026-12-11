# BY FILE alone: the rough right hand's cloth (the part cuff), ring by ring in the model's own frame at rest,
# beside the round body the sum's six balls make at the same place along the sleeve. Nothing is posed.
import json,struct,math
import numpy as np
b=open('public/models/hands/right-hand.rough.glb','rb').read()
jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bin0=20+jl+8
def acc(i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]
    n={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]; dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]
    off=bin0+bv.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(b,dt,a['count']*n,off).reshape(-1,n)
BALLS=[(0.04,0.04635),(0.08,0.04893),(0.12,0.0479),(0.16,0.05298),(0.2,0.05316),(0.24,0.0541)]
def body(a):
    r=[math.sqrt(R*R-(a-d)**2) for d,R in BALLS if abs(a-d)<R]
    return max(r)*1000 if r else None
done=False
for m in j['meshes']:
    for p in m['primitives']:
        at=p['attributes']
        if '_PART' not in at or done: continue
        done=True
        P=acc(at['POSITION']); part=np.round(acc(at['_PART'])[:,0]); Q=P[part==1]
        o=np.argsort(Q[:,2]); Q=Q[o]; cuts=[0]+[i+1 for i in range(len(Q)-1) if Q[i+1,2]-Q[i,2]>0.003]+[len(Q)]
        print('primitives with parts: the first read; cloth points',len(Q))
        print('| ring | mm along | half wide (x) | half deep (y) | farthest from the axis | the balls round body there | body less half wide | body less half deep |')
        print('|---|---|---|---|---|---|---|---|')
        for r in range(len(cuts)-1):
            R=Q[cuts[r]:cuts[r+1]]; a=float(R[:,2].mean())
            hw=(R[:,0].max()-R[:,0].min())*500; hd=(R[:,1].max()-R[:,1].min())*500; fa=1000*np.hypot(R[:,0],R[:,1]).max(); bd=body(a)
            lo,hi=R[:,2].min()*1000,R[:,2].max()*1000
            print('| %d | %s | %.2f | %.2f | %.2f | %s | %s | %s |'%(r+1,('%.2f'%lo) if hi-lo<0.01 else '%.2f to %.2f'%(lo,hi),hw,hd,fa,'%.2f'%bd if bd else 'NO BALL',('%+.2f'%(bd-hw)) if bd else '-',('%+.2f'%(bd-hd)) if bd else '-'))
ends=[(d-R,d+R) for d,R in BALLS]
print('the balls reach along the sleeve from %.2f to %.2f mm'%(min(e[0] for e in ends)*1000,max(e[1] for e in ends)*1000))
