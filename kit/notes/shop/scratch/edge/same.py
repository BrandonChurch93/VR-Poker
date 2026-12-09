import sys, numpy as np
from PIL import Image
from scipy.ndimage import minimum_filter
H,W=765,1360
for tier in sys.argv[1].split(","):
  for tick in [int(t) for t in sys.argv[2].split(",")]:
    L=lambda k: np.asarray(Image.open(f"/dev/shm/edge/row.{tier}.{tick}.{k}.png").convert("RGB")).astype(int)
    b,a,n=L("bare"),L("all"),L("nohaze")
    c=minimum_filter((b[:,:,1]>b[:,:,0]).astype(np.uint8),size=5,mode="constant",cval=0).astype(bool); c[:285]=False
    sh=a-n
    for tol in (0,1):
        res=[]
        for y in range(H-1):
            m=c[y]&c[y+1]; full=m.sum()
            if full==0: continue
            m=m&(np.abs(n[y]-n[y+1]).max(axis=1)<=tol); k=m.sum()
            st=(sh[y][m]-sh[y+1][m]).mean(axis=0) if k else np.zeros(3)
            res.append((y,int(k),int(full),st))
        ks=[r[1] for r in res]
        top=sorted(res,key=lambda r:-np.abs(r[3]).max())[:7]
        print(f"{tier} tick {tick}, px the same within {tol} in the no-haze picture in both rows: {len(res)} row pairs, px read per pair least {min(ks)}, median {int(np.median(ks))}; pairs over 1.0: {sum(1 for r in res if np.abs(r[3]).max()>1.0)}; greatest: "+" | ".join(f"y{r[0]} n{r[1]}/{r[2]} {r[3].round(2).tolist()}" for r in top))
