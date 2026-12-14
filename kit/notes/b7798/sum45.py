# 45.395's read (1), named and forecast there first. On ONE read-only copy of T (/tmp/b7832.T.png), zero starts.
# For each seat: a mask of the stack's two colours; two outlines fitted to it (centre, turn; one shared length and width); their common area; the second's shift.
import numpy as np, math
from PIL import Image
from scipy.optimize import minimize
im=np.asarray(Image.open('/tmp/b7832.T.png').convert('RGB')).astype(float)
PXMM=285/500.0                       # the bar: 285 pixels for 500 mm (45.395)
fill=im[619,612]; band=im[619,636]
print('fill colour',fill.astype(int).tolist(),'band colour',band.astype(int).tolist(),'; pixels a mm %.4f'%PXMM)
# my eye's corners (45.395): centre x, y in full pixels, turn in degrees (the long side from the picture's x axis, y down)
seats={'boss 14':((635.9,619.5,0),(661.1,654.5,-11.9)),'slick 17':((568.6,815.2,90),(594.2,849.8,78.7)),'kid 19':((983.1,804.4,90),(1008.9,839.1,78.6)),'you 4':((607.9,977.9,0),(633.5,1012.6,-11.9))}
def corners(cx,cy,deg,w,h):
    a=math.radians(deg); ux,uy=math.cos(a),math.sin(a); vx,vy=-uy,ux
    return [(cx+sx*w/2*ux+sy*h/2*vx, cy+sx*w/2*uy+sy*h/2*vy) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]
def area(P): return abs(sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))))/2 if len(P)>2 else 0.0
def clip(S,C):                         # Sutherland and Hodgman; both convex
    out=S
    if area(C) and sum(C[i][0]*C[(i+1)%4][1]-C[(i+1)%4][0]*C[i][1] for i in range(4))<0: C=C[::-1]
    for i in range(len(C)):
        a,b=C[i],C[(i+1)%len(C)]; inp=out; out=[]
        def side(p): return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
        for j in range(len(inp)):
            p,q=inp[j],inp[(j+1)%len(inp)]; sp,sq=side(p),side(q)
            if sp>=0: out.append(p)
            if (sp>=0)!=(sq>=0):
                t=sp/(sp-sq); out.append((p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])))
        if not out: return []
    return out
def cover(X,Y,cx,cy,deg,w,h):
    a=math.radians(deg); ux,uy=math.cos(a),math.sin(a)
    u=(X-cx)*ux+(Y-cy)*uy; v=-(X-cx)*uy+(Y-cy)*ux
    return np.clip(0.5-np.maximum(np.abs(u)-w/2,np.abs(v)-h/2),0,1)
for name,(r1,r2) in seats.items():
    x0,y0=int(min(r1[0],r2[0]))-60,int(min(r1[1],r2[1]))-60; x1,y1=x0+150,y0+150
    sub=im[y0:y1,x0:x1]
    M=((np.abs(sub-fill).sum(2)<60)|(np.abs(sub-band).sum(2)<60)).astype(float)
    Y,X=np.mgrid[y0:y1,x0:x1]; X=X+0.5; Y=Y+0.5
    def loss(p):
        U=np.maximum(cover(X,Y,p[0],p[1],p[2],p[6],p[7]),cover(X,Y,p[3],p[4],p[5],p[6],p[7]))
        return ((M-U)**2).sum()
    p0=[*r1,*r2,74.0,34.0]; best=None
    for _ in range(3):
        r=minimize(loss,p0,method='Nelder-Mead',options={'xatol':0.01,'fatol':0.01,'maxiter':6000}); p0=r.x
        if best is None or r.fun<best.fun: best=r
    p=best.x; w,h=p[6],p[7]
    U=np.maximum(cover(X,Y,*p[0:3],w,h),cover(X,Y,*p[3:6],w,h))
    inside=(M*U).sum()/max(1,U.sum()); maskin=(M*U).sum()/max(1,M.sum())
    def common(W,H): return area(clip(corners(*p[0:3],W,H),corners(*p[3:6],W,H)))
    BW,BH=134*PXMM,63*PXMM
    dx,dy=(p[3]-p[0])/PXMM,(p[4]-p[1])/PXMM
    a=math.radians(p[2]); along=dx*math.cos(a)+dy*math.sin(a); across=-dx*math.sin(a)+dy*math.cos(a)
    ci=common(w,h)/PXMM**2; cb=common(BW,BH)/PXMM**2
    print('%-9s mask %d px; fitted inside %.1f by %.1f px = %.1f by %.1f mm; turns %.1f and %.1f (apart %.1f); second from first %.1f along, %.1f across mm (%.1f mm); of the fit on mask %.3f, of the mask in the fit %.3f; common area: fitted inside %.0f mm2 (%.0f in 100), the box 134 by 63 at the fitted centres %.0f mm2 (%.0f in 100)'%(name,M.sum(),w,h,w/PXMM,h/PXMM,p[2],p[5],p[5]-p[2],along,across,math.hypot(dx,dy),inside,maskin,ci,100*ci/(w*h/PXMM**2),cb,100*cb/(134*63)))
