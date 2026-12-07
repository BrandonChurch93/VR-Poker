"""lower_row_off.py <in.glb> <out.glb> bind|pivot|noback|nodown : a trace tool (B2392 (3)), never part of a build; the lower row's shapes changed in place (teeth_lower's targets).
bind: every shape's step on the lower row set to 0 (the row stays where it rests). pivot: each shape's step set to the row's mean step (it is carried, not turned). noback: jawOpen's z step on the row set to 0. nodown: jawOpen's y step on the row set to 0."""
import sys, json, struct, numpy as np
src, out, mode = sys.argv[1:4]
d = bytearray(open(src,'rb').read())
jl = struct.unpack_from('<I', d, 12)[0]; g = json.loads(d[20:20+jl]); b0 = 20+jl+8
n = [x for x in g['nodes'] if x.get('name')=='teeth_lower'][0]; m = g['meshes'][n['mesh']]; names = m['extras']['targetNames']
for p in m['primitives']:
    for i,t in enumerate(p['targets']):
        a = g['accessors'][t['POSITION']]; assert 'sparse' not in a and a['componentType']==5126
        bv = g['bufferViews'][a['bufferView']]; assert not bv.get('byteStride') or bv['byteStride']==12
        o = b0 + bv.get('byteOffset',0) + a.get('byteOffset',0)
        v = np.frombuffer(bytes(d[o:o+a['count']*12]), '<f4').reshape(-1,3).copy()
        mean = v.mean(0)
        if names[i]=='jawOpen': print(mode, 'jawOpen step on the lower row mm: mean', np.round(mean*1000,2), 'x spread', round(float(v[:,0].min()*1000),2), round(float(v[:,0].max()*1000),2), 'z spread', round(float(v[:,2].min()*1000),2), round(float(v[:,2].max()*1000),2))
        if mode=='bind': v[:]=0
        elif mode=='pivot': v[:]=mean
        elif mode=='noback' and names[i]=='jawOpen': v[:,2]=0
        elif mode=='nodown' and names[i]=='jawOpen': v[:,1]=0
        d[o:o+a['count']*12] = v.astype('<f4').tobytes()
open(out,'wb').write(d)
