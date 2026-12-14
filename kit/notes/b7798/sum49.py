# 45.403's sum, named and forecast there first. BY SUM, zero starts: the lay's pile spots (layout.ts, 8f1ae744, as read in 45.403) and T's fitted shift (sum45.out.txt).
import math
def corners(cx,cy,deg,w,h):
    a=math.radians(deg); ux,uy=math.cos(a),math.sin(a); vx,vy=-uy,ux
    return [(cx+sx*w/2*ux+sy*h/2*vx, cy+sx*w/2*uy+sy*h/2*vy) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]
def area(P): return abs(sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))))/2 if len(P)>2 else 0.0
def clip(S,C):
    if sum(C[i][0]*C[(i+1)%4][1]-C[(i+1)%4][0]*C[i][1] for i in range(4))<0: C=C[::-1]
    out=S
    for i in range(len(C)):
        a,b=C[i],C[(i+1)%len(C)]; inp=out; out=[]
        side=lambda p:(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
        for j in range(len(inp)):
            p,q=inp[j],inp[(j+1)%len(inp)]; sp,sq=side(p),side(q)
            if sp>=0: out.append(p)
            if (sp>=0)!=(sq>=0):
                t=sp/(sp-sq); out.append((p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])))
        if not out: return []
    return out
# the lay's spots in mm (x, z) and the turn in degrees; T's shift in mm and its turn, from sum45 (picture x, y), by seat
lay={'You':((-320,298,0),(-270,344,15)),'Sal':((-276,-323,0),(-230,-260,14)),'left seat (-x)':((-395,26,90),(-350,88,105)),'right seat (+x)':((343,7,90),(388,70,104))}
T={'You':(44.3*1.0,60.6,-11.8,146),'Sal':(44.3,61.2,-11.9,125),'left seat (-x)':(44.4,61.1,-12.2,1735),'right seat (+x)':(45.0,61.1,-12.1,1686)}
def common(a,b): return area(clip(corners(*a,134,63),corners(*b,134,63)))
for s,(a,b) in lay.items():
    dx,dz,dt=b[0]-a[0],b[1]-a[1],b[2]-a[2]; tx,ty,tt,ta=T[s]
    # the lay's turn is about the up axis, T's is in picture axes (y down): a yaw of +d in the lay shows as -d in the picture if x is x and z is y; the common area does not depend on the sign's sense when both are flipped together
    cl=common((a[0],a[1],-a[2]),(b[0],b[1],-b[2]))
    ct=common((a[0],a[1],-a[2]),(a[0]+tx,a[1]+ty,-a[2]+tt))
    cl2=common(a,b)
    print('%-16s lay: second from first %+.0f, %+.0f mm (%.1f), turned %.0f; T: %+.1f, %+.1f mm, turned %.1f; lay less T %+.1f, %+.1f mm; common area by the box: lay %.0f mm2 (the other sense of turn %.0f), T\'s shift on the lay\'s first spot %.0f, T fitted %d'%(s,dx,dz,math.hypot(dx,dz),dt,tx,ty,abs(tt),dx-tx,dz-ty,cl,cl2,ct,ta))
