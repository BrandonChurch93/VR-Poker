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
def col(im,x,y0,y1,thr=40):
    g=L(im); px=g.load(); o=[]
    y=y0
    while y<y1-3:
        d=px[x,y+3]-px[x,y]
        if abs(d)>thr:
            o.append((y+1,'light to dark' if d<0 else 'dark to light',px[x,y],px[x,y+3])); y+=4
        else: y+=1
    return o
S={'still film':'/tmp/gen/wr/z2/film.f475.png','still rough':'/tmp/gen/wr/z2/rough.f475.png'}
print('LINE 1, the collar. Upright runs (a jump of more than 40 levels of luminance between px x and x+1, the same sign, on consecutive rows; 8 rows or more), longest five; (rows, x, first row, last row, sign)')
for n,f in S.items():
    print(' ',n,'1360x765, box x 1280-1320, y 295-365:',upright(Image.open(f),(1280,295,1320,365)))
v=Image.open('/tmp/gen/v1_small.jpg'); print('  V1 copy',v.size,'box x 1140-1260, y 330-420 (his collar and the hair beside it):',upright(v,(1140,330,1260,420)))
p=Image.open('/tmp/gen/refs/P3.png'); print('  P3 copy',p.size,'front view, box x 300-600, y 370-520:',upright(p,(300,370,600,520)))
print('  P3 copy side view, box x 1080-1300, y 370-520:',upright(p,(1080,370,1300,520)))
print('  P3 copy back view, box x 1800-2200, y 380-520:',upright(p,(1800,380,2200,520)))
print('LINE 2, the forearm. Down a column, jumps of more than 40 levels over 3 rows (row, kind, level before, after)')
for n,f in S.items():
    im=Image.open(f)
    for x in (1200,1270,1340): print(' ',n,'x',x,'y 540-700:',col(im,x,540,700))
for x in (1180,1220,1260): print('  V1 copy x',x,'y 480-620:',col(v,x,480,620))
