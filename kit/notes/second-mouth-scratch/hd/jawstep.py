#!/usr/bin/env python3
# jawstep.py <glb> [shape]: per eighth of teeth_lower's width, the y-step (mm) of the row's top points in the shape (default jawOpen)
import json,struct,sys,numpy as np
b=open(sys.argv[1],'rb').read(); shape=sys.argv[2] if len(sys.argv)>2 else 'jawOpen'
jl=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+jl]); bin_=b[20+jl+8:]
def acc(i):
    a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; n={'VEC3':3,'SCALAR':1,'VEC2':2,'VEC4':4}[a['type']]
    off=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or 4*n
    raw=np.frombuffer(bin_,dtype=np.uint8,count=st*(a['count']-1)+4*n,offset=off)
    out=np.zeros((a['count'],n),np.float32)
    for k in range(a['count']): out[k]=np.frombuffer(raw[k*st:k*st+4*n].tobytes(),np.float32)
    if 'sparse' in a: raise SystemExit('sparse')
    return out
nd=[n for n in g['nodes'] if n.get('name')=='teeth_lower'][0]; m=g['meshes'][nd['mesh']]
names=m.get('extras',{}).get('targetNames'); p=m['primitives'][0]
P0=acc(p['attributes']['POSITION'])*1000; d=acc(p['targets'][names.index(shape)]['POSITION'])*1000
x=P0[:,0]; lo,hi=x.min(),x.max(); w=(hi-lo)/8
print(f"{sys.argv[1].split('/')[-1]} {shape}: {len(x)} points, x {lo:.1f}..{hi:.1f} mm (-x his right)")
for e in range(8):
    s=(x>=lo+e*w)&(x<=lo+(e+1)*w+1e-6); 
    if not s.any(): continue
    ytop=P0[s,1].max(); t=s&(P0[:,1]>=ytop-3.0)
    print(f"  eighth {e+1}: {t.sum():3d} top points, y-step {d[t,1].min():6.1f} .. {d[t,1].max():6.1f} mm, z-step {d[t,2].min():6.1f} .. {d[t,2].max():6.1f}")
