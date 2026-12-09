# SCRATCH glbfull.py: the head's primitive of a glb with its rest places, shape steps and names (a fitted head: the one with _PART; an unfitted one: the largest primitive)
import json, struct, numpy as np
def load(path):
    b=open(path,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; G=json.loads(b[20:20+n]); bin0=20+n+8
    CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=G['accessors'][i]; nc=NC[a['type']]; ty=CT[a['componentType']]
        if 'bufferView' not in a: out=np.zeros((a['count'],nc))
        else:
            bv=G['bufferViews'][a['bufferView']]; off=bin0+bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride'); sz=nc*np.dtype(ty).itemsize
            if st and st!=sz: out=np.frombuffer(b,np.uint8,(a['count']-1)*st+sz,off); out=np.lib.stride_tricks.as_strided(out,(a['count'],sz),(st,1)).copy().view(ty).reshape(a['count'],nc).astype(float)
            else: out=np.frombuffer(b,ty,a['count']*nc,off).reshape(a['count'],nc).astype(float)
        if a.get('normalized'): out=out/{5120:127,5121:255,5122:32767,5123:65535}[a['componentType']]
        if 'sparse' in a:
            s=a['sparse']; iv=G['bufferViews'][s['indices']['bufferView']]; idx=np.frombuffer(b,CT[s['indices']['componentType']],s['count'],bin0+iv.get('byteOffset',0)+s['indices'].get('byteOffset',0))
            vv=G['bufferViews'][s['values']['bufferView']]; val=np.frombuffer(b,ty,s['count']*nc,bin0+vv.get('byteOffset',0)+s['values'].get('byteOffset',0)).reshape(-1,nc); out=out.copy(); out[idx]=val
        return out
    best=None
    for m in G['meshes']:
        for p in m['primitives']:
            c=G['accessors'][p['attributes']['POSITION']]['count']; key=(1 if '_PART' in p['attributes'] else 0, c)
            if best is None or key>best[0]: best=(key,m,p)
    _,m,p=best; names=m.get('extras',{}).get('targetNames') or [str(i) for i in range(len(p.get('targets',[])))]
    return dict(mesh=m.get('name'), P=acc(p['attributes']['POSITION']), T=[acc(t['POSITION']) for t in p.get('targets',[])], names=names)
