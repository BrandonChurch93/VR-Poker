import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
W=np.array([0.2126,0.7152,0.0722])
x0,y0=1640,440
poly4=[(338,262),(420,226),(520,214),(640,212),(760,216),(860,226),(938,248),(900,318),(850,392),(790,440),(700,474),(640,482),(560,474),(490,452),(430,405),(380,340)]
poly=[(x/4,y/4) for x,y in poly4]
im=Image.open('/tmp/ref/F3.png').convert('RGB').crop((x0,y0,x0+320,y0+180)); a=np.asarray(im).astype(float)
m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon(poly,fill=255); opening=np.asarray(m)>0
l=a@W; gr=a[...,1]/np.maximum(a[...,0],1); teeth=(gr>0.74)&(l>110)&opening
lab,n=ndimage.label(teeth); sizes=ndimage.sum(teeth,lab,range(1,n+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>=12])
ys,xs=np.nonzero(opening); ow=xs.max()-xs.min()+1
rows=keep.sum(1); ty=np.nonzero(rows)[0]; gaps=[(ty[i+1]-ty[i],ty[i]) for i in range(len(ty)-1) if ty[i+1]-ty[i]>1]; cut=max(gaps)[1]+max(gaps)[0]/2
up=keep.copy(); up[int(cut)+1:]=False; lo=keep.copy(); lo[:int(cut)+1]=False
wd=lambda q:(np.nonzero(q.any(0))[0].max()-np.nonzero(q.any(0))[0].min()+1) if q.any() else 0
o=l[opening]
print('F3 copy',dict(openingPx=int(opening.sum()),openingWidthPx=int(ow),upperStripWidth=round(wd(up)/ow,3),lowerStripWidth=round(wd(lo)/ow,3),darkerThan20Share=round(float((o<20).mean()),3),darkerThan40Share=round(float((o<40).mean()),3),teethShare=round(float(keep.sum()/opening.sum()),3),medianColourOfTheRestSrgb=[int(v) for v in np.median(a[opening&~keep],0)]))
ov=np.asarray(im).copy(); ov[opening&~keep]=(ov[opening&~keep]*0.6+np.array([0,0,255])*0.4).astype(np.uint8); ov[keep]=(ov[keep]*0.5+np.array([0,255,0])*0.5).astype(np.uint8)
Image.fromarray(ov).resize((960,540),Image.NEAREST).save('/tmp/mi/out/f3mask_over.png')
