# SCRATCH band.py <name> <lit.png> <parts.png> <out.png>: the dark band over the upper row's tops at the laugh: which draw stands at each of its px.
# The upper row's columns: px of the parts' picture that are yellow (the upper teeth's draw) in the test's box; a column's top is its first yellow px above the
# box's middle line; the band: going up from that top, px of the lit still under Lum 70, until a px at 70 or over (the test's rule for "dark over the tooth tops").
# Also the px of the row's own top that are dark as lit (yellow px under Lum 70 in the row's first 6 px down).
import sys, numpy as np
from PIL import Image
nm, lit, parts, out = sys.argv[1:5]
X0,Y0,X1,Y1 = 642,443,962,661
a = np.asarray(Image.open(lit).convert('RGB')).astype(float); p = np.asarray(Image.open(parts).convert('RGB'))
assert a.shape[:2]==(900,1600) and p.shape[:2]==(900,1600), (a.shape,p.shape)
L = 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
code = (p[...,0]>127)*4 + (p[...,1]>127)*2 + (p[...,2]>127)*1
NAMES = {0:'no draw of his head',1:'hollow',2:'gums',3:'lower teeth',4:'tongue',5:'another draw',6:'upper teeth',7:'skin'}
band = np.zeros(L.shape,bool); rowtop = np.zeros(L.shape,bool); cols=0; ymid=(Y0+Y1)//2
for x in range(X0,X1):
    ys = np.where(code[Y0:ymid,x]==6)[0]
    if not len(ys): continue
    cols+=1; top = Y0+ys[0]
    # the tooth's edge px: the parts' picture is smoothed, so the px over the first yellow px may be a tooth's edge blended with its neighbour (a channel
    # between 30 and 225); the page's row takes that px as tooth (its mask is white on black), so it is taken as tooth here too (2 px at most)
    for _ in range(2):
        q = p[top-1,x].astype(int)
        if ((q>30)&(q<225)).any() and L[top-1,x]>=70: top -= 1
        else: break
    y = top-1
    while y>0 and L[y,x]<70: band[y,x]=True; y-=1
    for y in range(top, min(top+6, Y1)):
        if code[y,x]==6 and L[y,x]<70: rowtop[y,x]=True
def said(m):
    n=int(m.sum()); c=np.bincount(code[m],minlength=8)
    return '%d px: '%n + ', '.join('%s %d'%(NAMES[i],c[i]) for i in (7,2,1,6,4,3,5,0) if c[i])
print('%s: upper row %d columns (x %d to %d of the box)'%(nm,cols,np.where((code[Y0:ymid,X0:X1]==6).any(0))[0][0],np.where((code[Y0:ymid,X0:X1]==6).any(0))[0][-1]))
print(' the band (dark under Lum 70 straight over the row\'s top): '+said(band)); ys,xs=np.where(band)
if len(ys): print('  it stands on x %d to %d, y %d to %d of the box; tallest column %d px; columns with any %d'%(xs.min()-X0,xs.max()-X0,ys.min()-Y0,ys.max()-Y0,band.sum(0).max(),int((band.sum(0)>0).sum())))
for k in (7,2,1):
    m=band&(code==k)
    if m.sum(): print('  %s in the band: mean colour as lit %s, Lum mean %.0f'%(NAMES[k],tuple(int(v) for v in a[m].mean(0).round()),L[m].mean()))
print(' the row\'s own top 6 px that are dark as lit (under Lum 70): '+said(rowtop))
blk=(a[Y0:Y1,X0:X1].sum(2)==0); c=np.bincount(code[Y0:Y1,X0:X1][blk],minlength=8)
print(' px of the box at exactly 0, 0, 0 as lit: %d: '%blk.sum()+', '.join('%s %d'%(NAMES[i],c[i]) for i in range(8) if c[i]))
if blk.sum(): ys,xs=np.where(blk); print('  they stand on x %d to %d, y %d to %d of the box; by column tenths of the box: %s'%(xs.min(),xs.max(),ys.min(),ys.max(),' '.join(str(int(((xs>=i*32)&(xs<(i+1)*32)).sum())) for i in range(10))))
# the sheet, at the still's own size (no px is copied larger): the lit box | the parts' picture | the band's px by draw on grey
COL={7:(255,255,255),2:(0,255,0),1:(0,0,255),6:(255,255,0),4:(255,0,0),3:(0,255,255),5:(255,0,255),0:(0,0,0)}
w,h=X1-X0,Y1-Y0; sheet=np.full((h,w*3+12,3),128,np.uint8)
sheet[:, :w]=a[Y0:Y1,X0:X1].astype(np.uint8); sheet[:, w+6:2*w+6]=p[Y0:Y1,X0:X1]
third=np.full((h,w,3),90,np.uint8); bb=band[Y0:Y1,X0:X1]; cc=code[Y0:Y1,X0:X1]
for k,v in COL.items(): third[bb&(cc==k)]=v
third[rowtop[Y0:Y1,X0:X1]]=(160,160,0)
sheet[:, 2*w+12:]=third; Image.fromarray(sheet).save(out); print(' sheet '+out+' %d x %d'%(sheet.shape[1],sheet.shape[0]))
