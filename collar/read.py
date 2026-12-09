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
    print(t,p.size,'plain upright runs box x 1280-1320 y 295-365:',upright(p,(1280,295,1320,365)))
    print(t,'id upright runs:',upright(i,(1280,295,1320,365),thr=40))
    # px that differ plain vs id in box
    n=0; bb=[9999,9999,0,0]
    for y in range(280,420):
        for x in range(1220,1360):
            a=p.getpixel((x,y)); b=i.getpixel((x,y))
            if max(abs(a[k]-b[k]) for k in range(3))>24:
                n+=1; bb=[min(bb[0],x),min(bb[1],y),max(bb[2],x),max(bb[3],y)]
    print(t,'px differing >24 levels plain vs id in x 1220-1359 y 280-419:',n,'bbox',bb)
    for y in range(300,366,3):
        print(t,'row',y,'plain',' '.join('%02x%02x%02x'%p.getpixel((x,y)) for x in range(1290,1312,1)))
        print(t,'row',y,'id   ',' '.join('%02x%02x%02x'%i.getpixel((x,y)) for x in range(1290,1312,1)))
