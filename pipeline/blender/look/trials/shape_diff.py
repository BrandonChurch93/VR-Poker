"""What a trial changes against B (head_builder_twelve): the points moved at rest, every shape that differs and by how much, record.json's carry_floor.
   python3 pipeline/blender/look/trials/shape_diff.py <tag> ...   (dumps out/work/h10/B.npz and out/work/h10/<tag>.npz from tb.sh with STILLS=none)"""
import numpy as np, json, sys
B=np.load('out/work/h10/B.npz'); Bs=np.load('out/work/h10/B.npz.shapes.npz')
print('files', B.files, 'shapes', len(Bs.files))
after=B['after']
for t in sys.argv[1:]:
    V=np.load(f'out/work/h10/{t}.npz'); Vs=np.load(f'out/work/h10/{t}.npz.shapes.npz')
    print(t,'rest points moved:', int((np.abs(V['after']-B['after']).max(axis=-1)>0).sum()), 'of', len(after))
    for n in Bs.files:
        if Vs[n].shape!=Bs[n].shape: print('  shape differs',n); continue
        d=np.abs(Vs[n]-Bs[n]); mv=d.max(axis=-1)>1e-9
        if mv.any():
            idx=np.where(mv)[0]; x=after[idx,0]
            dd=np.linalg.norm(Vs[n][idx]-Bs[n][idx],axis=1)*1000
            print('  %s: %d points, most %.2f mm, x from %.1f to %.1f mm, z %.1f to %.1f, y %.1f to %.1f'%(n,len(idx),dd.max(),x.min()*1000,x.max()*1000,after[idx,2].min()*1000,after[idx,2].max()*1000,after[idx,1].min()*1000,after[idx,1].max()*1000))
    r=json.load(open(f'out/work/h10/{t}/record.json')); print('  carry_floor', r.get('carry_floor'))
