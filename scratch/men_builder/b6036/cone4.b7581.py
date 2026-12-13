# B7581 (6): sums only, the four eyes offered. Runs my own cone.py of B7556 for its numbers. No repo file read, no repo process.
import io,contextlib,math
ns={}
with contextlib.redirect_stdout(io.StringIO()): exec(open('out/work/men/b7556/cone.py').read(),ns)
run,tv,thv,td,thd,boxhit=ns['run'],ns['tv'],ns['thv'],ns['td'],ns['thd'],ns['boxhit']
E=[("VINCE over (the 1:17 AM place, re-aimed, 50)",(-0.19,0.93,-0.12),(-0.405,0.790,0.035),50,tv,thv,(-0.395,0.026),90,(-0.350,0.088),105,0.794),
   ("VINCE low",(-0.245,0.805,-0.075),(-0.395,0.785,0.025),50,tv,thv,(-0.395,0.026),90,(-0.350,0.088),105,0.794),
   ("DONNIE over (the 1:17 AM place, re-aimed, 50)",(0.17,0.93,0.12),(0.385,0.785,0.010),50,td,thd,(0.343,0.007),90,(0.388,0.070),104,0.776),
   ("DONNIE low",(0.200,0.800,0.035),(0.375,0.780,0.015),50,td,thd,(0.343,0.007),90,(0.388,0.070),104,0.776)]
for t,place,aim,fov,tg,th,c0,y0,c1,y1,top in E:
    run(t,place,aim,fov,tg,th)
    for n,p in tg.items():
        h0=boxhit(c0,y0,top,place,p); h1=boxhit(c1,y1,top,place,p); L=math.dist(place,p)
        print(f"  true boxes | eye line to {n}: enters pile 0's box {'never' if h0 is None else f'{(1-h0)*L*1000:.0f} mm before the target'} | enters pile 1's box {'never' if h1 is None else f'{(1-h1)*L*1000:.0f} mm before the target'}")
