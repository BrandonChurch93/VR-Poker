# ridge2.py <glb>: his right cheek under the eye (the side the seat sees): how fast the stored normals turn across the band where the lamp's cut-off line lies
import sys, json, struct, numpy as np
from scipy.spatial import cKDTree
f=open(sys.argv[1],'rb').read()
jl=struct.unpack('<I',f[12:16])[0]; J=json.loads(f[20:20+jl]); B=f[20+jl+8:]
def acc(i):
    a=J['accessors'][i]; n={'SCALAR':1,'VEC3':3}[a['type']]; dt={5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]; bv=J['bufferViews'][a['bufferView']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(B,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n)
m={'primitives':[p for mm in J['meshes'] for p in mm['primitives'] if 'NORMAL' in p['attributes']]}
out=[]
for p in m['primitives']:
    mat=J['materials'][p['material']]['name']
    if 'head' not in mat and 'skin' not in mat: print('skip', mat); continue
    P=acc(p['attributes']['POSITION']).astype(float); N=acc(p['attributes']['NORMAL']).astype(float)
    for lo,hi,nm in ((-0.030,-0.014,'band 14..30 mm under the eye'),(-0.050,-0.030,'band 30..50 mm under the eye')):
        k=(P[:,0]>-0.095)&(P[:,0]<-0.03)&(P[:,1]>lo)&(P[:,1]<hi)&(P[:,2]>-0.02)&(N[:,2]+(-N[:,0])>0.2)
        Q=P[k]; M=N[k]; t=cKDTree(Q)
        for r in (0.003,0.006):
            pr=t.query_pairs(r,output_type='ndarray')
            ang=np.degrees(np.arccos(np.clip((M[pr[:,0]]*M[pr[:,1]]).sum(1),-1,1)))
            print(f'{nm}: {k.sum()} points; pairs within {r*1000:.0f} mm: {len(pr)}; angle between their normals: median {np.median(ang):.1f}, 90th {np.percentile(ang,90):.1f}, 99th {np.percentile(ang,99):.1f}, most {ang.max():.1f} deg')
