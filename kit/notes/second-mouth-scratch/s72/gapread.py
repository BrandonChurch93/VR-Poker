# SCRATCH gapread.py name=still,x0,y0,x1,y1 ...: in the box, the mouth is the largest dark blob (Lum under 60) and what it encloses; the row is the light px (Lum over 100, green over 0.7 of red)
# inside the blob's bounding box that hang together with the largest such blob in its upper half. Per column of the row's middle third: dark run right above the row's top, dark run right under its lower edge.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
def lum(a): return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
for arg in sys.argv[1:]:
    name,rest=arg.split('='); p,x0,y0,x1,y1=rest.split(','); B=[int(v) for v in (x0,y0,x1,y1)]
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)[B[1]:B[3],B[0]:B[2]]; L=lum(a); H,W=L.shape
    lab,n=nd.label(L<60); sizes=nd.sum(L<60,lab,range(1,n+1)); k=1+int(np.argmax(sizes)); ys,xs=np.where(lab==k); bx0,bx1,by0,by1=xs.min(),xs.max(),ys.min(),ys.max()
    light=(L>100)&(a[...,1]>0.7*a[...,0]); box=np.zeros_like(light); box[max(0,by0-12):by1+1,bx0:bx1+1]=True; light&=box
    l2,m=nd.label(light); 
    if m==0: print(name,'no row'); continue
    s2=nd.sum(light,l2,range(1,m+1)); cy=nd.center_of_mass(light,l2,range(1,m+1)); 
    cand=[i for i in range(m) if cy[i][0]<(by0+by1)/2] or list(range(m)); r=1+max(cand,key=lambda i:s2[i]); row=l2==r
    cols=np.where(row.sum(0)>=2)[0]; rx0,rx1=cols.min(),cols.max(); mid=range(int(rx0+(rx1-rx0)/3),int(rx1-(rx1-rx0)/3)+1)
    ab=[];be=[];tall=[]
    for x in mid:
        yy=np.where(row[:,x])[0]
        if len(yy)==0: continue
        t,b=yy.min(),yy.max(); y=t-1; q=0
        while y>=0 and L[y,x]<70: q+=1; y-=1
        ab.append(q); y=b+1; q=0
        while y<H and L[y,x]<70: q+=1; y+=1
        be.append(q); tall.append(b-t+1)
    allab=[]
    for x in cols:
        yy=np.where(row[:,x])[0]; t=yy.min(); y=t-1; q=0
        while y>=0 and L[y,x]<70: q+=1; y-=1
        allab.append(q)
    print('%s: dark blob %d px, x %d to %d, y %d to %d (%.3f of the box height); row %d px on x %d to %d; middle third: row tall %.1f px, dark right above its top median %.1f mean %.1f px (%.3f of the box height), dark right under it median %.1f mean %.1f px (%.3f); over all columns dark above: mean %.1f px, %d px in all, tallest %d'%(name,int(sizes.max()),bx0,bx1,by0,by1,(by1-by0+1)/H,int(row.sum()),rx0,rx1,np.median(tall),np.median(ab),np.mean(ab),np.mean(ab)/H,np.median(be),np.mean(be),np.mean(be)/H,np.mean(allab),int(np.sum(allab)),int(np.max(allab))))
