# count.py <tier>: B5810 (1): px counted on the stills. The thread as drawn = the still as it is minus the still of the same tick
# with the thread's mesh not drawn (largest difference of a channel, levels of 255). The ember as drawn = px of the no-thread still
# inside the box of the ember's projected points whose red stands over their blue by 60 levels or more.
import json,sys
from PIL import Image
import numpy as np
tier=sys.argv[1]; D=f'/tmp/k/b5810/{tier}/'
J=json.load(open(D+'rows.json')); rows={r['name']:r for r in J['rows']}
for name in sorted(rows):
    r=rows[name]
    import os
    if not os.path.exists(D+name+'.nothread.png'): print(name,'no no-thread still'); continue
    a=np.asarray(Image.open(D+name+'.png').convert('RGB')).astype(int); b=np.asarray(Image.open(D+name+'.nothread.png').convert('RGB')).astype(int)
    d=np.abs(a-b).max(axis=2)
    rx,ry=r['ringPx']; sx,sy=r['startPx']; x0,y0,x1,y1=r['emberBoxPx']
    half=40 if 'seat' in name else 160
    X0=int(rx-half); X1=int(rx+half); Y0=int(min(ry,sy)-half*1.5); Y1=int(max(ry,sy)+half/2)
    win=d[Y0:Y1,X0:X1]
    print(f'== {tier} {name} tick {r["tick"]}: ring px ({rx:.1f}, {ry:.1f}); thread start px ({sx:.1f}, {sy:.1f}); start from ring {sx-rx:+.1f} across, {sy-ry:+.1f} down, {np.hypot(sx-rx,sy-ry):.1f} px; ember points box x {x0:.1f}..{x1:.1f}, y {y0:.1f}..{y1:.1f}')
    print(f'   whole still: px with any difference {int((d>0).sum())}; in the window x {X0}..{X1}, y {Y0}..{Y1}: largest difference {win.max()} levels; px at 1+ {int((win>=1).sum())}, 2+ {int((win>=2).sum())}, 4+ {int((win>=4).sum())}, 8+ {int((win>=8).sum())}, 16+ {int((win>=16).sum())}')
    for thr in (2,4,8):
        ys,xs=np.nonzero(win>=thr)
        if len(ys)==0: print(f'   thread at {thr}+ levels: no px'); continue
        low=ys.max(); xl=xs[ys==low]
        print(f'   thread at {thr}+ levels: lowest row y {Y0+low} (x {X0+xl.min()}..{X0+xl.max()}); from the ring: {X0+xl.mean()-rx:+.1f} across, {Y0+low-ry:+.1f} down; rows y {Y0+ys.min()}..{Y0+low}')
    # ember as drawn
    ex0,ey0,ex1,ey1=int(x0)-3,int(y0)-3,int(x1)+4,int(y1)+4
    pb=b[ey0:ey1,ex0:ex1]; hot=(pb[:,:,0]>=200)&(pb[:,:,1]>=110)&((pb[:,:,0]-pb[:,:,2])>=80)
    ys,xs=np.nonzero(hot)
    if len(ys):
        print(f'   ember\'s glow as drawn (red 200+, green 110+, red over blue by 80+, inside the ember points\' box and 3 px round it): {len(ys)} px, x {ex0+xs.min()}..{ex0+xs.max()}, y {ey0+ys.min()}..{ey0+ys.max()}, middle ({ex0+xs.mean():.1f}, {ey0+ys.mean():.1f}); glow\'s middle from the ring\'s projected middle {ex0+xs.mean()-rx:+.1f}, {ey0+ys.mean()-ry:+.1f}')
        for thr in (2,8):
            ty,tx=np.nonzero(win>=thr)
            if len(ty)==0: continue
            ty=ty+Y0; tx=tx+X0; gy=ys+ey0; gx=xs+ex0
            dist=np.hypot(tx[:,None]-gx[None,:],ty[:,None]-gy[None,:]); i,j=np.unravel_index(dist.argmin(),dist.shape)
            print(f'   nearest px of the thread ({thr}+ levels) to a px of the glow: {dist.min():.1f} px apart: thread px ({tx[i]}, {ty[i]}), glow px ({gx[j]}, {gy[j]}); rows between the glow\'s top row and the thread\'s lowest row: {int(gy.min()-ty.max()-1)}; thread px on the glow: {int((d[ey0:ey1,ex0:ex1][hot]>=thr).sum())}')
    else: print('   ember glow: no px by the rule; brightest px rgb',tuple(int(v) for v in pb.reshape(-1,3)[pb.sum(axis=2).argmax()]))
    # profile: each row from 30 above the start to 6 below the ring (seat) 
    if 'seat' in name:
        print('   row y: largest difference, x of it | around the start and the ring')
        for y in range(int(sy)-14,int(ry)+5):
            row=d[y,X0:X1]; print(f'     y {y}: {row.max():3d} at x {X0+int(row.argmax())}; px at 2+: {int((row>=2).sum())}')
    # crops
    k=4 if 'seat' in name else 1
    cw=80 if 'seat' in name else 320
    cx=int(rx); cy=int((ry+sy)/2)-(10 if 'seat' in name else 40)
    for tag,arr in (('',a),('.nothread',b)):
        im=Image.fromarray(arr.astype('uint8')).crop((cx-cw//2,cy-cw//2,cx+cw//2,cy+cw//2)).resize((cw*k,cw*k),Image.NEAREST); im.save(D+f'crop.{name}{tag}.png')
    dm=np.clip(d[cy-cw//2:cy+cw//2,cx-cw//2:cx+cw//2]*16,0,255).astype('uint8'); Image.fromarray(dm).resize((cw*k,cw*k),Image.NEAREST).save(D+f'crop.{name}.diffx16.png')
