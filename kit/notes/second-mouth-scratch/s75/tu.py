#!/usr/bin/env python3
# SCRATCH tu.py <a.glb> <b.glb>: the teeth_upper node's rest points of two heads side by side: how far the points of b stand from a's, by axis, at the row's two ends
import sys, json, struct, numpy as np
def rd(p):
    d=open(p,'rb').read(); jl=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+jl]); b=d[20+jl+8:]
    n=[x for x in j['nodes'] if x.get('name')=='teeth_upper'][0]; out=[]
    for pr in j['meshes'][n['mesh']]['primitives']:
        a=j['accessors'][pr['attributes']['POSITION']]; bv=j['bufferViews'][a['bufferView']]; o=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',12)
        raw=np.frombuffer(b,dtype=np.uint8,count=(a['count']-1)*st+12,offset=o)
        out.append(np.stack([np.frombuffer(raw[i*st:i*st+12].tobytes(),'<f4') for i in range(a['count'])]))
    return np.concatenate(out), n
A,na=rd(sys.argv[1]); B,nb=rd(sys.argv[2])
print('points',len(A),len(B),'node',{k:v for k,v in na.items() if k in('translation','rotation','scale','matrix')})
print('a x %.2f to %.2f mm; b x %.2f to %.2f mm'%(A[:,0].min()*1000,A[:,0].max()*1000,B[:,0].min()*1000,B[:,0].max()*1000))
if len(A)==len(B):
    d=(B-A)*1000
    for nm,m in [('picture left end, x under -24 mm',A[:,0]<-0.024),('picture right end, x over 24 mm',A[:,0]>0.024),('middle, |x| under 10 mm',abs(A[:,0])<0.010)]:
        print('%s: %d points; moved across %.2f to %.2f (mean %.2f), up %.2f to %.2f (mean %.2f), front-back %.2f to %.2f (mean %.2f) mm'%(nm,m.sum(),d[m,0].min(),d[m,0].max(),d[m,0].mean(),d[m,1].min(),d[m,1].max(),d[m,1].mean(),d[m,2].min(),d[m,2].max(),d[m,2].mean()))
