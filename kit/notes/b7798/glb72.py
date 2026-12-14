# 45.526 entry 25: the rings of the whiskey's glass and bottle in the film copy. Writes nothing but its print.
import json,struct
import numpy as np
b=open('/tmp/b7838/props.film.copy.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin0=20+n+8
def prim(p):
    a=j['accessors'][p['attributes']['POSITION']]; v=j['bufferViews'][a['bufferView']]
    off=bin0+v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or 12
    return np.array([struct.unpack_from('<3f',b,off+r*st) for r in range(a['count'])])*1000
for name in ('table.thing.whiskey-glass','table.thing.whiskey-bottle'):
    nd=[x for x in j['nodes'] if x.get('name')==name][0]; m=j['meshes'][nd['mesh']]
    print(name,'primitives',len(m['primitives']),'materials',[j['materials'][p['material']]['name'] for p in m['primitives']])
    for k,p in enumerate(m['primitives']):
        P=prim(p); h=P[:,1]-min(prim(q)[:,1].min() for q in m['primitives'])
        if 'glass' in name:
            r=np.hypot(P[:,0],P[:,2]); rings=sorted(set((round(float(a),1),round(float(c),1)) for a,c in zip(h,r)))
        else:
            rings=sorted(set((round(float(a),1),round(float(abs(c)),1)) for a,c in zip(h,P[:,0])))
            best={}
            for a,c in rings: best[a]=max(best.get(a,0),c)
            rings=sorted(best.items())
        print('  primitive',k,'points',len(P),'rings',len(rings)); 
        for a,c in rings[:40]: print(f"    {a:7.1f} up: {c:6.1f}")
