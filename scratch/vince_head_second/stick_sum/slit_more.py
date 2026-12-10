#!/usr/bin/env python3
# slit_more.py <name>: film close of slit_read.py's pictures: each counted px with its depth inside the part, its colour without and with, beside the
# middle colour of the stick's own px (px outside the part that change by more than 8, in the counted px' box + 6); and the stick's height in px
# in the columns of the counted px (the run of changed px outside the part straight under). Writes nothing but its print.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
n=sys.argv[1]; lum=lambda a:0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
t,c='film','close'
A={k:np.asarray(Image.open(f'out/{n}.{t}.{c}.{k}.png').convert('RGB')).astype(np.int32) for k in ('with','no','part')}
H,W=A['no'].shape[:2]; band=np.zeros((H,W),bool); band[int(np.floor(H*0.35)):int(np.ceil(H*0.75)),int(np.floor(W*0.25)):int(np.ceil(W*0.75))]=True
pl=lum(A['part']); part=pl>=128; d=np.abs(A['with']-A['no']).max(axis=2); w=A['with']
cnt=band&part&(d>8)&(lum(w)>=100)&(w[...,1]>=0.68*w[...,0]); depth=ndimage.distance_transform_cdt(part,metric='taxicab')
ys,xs=np.where(cnt); y0,y1,x0,x1=ys.min()-6,ys.max()+7,xs.min()-6,xs.max()+7
st=(~part)&(d>8); sb=np.zeros_like(st); sb[y0:y1,x0:x1]=st[y0:y1,x0:x1]
print('the stick\'s own px in the box + 6 (outside the part, changed by more than 8):',int(sb.sum()),'| with, middle',tuple(int(v) for v in np.median(w[sb],axis=0)),'| lightest',tuple(int(v) for v in w[sb][np.argmax(lum(w[sb]))]))
print('the part picture\'s luma values present in the box + 6:',sorted(set(int(v) for v in np.round(pl[y0:y1,x0:x1]).ravel()))[:12],'... (flat: 0 and 255 only would mean no smoothing)')
print('  y   x  inside  without         with            part luma  stick px under (run)')
for y,x in sorted(zip(ys,xs)):
    run=0; yy=y+1
    while yy<H and part[yy,x] : yy+=1
    while yy<H and st[yy,x]: run+=1; yy+=1
    print(f'{y:4d} {x:4d}  {depth[y,x]-1:3d}    {tuple(int(v) for v in A["no"][y,x])!s:15s} {tuple(int(v) for v in w[y,x])!s:15s} {pl[y,x]:6.0f}     {run}')
# the stick's height by column near its tip
cols=sorted(set(xs)); print('changed px outside the part by column x (rows), the stick near its tip:', ', '.join(f'{x}: {int(st[y0:y1+20,x].sum())}' for x in cols))
# the part picture's own values: its full value, and what the counted px read on it, at every camera and tier
for t2 in ('film','rough'):
    for c2 in ('close','seat'):
        B={k:np.asarray(Image.open(f'out/{n}.{t2}.{c2}.{k}.png').convert('RGB')).astype(np.int32) for k in ('with','no','part')}
        q=np.round(lum(B['part'])).astype(int); full=int(q.max()); dd=np.abs(B['with']-B['no']).max(axis=2); ww=B['with']
        bd=np.zeros(q.shape,bool); bd[int(np.floor(H*0.35)):int(np.ceil(H*0.75)),int(np.floor(W*0.25)):int(np.ceil(W*0.75))]=True
        k=bd&(q>=128)&(dd>8)&(lum(ww)>=100)&(ww[...,1]>=0.68*ww[...,0])
        line=f'{n} {t2} {c2}: the part picture\'s full value {full} on {int((q==full).sum())} px, lesser values over 0 on {int(((q>0)&(q<full)).sum())} px; counted {int(k.sum())}'
        if k.any():
            line+=f', of them at the full value {int((q[k]==full).sum())}, under it {int((q[k]<full).sum())} (they read {int(q[k].min())} to {int(q[k].max())})'
            if k.sum()>2: line+=f'; change against the part\'s value on the counted px, Pearson r {np.corrcoef(q[k],dd[k])[0,1]:.2f}'
            line+=f'; px of the part at the full value, in the band, that change by more than 8: {int((bd&(q==full)&(dd>8)).sum())}'
        print(line)
