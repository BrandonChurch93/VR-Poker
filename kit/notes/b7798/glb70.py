# 45.498 entry 19: the film props' copy: skins, morph targets, animations, materials' keys. Writes nothing but its print.
import json,struct,collections
b=open('/tmp/b7838/props.film.copy.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n])
print('top keys:',sorted(j.keys()))
print('nodes',len(j.get('nodes',[])),'meshes',len(j.get('meshes',[])),'materials',len(j.get('materials',[])))
print('skins',len(j.get('skins',[])),'; nodes with a skin',sum('skin' in x for x in j['nodes']),'; animations',len(j.get('animations',[])))
print('meshes with targets',sum(any('targets' in p for p in m['primitives']) for m in j['meshes']),'; meshes with weights',sum('weights' in m for m in j['meshes']))
at=collections.Counter(a for m in j['meshes'] for p in m['primitives'] for a in p['attributes']); print('attributes:',dict(at))
mk=collections.Counter(k for m in j.get('materials',[]) for k in m); print('materials\' keys:',dict(mk))
print('extensions used:',j.get('extensionsUsed'),'; required:',j.get('extensionsRequired'))
print('nodes with scale',sum('scale' in x for x in j['nodes']),'rotation',sum('rotation' in x for x in j['nodes']),'translation',sum('translation' in x for x in j['nodes']),'matrix',sum('matrix' in x for x in j['nodes']))
