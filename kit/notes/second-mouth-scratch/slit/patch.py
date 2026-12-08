import sys,json,struct,numpy as np
sys.path.insert(0,'/tmp/slit'); import glb
src,dst,what=sys.argv[1:4]
b=bytearray(open(src,'rb').read()); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(bytes(b[20:20+n])); o=20+n+8
def view(i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; dt=np.dtype(glb.CT[a['componentType']]); nc=glb.NC[a['type']]
    assert not bv.get('byteStride') or bv['byteStride']==dt.itemsize*nc
    off=o+bv.get('byteOffset',0)+a.get('byteOffset',0); return a,dt,nc,off
for nd in j['nodes']:
    if nd.get('name')=='teeth_upper' and 'mesh' in nd:
        p=j['meshes'][nd['mesh']]['primitives'][0]; A=p['attributes']
        if 'colour' in what:
            a,dt,nc,off=view(A['COLOR_0']); arr=np.frombuffer(bytes(b[off:off+a['count']*nc*dt.itemsize]),dt).reshape(-1,nc).copy()
            f=arr.astype(float)/(np.iinfo(dt).max if a.get('normalized') else 1.0); lum=0.2126*f[:,0]+0.7152*f[:,1]+0.0722*f[:,2]
            pale=f[lum>0.8*lum.max()].mean(0); f[:]=pale
            arr[:]=(f*(np.iinfo(dt).max if a.get('normalized') else 1.0)).astype(dt); b[off:off+arr.nbytes]=arr.tobytes(); print('colour: all',a['count'],'points set to',pale.round(3), dt, a.get('normalized'))
        if 'normal' in what:
            a,dt,nc,off=view(A['NORMAL']); arr=np.frombuffer(bytes(b[off:off+a['count']*nc*dt.itemsize]),dt).reshape(-1,nc).copy()
            f=arr.astype(float); m=f[f[:,2]>0.5].mean(0); m/=np.linalg.norm(m); arr[:]=m.astype(dt) if dt==np.float32 else arr; b[off:off+arr.nbytes]=arr.tobytes(); print('normal: all',a['count'],'points set to',m.round(3), dt)
            for t in p.get('targets',[]):
                if 'NORMAL' in t:
                    a,dt,nc,off=view(t['NORMAL']); z=np.zeros((a['count'],nc),dt); b[off:off+z.nbytes]=z.tobytes(); print(' a target normal delta zeroed')
open(dst,'wb').write(b)
