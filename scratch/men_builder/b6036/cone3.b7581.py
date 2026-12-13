# B7581 (6): sums only. Runs my own cone.py of B7556 (numbers typed from the table's files and my prints) for new eyes. No repo file read, no repo process.
import io,contextlib,math
ns={}
with contextlib.redirect_stdout(io.StringIO()): exec(open('out/work/men/b7556/cone.py').read(),ns)
run,tv,thv,td,thd,boxhit=ns['run'],ns['tv'],ns['thv'],ns['td'],ns['thd'],ns['boxhit']
print("#### AS SET ON B7551 (the close eyes of 1:02 AM)")
run("VINCE close B7551",(-0.25,0.9,0.33),(-0.373,0.765,0.057),35,tv,thv)
run("DONNIE close B7551",(0.25,0.9,0.31),(0.366,0.765,0.039),35,td,thd)
print("#### LOW EYES, candidates")
C=[("VINCE low a",(-0.215,0.800,0.020),(-0.376,0.765,0.020),40,tv,thv),("VINCE low b",(-0.245,0.805,-0.075),(-0.385,0.770,0.020),40,tv,thv),("VINCE low c",(-0.230,0.815,-0.050),(-0.385,0.772,0.022),40,tv,thv),
   ("DONNIE low a",(0.200,0.800,0.035),(0.357,0.762,0.035),40,td,thd),("DONNIE low b",(0.215,0.805,-0.060),(0.365,0.768,0.030),40,td,thd),("DONNIE low c",(0.205,0.815,0.110),(0.365,0.768,0.020),40,td,thd)]
for c in C: run(*c)
for who,place,c0,y0,c1,y1,top,tg in [("Vince low b",(-0.245,0.805,-0.075),(-0.395,0.026),90,(-0.350,0.088),105,0.794,tv),("Vince low c",(-0.230,0.815,-0.050),(-0.395,0.026),90,(-0.350,0.088),105,0.794,tv),("Donnie low a",(0.200,0.800,0.035),(0.343,0.007),90,(0.388,0.070),104,0.776,td),("Donnie low b",(0.215,0.805,-0.060),(0.343,0.007),90,(0.388,0.070),104,0.776,td),("Donnie low c",(0.205,0.815,0.110),(0.343,0.007),90,(0.388,0.070),104,0.776,td)]:
    for n,p in tg.items():
        h0=boxhit(c0,y0,top,place,p); h1=boxhit(c1,y1,top,place,p); L=math.dist(place,p)
        print(f"  {who} | eye line to {n}: enters pile 0's box {'never' if h0 is None else f'{(1-h0)*L*1000:.0f} mm before the target'} | enters pile 1's box {'never' if h1 is None else f'{(1-h1)*L*1000:.0f} mm before the target'}")
