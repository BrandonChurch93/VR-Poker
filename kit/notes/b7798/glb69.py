# 45.491 (b): the stack's and the card's mesh in the COPY /tmp/b7838/props.film.copy.glb: bounds, and the area from above (x, z) the triangles cover
# at 0.1 mm a pixel, against the bounds' rectangle. Nothing written.
import json,struct
import numpy as np
from PIL import Image,ImageDraw
b=open('/tmp/b7838/props.film.copy.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin0=20+n+8
CT={5121:('B',1),5123:('H',2),5125:('I',4),5126:('f',4)}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; c,sz=CT[a['componentType']]; k=NC[a['type']]
    off=bin0+v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or sz*k
    out=np.zeros((a['count'],k),dtype=np.float64 if c=='f' else np.int64)
    for r in range(a['count']): out[r]=struct.unpack_from('<'+c*k,b,off+r*st)
    return out
for name in ('table.thing.banded-stack','table.thing.cards'):
    nd=[x for x in j['nodes'] if x.get('name')==name][0]; m=j['meshes'][nd['mesh']]
    P=[];T=[]
    for p in m['primitives']:
        pos=acc(p['attributes']['POSITION'])*1000; idx=acc(p['indices']).reshape(-1,3).astype(int) if 'indices' in p else np.arange(len(pos)).reshape(-1,3)
        T+=[(pos[t][:,[0,2]]) for t in idx]; P.append(pos)
    P=np.vstack(P); mn=P.min(0); mx=P.max(0); S=10
    w=int(round((mx[0]-mn[0])*S))+4; h=int(round((mx[2]-mn[2])*S))+4; im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im)
    for t in T: d.polygon([((x-mn[0])*S+2,(z-mn[2])*S+2) for x,z in t],fill=255)
    cov=(np.asarray(im)>0).sum()/S/S; rect=(mx[0]-mn[0])*(mx[2]-mn[2])
    print(f"{name}: node scale {nd.get('scale')} turn {nd.get('rotation')}; primitives {len(m['primitives'])}; points {len(P)}; triangles {len(T)}; bounds mm {np.round(mx-mn,2).tolist()} (least {np.round(mn,2).tolist()}, most {np.round(mx,2).tolist()}); from above: covered {cov:.1f} mm2 of the rectangle's {rect:.1f} = {100*cov/rect:.1f} in 100")
