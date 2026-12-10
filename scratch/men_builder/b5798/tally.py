import sys, math, collections; sys.path.insert(0,'out/work/men/b5762')
from model import *
from final import NEW
T0=4000; K=4
def run(tier,ls,name):
    data=prepare('out/work/men/b5762/yawpos.%s.txt'%tier)
    look=[k[0] for k in data if abs(k[0])<1e-6][0]
    tot=dict(cuts=0,steps=0,over60=0,over=0,overCuts=0); rows=[]
    for sip in ('sip.1','sip.2'):
        row=ROW[sip]
        W={r['i']:r for r in data[(look,sip,'W')]}
        def pos(r,k='H'):
            y=0.0 if r['Y'] is None else r['Y']*(1-eff(r['ch'],ls,r['Y'])); return rot(r['u'][k],r['C'],y),y
        own=[0.0]*row['steps']
        for s in range(1,row['steps']): own[s]=dist(pos(W[s-1])[0],pos(W[s])[0])
        wy={s:pos(W[s])[1] for s in range(row['steps'])}
        for last in range(row['steps']-1):
            recs=data[(look,sip,'C%d'%last)]; byi={r['i']:r for r in recs}
            was,wasy=pos(byi[-1]); wasStep=last; isOver=False; wasu=byi[-1]['u']['H']; wasC=byi[-1]['C']
            for e in range(24):
                r=byi.get(e)
                if r is None: break
                a,nm,step,mix=r['ch'][0]
                if not (a=='PLAYS' and nm==sip): break
                at,y=pos(r)
                if not (row['grab']<step<row['back']):
                    mm=dist(was,at); sipStep=own[step] if step==wasStep+1 else (own[wasStep] if step==wasStep-1 else 0.0)
                    tot['steps']+=1
                    if mm>60: tot['over60']+=1
                    isbar=mm>60 and mm>sipStep+1.0
                    if isbar: tot['over']+=1; isOver=True
                    # parts: the clip's own step with no turn; the whole sip's turn on that step; the cut's turn
                    clip=dist(wasu,r['u']['H'])
                    wturn=(wy[step]-wy[wasStep]) if abs(step-wasStep)==1 else float('nan')
                    rows.append(dict(sip=sip,last=last,e=e+1,step=step,frm=wasStep,mm=mm,own=sipStep,clip=clip,turn=y-wasy,yaw=y,wturn=wturn,wyaw=wy[step],bar=isbar,tick=T0+(last+1)*K+e*K,dir='home fwd' if step>wasStep else 'home back'))
                was,wasy=at,y; wasStep=step; wasu=r['u']['H']
            tot['cuts']+=1
            if isOver: tot['overCuts']+=1
    return tot,rows
if __name__=='__main__':
    for tier in ('rough','film'):
        for name,ls in (('bb21df51 lists',NOW),('the list (b6d9ada6)',NEW)):
            tot,rows=run(tier,ls,name)
            m=max(rows,key=lambda r:r['mm']); mb=max([r for r in rows if r['bar']],key=lambda r:r['mm'])
            print(tier,name,'a cutter:',tot,'x44:',{k:v*44 for k,v in tot.items()},'longest %.1f (%s C%d e%d step %d own %.1f)'%(m['mm'],m['sip'],m['last'],m['e'],m['step'],m['own']),'longest over bar %.1f (%s C%d e%d step %d own %.1f)'%(mb['mm'],mb['sip'],mb['last'],mb['e'],mb['step'],mb['own']))
