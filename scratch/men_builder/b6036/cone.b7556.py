# B7556 (4): sums only. Numbers typed from the table's files (layout.ts, kinds.ts), room/layout.ts and my prints. No repo file read, no repo process.
import math
F=0.74
def cam(place,aim,fov,asp=2720/1530):
    px,py,pz=place; f=[aim[i]-place[i] for i in range(3)]; n=math.sqrt(sum(c*c for c in f)); f=[c/n for c in f]
    r=[f[1]*0-f[2]*1, f[2]*0-f[0]*0, f[0]*1-f[1]*0]; r=[-f[2],0,f[0]]; rn=math.hypot(r[0],r[2]); r=[c/rn for c in r]
    u=[r[1]*f[2]-r[2]*f[1], r[2]*f[0]-r[0]*f[2], r[0]*f[1]-r[1]*f[0]]
    t=math.tan(math.radians(fov/2))
    def proj(p):
        d=[p[i]-place[i] for i in range(3)]; z=sum(d[i]*f[i] for i in range(3)); x=sum(d[i]*r[i] for i in range(3)); y=sum(d[i]*u[i] for i in range(3))
        return (x/(z*t*asp) if z>1e-6 else 9, y/(z*t) if z>1e-6 else 9, z)
    return proj,n,math.degrees(math.asin(-f[1]))
def cyl(name,x,z,r,h,y0=F): return dict(name=name,kind='cyl',x=x,z=z,r=r,y0=y0,y1=y0+h)
def box(name,x,z,hx,hz,h,y0=F): return dict(name=name,kind='cyl',x=x,z=z,r=math.hypot(hx,hz),y0=y0,y1=y0+h)  # its round hull, the wider reading
def inside(t,p): return t['y0']<=p[1]<=t['y1'] and math.hypot(p[0]-t['x'],p[2]-t['z'])<=t['r']
def seg_hits(t,a,b,stop=0.985):
    for i in range(1,400):
        s=i/400*stop; p=[a[k]+(b[k]-a[k])*s for k in range(3)]
        if inside(t,p): return s
    return None
def least_gap(t,a,b):
    g=9
    for i in range(1,400):
        s=i/400; p=[a[k]+(b[k]-a[k])*s for k in range(3)]
        dy=max(t['y0']-p[1],p[1]-t['y1'],0); dr=max(math.hypot(p[0]-t['x'],p[2]-t['z'])-t['r'],0); g=min(g,math.hypot(dy,dr))
    return g
def run(title,place,aim,fov,targets,things):
    proj,dist,pitch=cam(place,aim,fov)
    print(f"== {title}: place {place} aim {aim} angle {fov} deg | eye to aim {dist*1000:.0f} mm, looks {pitch:.1f} deg down | frame at the aim {2*dist*math.tan(math.radians(fov/2))*2720/1530*1000:.0f} by {2*dist*math.tan(math.radians(fov/2))*1000:.0f} mm, {2720/(2*dist*math.tan(math.radians(fov/2))*2720/1530*1000):.1f} px a mm")
    for n,p in targets.items():
        x,y,z=proj(p); print(f"  target {n} {p}: frame x {x:+.2f} y {y:+.2f} (inside is -1 to +1), {z*1000:.0f} mm deep")
    for t in things:
        pts=[(t['x']+t['r']*math.cos(a),yy,t['z']+t['r']*math.sin(a)) for a in [i*math.pi/8 for i in range(16)] for yy in (t['y0'],t['y1'])]
        pr=[proj(p) for p in pts]; infr=sum(1 for x,y,z in pr if abs(x)<=1 and abs(y)<=1 and z>0)
        hits=[(n,seg_hits(t,place,p)) for n,p in targets.items()]; hit=[n for n,s in hits if s is not None]
        gap=min(least_gap(t,place,p) for p in targets.values())
        dn=min(math.dist(place,p) for p in pts)
        print(f"  {t['name']}: {infr} of 32 rim points in the frame | between the eye and: {', '.join(hit) if hit else 'none'} | least gap to an eye line {gap*1000:.0f} mm | nearest to the eye {dn*1000:.0f} mm")
# Vince, tick 68,404 (count 92)
tv={'pads mid':(-0.376,0.754,0.020),'wrist':(-0.475,0.849,0.064),'pile0 top, centre side, -z end':(-0.3625,0.794,-0.042),'pile0 top, centre side, +z end':(-0.3625,0.794,0.092),'pile0 foot, centre side, middle':(-0.3625,0.741,0.025),'pile0 top middle':(-0.394,0.794,0.025)}
thv=[cyl("Vince's glass (key 16)",-0.39,-0.112,0.039,0.085),cyl("Vince's roll 0 (key 17)",-0.275,0.008,0.033,0.054),cyl("a second roll if he has one",-0.205,0.008,0.033,0.054),cyl("a third roll if he has one",-0.135,0.008,0.033,0.054),
 box("Vince's pile 1 (-0.350, 0.088), 9 high",-0.350,0.088,0.067,0.0315,0.057),cyl("the pot's disc, to 0.81 high",0,0,0.16,0.07),cyl("the ashtray (key 6)",-0.152,0.182,0.069,0.03),cyl("the keys (key 5)",-0.39,0.2,0.045,0.008),
 cyl("the lamp chain's handle",-0.14,0.03,0.01,0.36,1.30),box("the player's money, 17 high",-0.295,0.321,0.09,0.06,0.108),cyl("Vince's row of cards if laid, flat",-0.26,-0.154,0.09,0.001),cyl("the deck (key 11)",-0.027,-0.367,0.055,0.02),box("Sal's money",-0.253,-0.29,0.09,0.06,0.06)]
run("VINCE mid",(-0.19,0.93,-0.12),(-0.376,0.765,0.020),40,tv,thv)
# Donnie, tick 38,936 (count 68)
td={'pads mid':(0.357,0.749,0.040),'wrist':(0.433,0.829,-0.039),'pile0 top, centre side, -z end':(0.3115,0.776,-0.060),'pile0 top, centre side, +z end':(0.3115,0.776,0.074),'pile0 foot, centre side, middle':(0.3115,0.741,0.007),'where the pads go in, pile0 top':(0.357,0.776,0.040)}
thd=[cyl("Donnie's glass (key 18)",0.398,-0.143,0.039,0.085),cyl("Donnie's roll 0 (key 19)",0.462,-0.012,0.033,0.054),cyl("the whiskey bottle (key 3)",0.328,0.199,0.046,0.28),cyl("the player's glass (key 2)",0.238,0.328,0.039,0.085),
 box("the lighter (key 7)",0.408,0.264,0.034,0.007,0.07),cyl("die (0.088, 0.158)",0.088,0.158,0.012,0.016),cyl("die (0.131, 0.145)",0.131,0.145,0.012,0.016),cyl("the pot's disc, to 0.81 high",0,0,0.16,0.07),
 box("Donnie's pile 1 (0.388, 0.070), 6 high",0.388,0.070,0.067,0.0315,0.038),cyl("Donnie's row of cards if laid, flat",0.255,-0.051,0.09,0.001),cyl("the discards (key 12), flat",0.141,-0.217,0.07,0.002),
 box("top up stack in the air (0.449, 0.832, 0.030)",0.449,0.030,0.067,0.0315,0.006,0.829),box("top up stack in the air (0.454, 0.902, 0.001)",0.454,0.001,0.067,0.0315,0.006,0.899),box("top up stack in the air (0.487, 0.932, 0.007)",0.487,0.007,0.067,0.0315,0.006,0.929)]
run("DONNIE mid",(0.17,0.93,0.12),(0.357,0.762,0.035),40,td,thd)
# The piles' true boxes in plan (not the round hull): does an eye line cross pile 1 under its top before it reaches the target?
def boxhit(c,yaw,top,a,b):
    u=(math.cos(math.radians(yaw)),math.sin(math.radians(yaw))); v=(-u[1],u[0]); first=None
    for i in range(1,2000):
        s=i/2000; p=[a[k]+(b[k]-a[k])*s for k in range(3)]; d=(p[0]-c[0],p[2]-c[1])
        if abs(d[0]*u[0]+d[1]*u[1])<=0.067 and abs(d[0]*v[0]+d[1]*v[1])<=0.0315 and F<=p[1]<=top: first=s; break
    return first
for who,place,c0,y0,c1,y1,top,tg in [("Vince",(-0.19,0.93,-0.12),(-0.395,0.026),90,(-0.350,0.088),105,0.794,tv),("Donnie",(0.17,0.93,0.12),(0.343,0.007),90,(0.388,0.070),104,0.776,td)]:
    for n,p in tg.items():
        h0=boxhit(c0,y0,top,place,p); h1=boxhit(c1,y1,top,place,p); L=math.dist(place,p)
        print(f"  {who} | eye line to {n}: enters pile 0's box {'never' if h0 is None else f'{(1-h0)*L*1000:.0f} mm before the target'} | enters pile 1's box {'never' if h1 is None else f'{(1-h1)*L*1000:.0f} mm before the target'}")
