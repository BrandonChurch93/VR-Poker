"""bake.py <in glb> <out glb> : a scratch copy with each eyeball node's rest rotation turned into its points (the same ball at the same place in space, the node left without a rotation), for a reader that drops node rotations"""
import sys, json, struct, numpy as np
b=bytearray(open(sys.argv[1],'rb').read()); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(bytes(b[20:20+n])); o0=20+n+8
def q2m(q):
    x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
done=set()
for nd in g['nodes']:
    if nd.get('name') in ('eyeball_L','eyeball_R') and 'rotation' in nd:
        R=q2m(nd.pop('rotation'))
        for pr in g['meshes'][nd['mesh']]['primitives']:
            assert not pr.get('targets')
            for k in ('POSITION','NORMAL'):
                i=pr['attributes'].get(k)
                if i is None or i in done: continue
                done.add(i); a=g['accessors'][i]; bv=g['bufferViews'][a['bufferView']]; assert a['componentType']==5126 and 'byteStride' not in bv and 'sparse' not in a
                off=o0+bv.get('byteOffset',0)+a.get('byteOffset',0); v=np.frombuffer(bytes(b[off:off+a['count']*12]),dtype='<f4').reshape(-1,3).astype(float)@R.T
                b[off:off+a['count']*12]=v.astype('<f4').tobytes()
                if k=='POSITION': a['min']=[float(x) for x in v.astype('f4').min(0)]; a['max']=[float(x) for x in v.astype('f4').max(0)]
js=json.dumps(g,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
out=bytearray(b[:12])+struct.pack('<I',len(js))+b'JSON'+js+b[20+n:]
out[8:12]=struct.pack('<I',len(out)); open(sys.argv[2],'wb').write(out)
