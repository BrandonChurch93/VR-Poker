# B7814 4, second part: a push of five laid again on the CARRIED rules (the men's builder's, STATED, by the lead's B7814 2) under the table's placeOnMove
# (handsteps.ts l.296: stands at from before the touch; rides with the hold from the touch to the let go; goes from there to move.to, eased 1-(1-u)^2; then landed).
# By sum, weak. No engine, no line of the repo run. One man at a time. Outlines: sum19's rect; "in one another": sum26's depth over 1 mm with the heights met by over 0.1 mm.
# NOT CARRIED, laid as cases: the hold's way (a share s of the flat way from his piles' middle to the pot's middle, even steps, no lift, two fingers alike);
# the second grab's counts (a whole clip later: touch and let go each later by the first's let go); the go's first step (firstStepOf NOT READ: 0.05 of STEPS, or the
# hold's last step and not under 0.01); the turn (as it lay while it stands and rides, turned evenly over the go).
import math,sys
sys.argv=['x']; import sum19 as S, sum20 as P, sum26 as Q
TH=S.TH; MEN=["Donnie","Vince","Sal"]; CNT={"Donnie":(20,44),"Vince":(12,40),"Sal":(20,44)}; MADE=(14,12,13,10,11)
picks=S.PICKS["8f1ae744 (FORM A at 400)"]; pot={t['id']:t for t in P.pot_of(picks)}; world=S.pieces(picks,3)
def run(man,s,grabs,fsmode):
    seat=MEN[man]; piles=S.PILES[man]; t1,l1=CNT[seat]; mid=((piles[0][0]+piles[1][0])/2,(piles[0][1]+piles[1][1])/2); D=(-mid[0]*s,-mid[1]*s)
    mv=[]
    for i,m in enumerate(MADE):
        fx,fz,deg=piles[m%2]; t=pot[f"stack.{seat}.{m}"]; late=l1 if (grabs==2 and i>=3) else 0; touch,let=t1+late,l1+late
        a=(fx+D[0],(m//2)*TH+TH/2,fz+D[1]); b=(t['x'],t['lev']*TH-TH/2,t['z']); far=math.dist(a,b)
        fs=0.05 if fsmode=="0.05" else max(0.01,math.hypot(*D)/(let-touch)); go=max(1,math.ceil(2*far/fs))
        mv.append(dict(m=m,i=i,f=(fx,(m//2)*TH+TH/2,fz),a=a,b=b,y0=math.radians(deg),y1=t['yaw'],touch=touch,let=let,go=go,land=let+go))
    def at(v,k):
        if k<v['touch']: return v['f'],v['y0'],"stands"
        if k<=v['let']:
            u=(k-v['touch'])/(v['let']-v['touch']); return (v['f'][0]+D[0]*u,v['f'][1],v['f'][2]+D[1]*u),v['y0'],"rides"
        if k<v['land']:
            u=(k-v['let'])/v['go']; e=1-(1-u)**2; return tuple(v['a'][j]+(v['b'][j]-v['a'][j])*e for j in range(3)),v['y0']+(v['y1']-v['y0'])*u,"goes"
        return v['b'],v['y1'],"landed"
    lying=[(S.rect(piles[m%2][0],piles[m%2][1],math.radians(piles[m%2][2])),(m//2)*TH+TH/2,m) for m in range(10)]
    met=lambda Ra,ya,Rb,yb: TH-abs(ya-yb)>1e-4 and Q.depth(Ra,Rb)>1e-3
    way={}; inl={}; inland={}; instand={}
    for k in range(1,max(v['land'] for v in mv)+1):
        st=[(v,)+at(v,k) for v in mv]; R=[S.rect(p[0],p[2],y) for (_,p,y,_) in st]
        for x in range(5):
            vx,px,yx,qx=st[x]
            if qx not in("rides","goes"): continue
            for (Rl,yl,m) in lying:
                if met(R[x],px[1],Rl,yl): inl.setdefault((vx['m'],m),[k,k])[1]=k
            for y in range(5):
                if y==x: continue
                vy,py,yy,qy=st[y]
                if not met(R[x],px[1],R[y],py[1]): continue
                if qy in("rides","goes"):
                    if y>x: w=way.setdefault((vx['m'],vy['m']),[k,k,set()]); w[1]=k; w[2].add(qx[0]+qy[0])
                elif qy=="landed": inland.setdefault((vx['m'],vy['m']),[k,k])[1]=k
                else: instand.setdefault((vx['m'],vy['m']),[k,k])[1]=k
    wrest=max(p['end'] for p in world if p['man']==man); last=max(v['land'] for v in mv); G1={0,1,2}
    idx={m:i for i,m in enumerate(MADE)}; across=sum(1 for (a,b) in way if grabs==2 and ((idx[a] in G1)!=(idx[b] in G1)))
    return dict(way=way,inl=inl,inland=inland,instand=instand,last=last,wrest=wrest,go=[v['go'] for v in mv],across=across,let=max(v['let'] for v in mv))
f=lambda d: " ".join(f"{a}/{b}:{v[0]}-{v[1]}"+("("+",".join(sorted(v[2]))+")" if len(v)>2 else "") for (a,b),v in sorted(d.items()))
for fsmode in ("0.05","hold"):
    print(f"== the go's first step: {fsmode}")
    for grabs in (1,2):
        for s in (0,0.5,1):
            for man in range(3):
                r=run(man,s,grabs,fsmode)
                print(f"{MEN[man]:6s} grabs {grabs} s {s}: go counts {r['go']}; way-in-way {len(r['way'])} of 10 (across grabs {r['across']}); in lying {len(r['inl'])}; in his landed {len(r['inland'])}; in his standing {len(r['instand'])}; last lands {r['last']} (world's rest {r['wrest']}: {r['last']-r['wrest']:+d}; after the last let go {r['last']-r['let']:+d})")
                if s==0 or len(sys.argv)>9: print("       way:",f(r['way'])); print("       lying:",f(r['inl'])[:400]); print("       landed:",f(r['inland'])," standing:",f(r['instand']))
