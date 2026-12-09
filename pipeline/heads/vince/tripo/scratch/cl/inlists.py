# scratch: which shapes' own lists hold the points the step changes (p against c)
import sys, json, struct, numpy as np
DT={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4'}
def lists(src):
    raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
    head=[n for n in g['nodes'] if n.get('name')=='head'][0]; mesh=g['meshes'][head['mesh']]; pr=mesh['primitives'][0]; names=list(mesh['extras']['targetNames']); out={}
    for nm,t in zip(names,pr['targets']):
        ac=g['accessors'][t['POSITION']]
        if 'sparse' in ac and 'bufferView' not in ac:
            sp=ac['sparse']; bi=g['bufferViews'][sp['indices']['bufferView']]; ix=np.frombuffer(raw,DT[sp['indices']['componentType']],sp['count'],b0+bi.get('byteOffset',0)+sp['indices'].get('byteOffset',0)).astype(int)
            bv=g['bufferViews'][sp['values']['bufferView']]; val=np.frombuffer(raw,'<f4',sp['count']*3,b0+bv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(-1,3)
            out[nm]=(ix,val)
        else: out[nm]=None
    return out, g['accessors'][pr['attributes']['POSITION']]['count']
for tier in ('film','rough'):
    A,n=lists('/tmp/vh/fl/sh/m3/vince-head.%s.glb'%tier); B,_=lists('/tmp/vh/fl/sh/p/vince-head.%s.glb'%tier)
    ch=np.zeros(n,bool); ia,va=A['jawOpen']; ib,vb=B['jawOpen']; ch[ia[(va!=vb).any(1)]]=True
    print(tier,'the step changes',int(ch.sum()),'points; shapes that are dense lists:',[k for k,v in A.items() if v is None])
    for nm in ('mouthSmileLeft','mouthSmileRight','mouthUpperUpLeft','mouthUpperUpRight','mouthLowerDownLeft','mouthLowerDownRight','jawOpen','cheekSquintLeft','cheekSquintRight','mouthStretchLeft','mouthStretchRight'):
        if A.get(nm) is None: print('   ',nm,'none or dense'); continue
        ix,val=A[nm]; m=np.zeros(n,bool); m[ix]=True; print('    %-20s list %5d points; holds %3d of the step\'s %d'%(nm,len(ix),int((m&ch).sum()),int(ch.sum())))
    L=np.zeros(n,bool); L[A['mouthSmileLeft'][0]]=True; R=np.zeros(n,bool); R[A['mouthSmileRight'][0]]=True; print('    in the left smile or the right smile:',int(((L|R)&ch).sum()),'in both:',int((L&R&ch).sum()),'in neither:',int((~(L|R)&ch).sum()))
