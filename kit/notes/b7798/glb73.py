# 45.528 entry 27: the whiskey bottle's cut through its middle (|z| under 1 mm). Writes nothing but its print.
import json,struct
import numpy as np
b=open('/tmp/b7838/props.film.copy.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin0=20+n+8
nd=[x for x in j['nodes'] if x.get('name')=='table.thing.whiskey-bottle'][0]; p=j['meshes'][nd['mesh']]['primitives'][0]
a=j['accessors'][p['attributes']['POSITION']]; v=j['bufferViews'][a['bufferView']]; off=bin0+v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or 12
P=np.array([struct.unpack_from('<3f',b,off+r*st) for r in range(a['count'])])*1000; h=P[:,1]-P[:,1].min()
m=np.abs(P[:,2])<1.0; rings=sorted(set((round(float(x),1),round(float(abs(c)),1)) for x,c in zip(h[m],P[m,0])))
print('points',len(P),'in the cut',int(m.sum()),'separate (height, |x|):',len(rings))
for x,c in rings[:40]: print(f"  {x:7.1f} up: {c:6.1f}")
