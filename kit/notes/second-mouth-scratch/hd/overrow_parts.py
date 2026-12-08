# overrow_parts.py <tier>: the dark px (lum under 60) in the 12 px rows over the upper row's top in the tip's seat still, by thirds of the row,
# and how many lie in the gums' (4) and the hollow's (5) painted fields (masks: painted still against unpainted, over 40 levels). Scratch.
import sys, numpy as np, json
from PIL import Image
t=sys.argv[1]; W=np.array([0.2126,0.7152,0.0722]); x0,y0,x1,y1=617,475,937,693
cut=lambda n: np.asarray(Image.open(f'/tmp/hd/stS/{n}_{t}_laugh.png').convert('RGB')).astype(float)[y0:y1,x0:x1]
a=cut('sh5'); lum=a@W; tooth=(lum>140)&(a.max(2)-a.min(2)<75); m4=np.abs(a-cut('pt4')).max(2)>40; m5=np.abs(a-cut('pt5')).max(2)>40
cols=[]
for x in range(110,260):
    top=None
    for y in range(45,90):
        if tooth[y:y+6,x].all(): top=y; break
    if top is None: continue
    d=[v for v in range(top-12,top) if lum[v,x]<60]; cols.append((x,len(d),sum(int(m4[v,x]) for v in d),sum(int(m5[v,x]) for v in d),int(m4[top-12:top,x].sum())))
n=len(cols); th=n//3; tot=sum(c[1] for c in cols); g=sum(c[2] for c in cols); h=sum(c[3] for c in cols)
print('%s: %d columns; dark px over the upper row %d; in the gums\' field %d, in the hollow\'s %d, in neither %d'%(t,n,tot,g,h,tot-g-h))
for nm,part in (('left third',cols[:th]),('middle third',cols[th:n-th]),('right third',cols[n-th:])):
    print('  %s (columns %d-%d): dark px rows, median %d; of them gum, median %d; gum px rows in the 12 (dark or not), median %d'%(nm,part[0][0],part[-1][0],np.median([c[1] for c in part]),np.median([c[2] for c in part]),np.median([c[4] for c in part])))
r=json.load(open(f'/tmp/hd/stS/pt4_{t}_laugh.png.record.json')); print('  pt4 record:',r['head']['sha256'][:12],r['checkout']['filesThatDifferFromTheCommit'],len(r['pageErrors']))
