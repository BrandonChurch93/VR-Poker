#!/usr/bin/env python3
# SCRATCH gum.py <a.glb> <b.glb>: every node with points, a against b at rest: how many points stand over 5 mm apart, the farthest, and where it stands in each
import sys, json, struct, numpy as np
def rd(p):
    d=open(p,'rb').read(); jl=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+jl]); b=d[20+jl+8:]; out={}
    for n in j['nodes']:
        if 'mesh' not in n: continue
        ps=[]
        for pr in j['meshes'][n['mesh']]['primitives']:
            a=j['accessors'][pr['attributes']['POSITION']]; bv=j['bufferViews'][a['bufferView']]; o=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',12)
            raw=np.frombuffer(b,dtype=np.uint8,count=(a['count']-1)*st+12,offset=o)
            ps.append(np.lib.stride_tricks.as_strided(raw,shape=(a['count'],12),strides=(st,1)).copy().view('<f4').reshape(-1,3))
        out[n.get('name','?')]=np.concatenate(ps)
    return out
A=rd(sys.argv[1]); B=rd(sys.argv[2])
for k in A:
    if k not in B or len(A[k])!=len(B[k]): print(k,len(A[k]),'points; b holds',len(B.get(k,[])),'- not compared'); continue
    d=np.linalg.norm(B[k]-A[k],axis=1)*1000; i=int(d.argmax())
    print('%s: %d points; moved over 0.05 mm %d, over 5 mm %d, over 10 mm %d; farthest %.2f mm: point %d from (%.1f, %.1f, %.1f) to (%.1f, %.1f, %.1f) mm'%(k,len(d),(d>0.05).sum(),(d>5).sum(),(d>10).sum(),d[i],i,*(A[k][i]*1000),*(B[k][i]*1000)))
    if (d>5).sum() and (d>5).sum()<40:
        for q in np.nonzero(d>5)[0]: print('     point %d: %.1f mm, from (%.1f, %.1f, %.1f) to (%.1f, %.1f, %.1f)'%(q,d[q],*(A[k][q]*1000),*(B[k][q]*1000)))
