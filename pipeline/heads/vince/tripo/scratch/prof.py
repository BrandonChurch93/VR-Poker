# prof.py <glb> [x mm ...]: the skin's depth (mm forward of the eyeball's middle) down vertical lines through the eye region, from triangles (ray straight back from the front)
import sys, json, struct, numpy as np
f=open(sys.argv[1],'rb').read()
jl=struct.unpack('<I',f[12:16])[0]; J=json.loads(f[20:20+jl]); B=f[20+jl+8:]
def acc(i):
    a=J['accessors'][i]; n={'SCALAR':1,'VEC3':3}[a['type']]; dt={5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]; bv=J['bufferViews'][a['bufferView']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(B,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n)
tris=[]; eye=None
for n in J['nodes']:
    if 'mesh' not in n: continue
    for p in J['meshes'][n['mesh']]['primitives']:
        mat=J['materials'][p['material']]['name']
        P=acc(p['attributes']['POSITION']).astype(float)+np.array(n.get('translation',[0,0,0]))
        if mat in ('clay_head','clay_brow'):
            I=acc(p['indices']).reshape(-1,3); tris.append((mat,P[I]))
        if mat=='clay_eye' and P[:,0].mean()<0: eye=(P.mean(0), (P.max(0)-P.min(0))/2)
print('his right eyeball middle, half sizes (mm):', (eye[0]*1000).round(1), (eye[1]*1000).round(1))
def hit(x,y):
    best=None
    for mat,T in tris:
        a,b,c=T[:,0],T[:,1],T[:,2]
        k=(np.minimum(np.minimum(a[:,0],b[:,0]),c[:,0])<=x)&(np.maximum(np.maximum(a[:,0],b[:,0]),c[:,0])>=x)&(np.minimum(np.minimum(a[:,1],b[:,1]),c[:,1])<=y)&(np.maximum(np.maximum(a[:,1],b[:,1]),c[:,1])>=y)
        for A,Bq,C in zip(a[k],b[k],c[k]):
            d=(Bq[1]-C[1])*(A[0]-C[0])+(C[0]-Bq[0])*(A[1]-C[1])
            if abs(d)<1e-14: continue
            u=((Bq[1]-C[1])*(x-C[0])+(C[0]-Bq[0])*(y-C[1]))/d; v=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/d; w=1-u-v
            if u>=-1e-9 and v>=-1e-9 and w>=-1e-9:
                z=u*A[2]+v*Bq[2]+w*C[2]
                if best is None or z>best[0]: best=(z,mat)
    return best
xs=[float(a) for a in sys.argv[2:]] or [-52]
for x in xs:
    row=[]
    for h in (range(60,-34,-3) if len(sys.argv)<9 else range(44,8,-1)):
        r=hit(eye[0][0]+ (x+52)/1000 if False else x/1000, eye[0][1]+h/1000)
        row.append('%d:%s%s'%(h, '%.1f'%((r[0]-eye[0][2])*1000) if r else '-', 'b' if r and r[1]=='clay_brow' else ''))
    print('x %+.0f mm, height over the eye middle : depth forward of it:'%x, ' '.join(row))
