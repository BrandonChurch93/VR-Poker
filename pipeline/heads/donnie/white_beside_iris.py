# the white seen at the iris's middle row: outer and inner of it, as shares of the iris's width, in a 3x eye picture (two eyes, 960 wide)
import sys, numpy as np
from PIL import Image
for f in sys.argv[1:]:
    im=Image.open(f).convert('RGB'); a=np.asarray(im).astype(float); g=a.mean(2)
    sat=(a.max(2)-a.min(2))/np.maximum(a.max(2),1)
    out=[]
    for x0,x1,outer in ((0,480,-1),(480,960,1)):
        sub=g[40:300,x0:x1]; dark=sub<80
        cx=int(np.argmax(np.convolve(dark.sum(0),np.ones(41),'same')))
        rows=np.where(dark[:,cx-6:cx+7].mean(1)>0.5)[0]; runs=np.split(rows,np.where(np.diff(rows)>1)[0]+1); r=max(runs,key=len)
        # widest dark run over the rows = the iris's width; its row
        best=(0,0,0,0)
        for rr in range(r[0]+int(0.3*len(r)),r[-1]+1):      # not the top rows: there the upper lid's dark line joins the iris's run
            row=dark[rr]; l=cx
            while l>0 and row[l-1]: l-=1
            k=cx
            while k<len(row)-1 and row[k+1]: k+=1
            if k-l+1>best[0]: best=(k-l+1,rr,l,k)
        w,rr,l,k=best
        res={}
        for nm,start,step in (('left',l-1,-1),('right',k+1,1)):
            # the white runs from the iris's edge to the corner's line: the first column whose colour, over 5 rows, is darker than grey 110 or more saturated than 0.40
            n=0; x=start; miss=0
            while 0<=x<x1-x0:
                s_=sat[40+rr-2:40+rr+3,x0+x].mean(); v_=g[40+rr-2:40+rr+3,x0+x].mean()
                if not (s_>0.40 or v_<110): n+=1+miss; miss=0
                else:
                    miss+=1
                    if miss>1: break
                x+=step
            res[nm]=n
        o=res['left'] if outer<0 else res['right']; i=res['right'] if outer<0 else res['left']
        out.append('iris %d px at row %d: outer white %d px = %.2f iris, inner white %d px = %.2f iris'%(w,rr+40,o,o/w,i,i/w))
    print(f.split('/')[-1],' | '.join(out))
