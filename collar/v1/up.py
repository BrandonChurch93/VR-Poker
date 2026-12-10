import sys
sys.path.insert(0,'/tmp/gen/wr/shopfinds')
from PIL import Image
def L(im): return im.convert('L')
def upright(im, box, thr=40, minrun=8):
    g=L(im); x0,y0,x1,y1=box; W,H=g.size; px=g.load(); out=[]
    for x in range(x0,min(x1,W-1)):
        run=0; start=None; sign=0
        for y in range(y0,min(y1,H)+1):
            d=px[x+1,y]-px[x,y] if y<min(y1,H) else 0
            s=(d>thr)-(d<-thr)
            if s!=0 and (run==0 or s==sign):
                if run==0: start=y; sign=s
                run+=1
            else:
                if run>=minrun: out.append((run,x,start,start+run-1,sign))
                run=0
                if s!=0: start=y; sign=s; run=1
    return sorted(out,reverse=True)[:5]
D='/tmp/gen/wr/collar/'
for t in ('film','rough'):
    p=Image.open(D+t+'.plain.png').convert('RGB'); i=Image.open(D+t+'.id.png').convert('RGB')
im=Image.open('/tmp/gen/wr/collar/v1/V1.copy.png').convert('RGB')
print('V1 copy at its own px, box x 2430-2560, y 680-800, a jump of more than 40 levels on consecutive rows at one x; runs of 8 V1 rows or more (run, x, first row, last row, sign):')
for r in sorted(upright(im,(2430,680,2560,800),minrun=8),reverse=True): print('  ',r)
h=im.resize((1360,765),Image.LANCZOS)
print('V1 copy halved to 1360 x 765 (Lanczos, in memory), box x 1215-1280, y 340-400; runs of 4 rows or more:')
for r in sorted(upright(h,(1215,340,1280,400),minrun=4),reverse=True): print('  ',r)
for t in ('film','rough'):
    p=Image.open(f'/tmp/gen/wr/collar/{t}.plain.png').convert('RGB')
    print(t,'still, box x 1280-1320, y 295-365; runs of 4 rows or more:')
    for r in sorted(upright(p,(1280,295,1320,365),minrun=4),reverse=True)[:8]: print('  ',r)
