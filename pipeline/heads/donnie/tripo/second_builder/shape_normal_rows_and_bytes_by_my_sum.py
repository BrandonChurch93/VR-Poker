#!/usr/bin/env python3
"""shape_normal_rows_and_bytes_by_my_sum.py (run from the folder above with PYTHONPATH=.; no words): B5546 (1), a READER by
files, no build. For the standing film, trial n1's film (in its copy) and the standing rough: how many shapes of the draw
`head` carry a NORMAL; and BY MY SUM what a NORMAL would add: a row is a skin point a shape moves whose surface that shape
alone at weight 1 turns by over 5 degrees (normals_into_shapes.py's rule as its words say it; that tool is not run), at 14
bytes a row (12 of the value, 2 of the index; the first builder's count). Said for the laugh's shapes, the blink's shapes and
all shapes, against the file's bytes and 10,000,000; and for the 7 points of the lips' band at which n1's off differs. The
JSON's own words for the new accessors are not summed. It changes nothing and judges nothing."""
import json, numpy as np, glbio, glbedit, os, sys
R=json.load(open('shape_normals_at_the_laugh_and_the_blink.json'))
pts=[3068,2996,2918,2995,2852,3149,3215]
ang=lambda u,v: np.degrees(np.arccos(np.clip((u*v).sum(1),-1,1)))
for tier,path in (('film','donnie-head.film.glb'),('n1film','/dev/shm/x/fold.n1/donnie-head.film.glb'),('rough','donnie-head.rough.glb')):
    J,B=glbio.load(path); mi,pr=glbio.mesh(J,B,'head'); names=(J['meshes'][mi].get('extras') or {}).get('targetNames') or []
    P0=glbio.acc(J,B,pr['attributes']['POSITION']).astype(float); N0=glbio.acc(J,B,pr['attributes']['NORMAL']).astype(float); T=glbio.acc(J,B,pr['indices']).reshape(-1,3).astype(int)
    own=json.load(open(path[:-4]+'.json'))['fit']['linings']['trianglesThatOwnTexels']; TS=T[:own]
    skin=np.zeros(len(P0),bool); skin[TS.ravel()]=True; skin&=np.linalg.norm(N0,axis=1)>1e-6; n0=glbedit.normals(P0,TS)
    tk='film' if tier!='rough' else 'rough'
    laugh=[s for s,w in R['tiers'][tk]['faces']['laughPeak']['shapes'].items() if w and s in names]; blink=[s for s in R['tiers'][tk]['faces']['blink']['shapes'] if s in names]
    def rows(s,over=5):
        d=glbio.acc(J,B,pr['targets'][names.index(s)]['POSITION']).astype(float); n1=glbedit.normals(P0+d,TS); t=ang(n0,n1)
        return skin&(np.linalg.norm(d,axis=1)>1e-9)&(t>over)
    tot={}; per={}
    for grp,ss in (('laugh',laugh),('blink',blink),('all',names)):
        c=0
        for s in ss:
            r=rows(s); c+=int(r.sum())
            if grp=='laugh' and tier!='rough': per[s]=[int(r.sum()), int(r[pts].sum())]
        tot[grp]=c
    size=os.path.getsize(path); bar=10_000_000
    print(tier,'file',size,'B; room under 10,000,000:',bar-size,'; rows over 5 deg: laugh shapes',tot['laugh'],'blink',tot['blink'],'all',len(names),'shapes',tot['all'])
    print('   at 14 B a row: laugh',tot['laugh']*14,'; blink',tot['blink']*14,'; laugh+blink',(tot['laugh']+tot['blink'])*14,'; all',tot['all']*14)
    if per: print('   per laugh shape [rows, of the 7 points]:',per, '; the 7 alone:',sum(v[1] for v in per.values()),'rows',sum(v[1] for v in per.values())*14,'B')
