"""crest_check.py <tier>: on lip_crest_lit.json's still (the laugh, C6.21, tick 60; camera 0,1.25,0.898 at -0.827,1.26,0, 13.3 degrees, 1280 x 720), by
shade_sum.py's raster on the page's own read of the laugh (/tmp/vh/pw/laugh.<tier>.json): the px that hold a triangle with a corner lip_shade.py
shaded (COLOR_0 red byte 20 or under), counted in lip_crest_lit.json's four boxes and outside lip_shade_row.py's three; where the two rows of
teeth stand; and, for rough, whether the raster sits on the lit still drawn at 1:17 PM MT Dec 9 (/tmp/vh/lit/crest/rough, draw4.sh): the lit
still's mean luma on the raster's upper teeth px, the set moved across and down. Written after the first numbers were seen (a check, no bar)."""
import sys, json
src=open('/tmp/vh/seam/shade_sum.py').read()
i=src.index("for nm, SET in (("); pre=src[:i]
t=sys.argv[1]; TIER=t
sys.argv=['x',f'public/assets/men/vince-head.{t}.glb',f'/tmp/vh/pw/laugh.{t}.json','t','300,330,900,650','cam=0,1.25,0.898,-0.827,1.26,0,13.3']
exec(pre)
SET=shaded
inT = np.zeros(len(T), bool); inT[:len(T0)] = SET[T0].any(1)
rr, cc = np.nonzero((tsub >= 0) & inT[np.clip(tsub, 0, None)])
pxid = ((ra + rr + y0b) // S) * WP + (ca + cc + x0b) // S; hold = np.unique(pxid); hy, hx = hold // WP, hold % WP
B={'theLeftCornersFold':[430,410,560,530],'theRightCornersFold':[690,410,790,530],'overTheUpperRow':[560,410,690,530],'underTheLowerRow':[520,520,720,640]}
out=np.ones(len(hold),bool); r={}
for k,(a,b,c,d_) in B.items():
    ins=(hx>=a)&(hx<c)&(hy>=b)&(hy<d_); r[k]=int(ins.sum())
    if k!='underTheLowerRow': out&=~ins
print(sys.argv[1] if False else TIER,'shaded points',int(SET.sum()),'px that hold a triangle with a shaded corner',len(hold),'box x',hx.min(),hx.max(),'y',hy.min(),hy.max(),r,'outside the three',int(out.sum()), (int(hx[out].min()),int(hy[out].min()),int(hx[out].max()),int(hy[out].max())) if out.any() else None)
# where the lower teeth and upper teeth stand
for nm,k in (('upper teeth',5),('lower teeth',6)):
    R_,C_=np.nonzero(shows[ra:rb,ca:cb]==k)
    if len(R_): print('  ',nm,'x',(ca+C_.min()+x0b)//S,(ca+C_.max()+x0b)//S,'y',(ra+R_.min()+y0b)//S,(ra+R_.max()+y0b)//S)
if TIER != 'rough': sys.exit(0)
from PIL import Image as _I
A_=np.asarray(_I.open('/tmp/vh/lit/crest/rough/vince_rough_cam_laugh.png').convert('RGB')).astype(float); L_=0.2126*A_[:,:,0]+0.7152*A_[:,:,1]+0.0722*A_[:,:,2]
full=np.zeros((HP*S, WP*S), bool); full[y0b:y0b+shows.shape[0], x0b:x0b+shows.shape[1]] = (shows==5)[:HP*S-y0b, :WP*S-x0b]
sh=full.reshape(HP,S,WP,S).mean((1,3)); U=sh>=0.9; ys,xs=np.nonzero(U)
print('px that are 0.9 or more upper teeth in the raster:', len(xs), '; the lit still\'s mean luma on them, the set moved across by dx px:', {dx: round(float(L_[ys, np.clip(xs+dx,0,WP-1)].mean()),1) for dx in (-74,-40,-20,-8,-4,-2,0,2,4,8,20,40,74)}, '; moved down by dy:', {dy: round(float(L_[np.clip(ys+dy,0,HP-1), xs].mean()),1) for dy in (-25,-8,-4,-2,0,2,4,8,25)})
