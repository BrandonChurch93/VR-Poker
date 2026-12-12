# B6975 (3): for each of the sheet's cells, px that differ between the third trial's still and the hair trial's still by more than the named threshold, and their box.
import numpy as np
from PIL import Image, ImageChops
BOX=(500,200,820,520); TH=8; TH2=32
SRC={21:('/dev/shm/b6960/T','/dev/shm/b6960/H',[12,16,20,24,28,32,36,40,44]),14:('/dev/shm/b6943/T','/dev/shm/b6943/H',[48,52,56,60,64,68,84,88,92])}
def box(m,ox=0,oy=0):
    ys,xs=np.where(m)
    return None if len(xs)==0 else (int(xs.min())+ox,int(ys.min())+oy,int(xs.max())+ox,int(ys.max())+oy)
out=["B6975 (3): px that differ between the third trial ff957454 and the hair trial 443fbe65, cell by cell. Rough tier, the seat's eye, stills 1280 x 960.",
     f"A pixel differs when its grey difference (PIL ImageChops.difference, RGB turned to L) is over {TH} of 255. The cell: x {BOX[0]}..{BOX[2]}, y {BOX[1]}..{BOX[3]} (102,400 px), the sheet's cut.",
     "Boxes are x0, y0, x1, y1 in the still's own pixels, both ends counted. Edges: which edges of the cell the box touches (L x 500, T y 200, R x 819, B y 519).",""]
for n in (21,14):
    T,H,ages=SRC[n]
    out.append(f"NIGHT {n}")
    out.append("| age | px over 8 in the cell | of the cell | box in the cell | w x h | edges | px over 32 in the cell | px over 8 in the whole still | box in the whole still | cell's share |")
    out.append("|---|---|---|---|---|---|---|---|---|---|")
    for a in ages:
        g=np.asarray(ImageChops.difference(Image.open(f"{T}/S.rough.n{n}.age{a}.png").convert('RGB'),Image.open(f"{H}/S.rough.n{n}.age{a}.png").convert('RGB')).convert('L'))
        c=g[BOX[1]:BOX[3],BOX[0]:BOX[2]]; m=c>TH; k=int(m.sum()); k2=int((c>TH2).sum()); w=int((g>TH).sum()); b=box(m,BOX[0],BOX[1]); bw=box(g>TH)
        ed=''.join(e for e,t in zip('LTRB',(b[0]==BOX[0],b[1]==BOX[1],b[2]==BOX[2]-1,b[3]==BOX[3]-1)) if t) if b else ''
        out.append(f"| {a:+d} | {k} | {100*k/c.size:.1f}% | {b} | {(str(b[2]-b[0]+1)+' x '+str(b[3]-b[1]+1)) if b else '-'} | {ed or 'none'} | {k2} | {w} | {bw} | {(f'{k/w:.3f}') if w else '-'} |")
    out.append("")
open('/dev/shm/b6975/p/cells.b6975.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
