import numpy as np, json
from PIL import Image
W,H=1360,765
def short(n):
    p=n.split(' [')[0].split(' / '); return ' / '.join(p[1:2]+p[-1:])+' ['+n.split(' [')[1]
for tier in ['rough','film']:
    names=json.load(open(f'/dev/shm/gp/flat/{tier}.names.json'))
    fr=np.fromfile(f'/dev/shm/gp/flat/{tier}.front.u32',dtype=np.uint32).reshape(H,W)
    so=np.fromfile(f'/dev/shm/gp/flat/{tier}.solid.u32',dtype=np.uint32).reshape(H,W)
    im=np.asarray(Image.open(f'/dev/shm/gp/flat/{tier}.seat.png').convert('RGB')).astype(float)
    lum=0.2126*im[...,0]+0.7152*im[...,1]+0.0722*im[...,2]
    nm=lambda i: 'nothing' if i==0 else short(names[i-1])
    for (x0,y0,x1,y1,label) in [(933,490,985,535,'hand and bottle'),(945,440,1015,505,'white rims')]:
        print(f"== [{tier}] {label}: x {x0}-{x1}, y {y0}-{y1}, {(x1-x0+1)*(y1-y0+1)} px")
        for lab,L in (('front',fr),('solid',so)):
            sub=L[y0:y1+1,x0:x1+1]; ids,c=np.unique(sub,return_counts=True)
            for i,n in sorted(zip(ids,c),key=lambda t:-t[1]):
                ys,xs=np.nonzero(sub==i); m=im[y0:y1+1,x0:x1+1][sub==i].mean(axis=0)
                print(f"   {lab}: {n:5d} px x {x0+xs.min()}-{x0+xs.max()} y {y0+ys.min()}-{y0+ys.max()} mean RGB {m[0]:.0f} {m[1]:.0f} {m[2]:.0f}  {nm(i)[:150]}")
        # pairs: front part over solid part
        sub_f=fr[y0:y1+1,x0:x1+1]; sub_s=so[y0:y1+1,x0:x1+1]
        pairs={}
        for a,b in zip(sub_f.ravel(),sub_s.ravel()):
            if a!=b: pairs[(a,b)]=pairs.get((a,b),0)+1
        for (a,b),n in sorted(pairs.items(),key=lambda t:-t[1])[:8]:
            print(f"   {n:5d} px: in front {nm(a)[:70]} | behind it, nearest solid: {nm(b)[:70]}")
        # bright px Lum>=200
        sub=lum[y0:y1+1,x0:x1+1]; br=sub>=200
        ids,c=np.unique(sub_f[br],return_counts=True)
        print(f"   px of Lum 200 or more: {int(br.sum())}; by front part: "+'; '.join(f"{n} {nm(i)[:60]}" for i,n in sorted(zip(ids,c),key=lambda t:-t[1])[:6]))
        ids,c=np.unique(sub_s[br],return_counts=True)
        print(f"     by solid part: "+'; '.join(f"{n} {nm(i)[:60]}" for i,n in sorted(zip(ids,c),key=lambda t:-t[1])[:6]))
        if br.sum():
            ys,xs=np.nonzero(br); print(f"     their box x {x0+xs.min()}-{x0+xs.max()} y {y0+ys.min()}-{y0+ys.max()}, mean RGB {im[y0:y1+1,x0:x1+1][br].mean(axis=0).round(0)}")
