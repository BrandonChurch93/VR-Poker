# B6314 (5): one strip from the six plain film stills (draw3): columns nights 21, 26, 28; today's join above, trial (B) below. Each cell is a crop
# of the still at drawn size (one pixel for one pixel, no scaling); the same window in the upper and the lower cell of a night, centred on the
# pixel of the elbow's joint (forearm_R) in today's still. Words stand in the margins alone; nothing is drawn on a cell.
import json,sys,math
from PIL import Image,ImageDraw,ImageFont,ImageChops
D='/dev/shm/b6314/d'; N=[21,26,28]; CW,CH=420,340; LM,TM,G=176,58,8
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
except Exception: F=ImageFont.load_default()
S=Image.new('RGB',(LM+3*CW+2*G+G,TM+2*CH+G+G),(255,255,255)); dr=ImageDraw.Draw(S)
rep=[]
for c,n in enumerate(N):
    J={f:json.load(open('%s/%s.%d/draw3.json'%(D,f,n))) for f in ('today','trial')}
    I={f:Image.open('%s/%s.%d/E1.png'%(D,f,n)).convert('RGB') for f in ('today','trial')}
    W,H=I['today'].size; ex,ey=J['today']['bones']['forearm_R']['px']
    x0=min(max(0,ex-CW//2),W-CW); y0=min(max(0,ey-CH//2),H-CH)
    for r,f in enumerate(('today','trial')):
        S.paste(I[f].crop((x0,y0,x0+CW,y0+CH)),(LM+c*(CW+G),TM+r*(CH+G)))
    dr.text((LM+c*(CW+G),8),'night %d, film, age %d of "%s"'%(n,J['today']['AGE'],J['today']['action']),fill=(0,0,0),font=F)
    dr.text((LM+c*(CW+G),26),'window x %d to %d, y %d to %d of 1280 x 960'%(x0,x0+CW,y0,y0+CH),fill=(0,0,0),font=F)
    a,b=J['today']['bones'],J['trial']['bones']
    mv=lambda k: 1000*math.dist(a[k]['at'],b[k]['at']); pv=lambda k: math.dist(a[k]['px'],b[k]['px'])
    diff=ImageChops.difference(I['today'],I['trial']).convert('L'); nd=sum(1 for v in diff.tobytes() if v>0)
    rep.append(dict(night=n,window=[x0,y0,x0+CW,y0+CH],tick=[J['today']['tick'],J['trial']['tick']],age=[J[f]['tick']-J[f]['since'] for f in J],action=[J[f]['action'] for f in J],
      joint_today_mm=[round(1000*v,1) for v in a['forearm_R']['at']],joint_trial_mm=[round(1000*v,1) for v in b['forearm_R']['at']],joint_px=[a['forearm_R']['px'],b['forearm_R']['px']],
      joint_move_mm=round(mv('forearm_R'),1),joint_move_px=round(pv('forearm_R'),1),hand_move_mm=round(mv('hand_R'),1),hand_move_px=round(pv('hand_R'),1),shoulder_move_mm=round(mv('upper_arm_R'),1),
      pixels_differing=nd,share_pct=round(100.0*nd/(W*H),3)))
for r,(t1,t2) in enumerate((("today's join","6a6963ec"),("trial (B)","5c91bd85"))):
    dr.text((8,TM+r*(CH+G)+8),t1,fill=(0,0,0),font=F); dr.text((8,TM+r*(CH+G)+26),t2,fill=(0,0,0),font=F); dr.text((8,TM+r*(CH+G)+44),'+ keysend.ts 7ed25e2f',fill=(0,0,0),font=F)
S.save(sys.argv[1]); json.dump(rep,open(sys.argv[2],'w'),indent=1); print(S.size); [print(json.dumps(x)) for x in rep]
