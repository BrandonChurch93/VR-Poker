# Reads the sheen trial's stills against bars.txt. Usage: python3 readbars.py  (expects <kind>.f<frame>.png and records)
import json,os
import numpy as np
from PIL import Image
def im(f): return np.asarray(Image.open(f).convert('RGB')).astype(int)
out=[]
for fr in (475,100):
    idp=f'id.f{fr}.png'
    if not os.path.exists(idp): out.append(f'frame {fr}: no id still'); continue
    I=im(idp); r,g,b=I[...,0],I[...,1],I[...,2]
    M={'hands':(r-np.maximum(g,b))>40,'jeans':(b-np.maximum(r,g))>40,'satin':(g-np.maximum(r,b))>40}
    out.append(f'== frame {fr}: masks px hands {int(M["hands"].sum())}, jeans {int(M["jeans"].sum())}, satin {int(M["satin"].sum())}')
    N=im(f'null.f{fr}.png'); N2=im(f'null2.f{fr}.png') if os.path.exists(f'null2.f{fr}.png') else None
    C0=im(f'c0.f{fr}.png')
    E=M['satin']&((N-C0).max(-1)>8)
    out.append(f'   E (satin px the sheen writes more than 8 levels on today): {int(E.sum())}')
    if N2 is not None: out.append(f'   the null drawn twice: px that differ at all {int((np.abs(N-N2).max(-1)>0).sum())}')
    anym=M['hands']|M['jeans']|M['satin']
    for k in ('null','r05','c0','map'):
        p=f'{k}.f{fr}.png'
        if not os.path.exists(p): out.append(f'   {k}: no still'); continue
        A=im(p); nw=A.min(-1)>=190; d=np.abs(A-N); over=d.max(-1)>8
        rec=json.load(open(p+'.record.json'))
        eo=int((over&E).sum()); en=int(E.sum())
        outside=over&~anym; ys,xs=np.nonzero(outside)
        box=f'x {xs.min()}-{xs.max()}, y {ys.min()}-{ys.max()}' if len(xs) else 'none'
        out.append(f'   {k}: B1 hands near-white {int((nw&M["hands"]).sum())} | B2 jeans near-white {int((nw&M["jeans"]).sum())} | B3 on E: differ >8 {eo} of {en} ({(100*eo/en if en else 0):.2f}%), mean diff a channel {(d[E].mean() if en else 0):.2f}, most {int(d[E].max()) if en else 0}; satin mask differ >8 {int((over&M["satin"]).sum())}, near-white on satin {int((nw&M["satin"]).sum())} | B4 outside the masks differ >8 {int(outside.sum())} ({box}) | whole picture differ >8 {int(over.sum())}, most {int(d.max())} | drawSeconds {rec["drawSeconds"]:.2f}, loadSeconds {rec["loadSeconds"]:.2f}, calls {rec["stats"]["calls"]}, textures {rec["stats"]["textures"]}, programs {rec["stats"]["programs"]}, triangles {rec["stats"]["triangles"]}')
open('read.txt.tmp','w').write('\n'.join(out)+'\n'); os.replace('read.txt.tmp','read.txt'); print('\n'.join(out))
