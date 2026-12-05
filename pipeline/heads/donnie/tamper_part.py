# tamper_part.py <in.glb> <out.glb> <part number>: write a copy in which every point of that part says it is skin (0) in _PART.
# Used once to show that head.test.mjs fails when a part goes missing from the rough file; never run on a shipped file in place.
import sys, json, struct, numpy as np
src,dst,part=sys.argv[1],sys.argv[2],int(sys.argv[3])
b=bytearray(open(src,'rb').read())
jl=struct.unpack_from('<I',b,12)[0]; j=json.loads(bytes(b[20:20+jl])); bo=20+jl+8
n=0
for nd in j['nodes']:
    if 'mesh' not in nd: continue
    for pr in j['meshes'][nd['mesh']]['primitives']:
        if '_PART' not in pr['attributes']: continue
        a=j['accessors'][pr['attributes']['_PART']]; bv=j['bufferViews'][a['bufferView']]
        assert a['componentType']==5126 and 'byteStride' not in bv
        off=bo+bv.get('byteOffset',0)+a.get('byteOffset',0)
        v=np.frombuffer(bytes(b[off:off+4*a['count']]),'<f4').copy(); m=v==part; n+=int(m.sum()); v[m]=0
        b[off:off+4*a['count']]=v.tobytes()
open(dst,'wb').write(b); print('points of part',part,'now saying skin:',n)
