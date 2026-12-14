# The way OUT of a SPLIT pot (index.ts l.168 to l.171: potTo for each winner in one loop on one tick). By sum, weak. No engine, no line of the repo run.
# sum20's pot (sum19's outlines, clipped area, way). Each winner holds ten; a share is the whole part of the pot by the winners (l.170); what is left stays.
import math,sys
sys.argv=['x']; import sum20 as Z
S=Z.S; TH=S.TH
def split(picks,winners,gapc=3):
    pot=sorted(Z.pot_of(picks),key=lambda t:t['id']); share=len(pot)//len(winners); ps=[]; rest={}; stays=[]
    for man in winners:
        mine=pot[:share]; pot=pot[share:]; piles=S.PILES[man]; have=[5,5]; sends=[]
        for n,t in enumerate(mine):
            pile=0 if have[0]<=have[1] else 1; have[pile]+=1; sends.append((t,pile,n))
        for k,(t,pile,n) in enumerate(sorted(sends,key=lambda s:(-s[0]['lev'],s[2]))):
            tx,tz,deg=piles[pile]; far=math.hypot(tx-t['x'],tz-t['z']); sm=min(0.07,0.4*far); fly=max(1,round(60*max(0.22,(far-sm)*0.55))); T0=gapc*k
            ps.append(dict(t=t,man=man,pile=pile,T0=T0,fly=fly,end=T0+fly+17,f=(t['x'],t['lev']*TH-TH/2,t['z']),to=(tx,tz),l=(tx-(tx-t['x'])/far*sm,tz-(tz-t['z'])/far*sm),y0=t['yaw'],y1=math.radians(deg),arc=0.12*far+0.02))
        for i in (0,1): rest[(man,i)]=[S.rect(piles[i][0],piles[i][1],math.radians(piles[i][2])),5]
    stays=pot
    inpot=set(); inpile=set(); inm=set(); under=set()
    for tick in range(1,max(p['end'] for p in ps)+1):
        for p in ps:
            if p['end']==tick: rest[(p['man'],p['pile'])][1]+=1
        seen=[]
        for k,p in enumerate(ps):
            n=tick-p['T0']
            if n<=0 or tick>=p['end']: continue
            u=rest[(p['man'],p['pile'])][1]*TH
            if n<p['fly']:
                s=n/p['fly']; x=p['f'][0]+(p['l'][0]-p['f'][0])*s; z=p['f'][2]+(p['l'][1]-p['f'][2])*s
                y=max(TH/2,p['f'][1]+(TH/2+u-p['f'][1])*s+p['arc']*4*s*(1-s)); yaw=p['y0']+(p['y1']-p['y0'])*s
            else:
                s=(n-p['fly'])/17; e=1-(1-s)**2; x=p['l'][0]+(p['to'][0]-p['l'][0])*e; z=p['l'][1]+(p['to'][1]-p['l'][1])*e; y=TH/2+u; yaw=p['y1']
            seen.append((k,S.rect(x,z,yaw),y))
        for a,(k,R,y) in enumerate(seen):
            for k2,q in enumerate(ps):
                if tick<=q['T0'] and TH-abs(y-q['f'][1])>0.001 and S.cut(R,q['t']['R'])>1e-6: inpot.add((k,k2))
            for t in stays:
                if TH-abs(y-(t['lev']*TH-TH/2))>0.001 and S.cut(R,t['R'])>1e-6: inpot.add((k,t['id']))
            for (man,i),(Rq,cnt) in rest.items():
                for L in range(1,cnt+1):
                    if TH-abs(y-(L*TH-TH/2))>0.001 and S.cut(R,Rq)>1e-6: inpile.add((k,man,i,L))
            for (k2,R2,y2) in seen[:a]:
                if TH-abs(y-y2)>0.001 and S.cut(R,R2)>1e-6: inm.add((k2,k))
    # a piece that begins its way while a piece that still lies holds its middle from above (taken from under one that lies)
    for k,p in enumerate(ps):
        for k2,q in enumerate(ps):
            if q['T0']>p['T0'] and q['t']['lev']>p['t']['lev'] and S.inside(q['t']['R'],p['t']['x'],p['t']['z']): under.add((k,k2))
        for t in stays:
            if t['lev']>p['t']['lev'] and S.inside(t['R'],p['t']['x'],p['t']['z']): under.add((k,t['id']))
    two=sum(1 for (a,b) in inm if ps[a]['man']!=ps[b]['man']); n=len(ps)
    return f"in a piece that still lies in the pot {len(inpot):2}; taken from under one that still lies over its middle {len(under):2}; both on their way {len(inm):2} of {n*(n-1)//2} (two men's {two}); in a stack of a pile of the winners' {len(inpile):2}; stays {[t['id'] for t in stays]}"
if __name__=="__main__":
    N=("Donnie","Vince","Sal"); P=S.PICKS['8f1ae744 (FORM A at 400)']
    for w in ((0,1),(1,0),(0,2),(2,0),(1,2),(2,1),(0,1,2)):
        print(f"to {' and '.join(N[i] for i in w):22}: {split(P,w)}")
    for name in ("bad9bef0 as typed","LOWEST"): print(f"{name}, to Donnie and Vince: {split(S.PICKS[name],(0,1))}")
