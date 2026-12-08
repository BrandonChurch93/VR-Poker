# twins.py <glb> <row,row> ...: for each pair of triangle rows of the head's draw: the points they share by index, and the
# points that stand in the same place under different indices (twins), with their _PART and what else differs
import sys, json, struct, numpy as np
exec(open('/tmp/mi/liprim_parts.py').read().split("for m in g['meshes']")[0])
for m in g['meshes']:
    tn=m.get('extras',{}).get('targetNames',[])
    if 'jawOpen' not in tn: continue
    for p in m['primitives']:
        if '_PART' not in p['attributes']: continue
        pos=acc(p['attributes']['POSITION']).astype(float); T=acc(p['indices']).reshape(-1,3).astype(int); part=acc(p['attributes']['_PART']).reshape(-1).astype(int)
        nor=acc(p['attributes']['NORMAL']).astype(float); uv=acc(p['attributes']['TEXCOORD_0']).astype(float); col=acc(p['attributes']['COLOR_0']).astype(float) if 'COLOR_0' in p['attributes'] else None
        tg=[acc(t['POSITION']).astype(float) for t in p['targets']]
        print('draw',m.get('name'),'triangles',len(T),'points',len(pos))
        for pr in sys.argv[2:]:
            a,b_=[int(v) for v in pr.split(',')]
            A,B=T[a],T[b_]
            print(f'rows {a} {A.tolist()} parts {part[A].tolist()} | {b_} {B.tolist()} parts {part[B].tolist()}')
            print('   shared by index:',sorted(set(A)&set(B)))
            for i in A:
                for j in B:
                    if i!=j and np.linalg.norm(pos[i]-pos[j])<1e-6:
                        ds=max(np.abs(t[i]-t[j]).max() for t in tg)*1000
                        ang=np.degrees(np.arccos(np.clip(nor[i]@nor[j],-1,1)))
                        print(f'   twins {i} and {j}: place apart {np.linalg.norm(pos[i]-pos[j])*1000:.4f} mm, largest shape step apart {ds:.4f} mm, normals {ang:.1f} deg apart, uv apart {np.abs(uv[i]-uv[j]).max():.4f}'+(f', colour apart {np.abs(col[i]-col[j]).max():.4f}' if col is not None else ''))
            for r,t in ((a,A),(b_,B)):
                e=[np.linalg.norm(pos[t[k]]-pos[t[(k+1)%3]])*1000 for k in range(3)]
                n=np.cross(pos[t[1]]-pos[t[0]],pos[t[2]]-pos[t[0]]); print(f'   row {r}: edges mm {np.round(e,2).tolist()}, area mm2 {np.linalg.norm(n)/2*1e6:.3f}, points at mm {np.round(pos[t]*1000,1).tolist()}')
