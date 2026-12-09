#!/usr/bin/env python3
"""markdiff.py : B4615 (1). The four close cells of sheet m353 (rows 1, 3, 5, 7) of VT69 drawn with the mark extras.mouthInside and without it (nomark.py):
the px of the parts pictures that differ, and the lit px that differ by more than 8 levels in a channel, by part with each part's mean Lum with and without."""
import numpy as np
from PIL import Image
V='/tmp/mouth-proof/vparts'
NAMES={"skin":(208,191,191),"upper row":(252,13,16),"lower row":(156,221,86),"tongue":(242,219,102),"gum":(252,13,252),"lining":(239,219,219)}
for lab,a,b,crop in (("film laugh close",'vt69/vince_film_seat6_laugh','vt69nm/vince_film_seat6_laugh',(170,485,770,755)),("rough laugh close",'vt69/vince_rough_seat6_laugh','vt69nm/vince_rough_seat6_laugh',(170,485,770,755)),("film spoken close",'vt69b/vince_film_seat6_C610f14','vt69nm/vince_film_seat6_C610f14',(268,535,868,805)),("rough spoken close",'vt69b/vince_rough_seat6_C610f14','vt69nm/vince_rough_seat6_C610f14',(267,534,867,804))):
    A=np.asarray(Image.open(f'{V}/{a}.png').convert('RGB').crop(crop)).astype(float); B=np.asarray(Image.open(f'{V}/{b}.png').convert('RGB').crop(crop)).astype(float)
    P=np.asarray(Image.open(f'{V}/{a}.parts.png').convert('RGB').crop(crop)).astype(int); Q=np.asarray(Image.open(f'{V}/{b}.parts.png').convert('RGB').crop(crop)).astype(int)
    dist=np.stack([np.abs(P-np.array(c)).sum(2) for c in NAMES.values()],0); best=dist.argmin(0); ok=dist.min(0)<=45
    L=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]; d=np.abs(A-B).max(2)
    s=f"{lab}: parts pictures px that differ {int((np.abs(P-Q).max(2)>0).sum())}; lit px that differ by more than 8 levels {int((d>8).sum())} of {d.size}:"
    for i,k in enumerate(NAMES):
        m=ok&(best==i)
        if m.any(): s+=f" {k} {int((d[m]>8).sum())} of {int(m.sum())} (mean Lum {L(A)[m].mean():.0f} -> {L(B)[m].mean():.0f});"
    print(s)
