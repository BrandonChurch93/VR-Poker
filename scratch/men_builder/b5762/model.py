import sys, math; sys.path.insert(0,'out/work/men/b5762')
from load import *
ROW={'sip.1':dict(grab=9,back=34,steps=43,top=19,lowers=24),'sip.2':dict(grab=9,back=34,steps=43,top=19,lowers=24)}
EASE=6
def smooth(t):
    x=max(0.0,min(1.0,t)); return x*x*(3-2*x)
class Lists:
    def __init__(s,fall,minus,rise=None,plus=(8,2)):
        s.fall=fall; s.minus=minus; s.rise=rise; s.plus=plus
NOW=Lists([1/6]*6,[0.03,0.04,0.04]+[0.89/6]*6)
def share(row,step,ls):               # sipShareAt with his release
    if row['grab']<=step<=row['back']: return 1.0
    fall=ls.fall
    if fall and step>row['back'] and len(fall)<=row['steps']-1-row['back']:
        done=step-row['back']
        if done>=len(fall): return 0.0
        return min(1.0,max(0.0,1.0-sum(fall[:done])))
    if step<row['grab']:
        rise=ls.rise
        if rise and len(rise)<=row['grab']:
            return 1.0 if step>=len(rise) else min(1.0,sum(rise[:step]))
        over=min(EASE,row['grab']); return 0.0 if over<=0 else smooth((step-(row['grab']-over))/over)
    over=min(EASE,row['steps']-1-row['back']); return 0.0 if over<=0 else 1-smooth((step-row['back'])/over)
def share_side(row,step,ls,side):     # sipSharePlusAt
    if side=='off': return share(row,step,ls)
    if step>=row['grab']: return share(row,step,ls)
    if side=='minus':
        rise=ls.minus; end=row['grab']
        if len(rise)>end: return share(row,step,Lists(None,None))
        return min(1.0,sum(r for i,r in enumerate(rise) if step>=end-len(rise)+1+i))
    steps,before=ls.plus; end=row['grab']-before
    if end<=0: return share(row,step,Lists(None,None))
    over=min(steps,end); return smooth((step-(end-over))/over)
def chain(drawn):
    out=[]
    for part in drawn.split('<'):
        a,name,step,mix,ahead=part.split(':'); out.append((a,name,int(step),None if mix=='' else float(mix)))
    return out
def off_at(ch,ls,side,i=0):           # lookOffAt / plusOffAt
    a,name,step,mix=ch[i]
    own=share_side(ROW[name],step,ls,side) if a=='PLAYS' and name in ROW else 0.0
    if i+1>=len(ch) or mix is None: return own
    before=off_at(ch,ls,side,i+1)
    return before+(own-before)*mix if before>own else own
def eff(ch,ls,Y):                      # lookEased's share for the shoulders, Y in degrees
    off=off_at(ch,ls,'off')
    if Y<0: return off+(off_at(ch,ls,'minus')-off)*smooth(-Y/3.0)
    return off+(off_at(ch,ls,'plus')-off)*smooth(Y/3.0)
def solveY(ch,yaw):                    # the look's own shoulders' yaw from the drawn one, on today's lists; None where all of it is off
    if abs(yaw)<1e-9:
        return 0.0 if eff(ch,NOW,0.0)<1-1e-9 else None
    lo,hi=(yaw*40,yaw) if yaw<0 else (yaw,yaw*40)
    f=lambda Y: Y*(1-eff(ch,NOW,Y))-yaw
    # bisection on |Y| from |yaw| upward
    a,b=yaw,yaw*40
    if f(a)*f(b)>0: return None
    for _ in range(80):
        m=(a+b)/2
        if f(a)*f(m)<=0: b=m
        else: a=m
    return (a+b)/2
def prepare(path):
    L=load(path); out={}
    for look,seqs in L.items():
        for key,seq in seqs.items():
            recs=[]
            for d in seq:
                ch=chain(d['drawn']); Y=solveY(ch,d['yaw'])
                u={k:rot(d[k],d['C'],-d['yaw']) for k in 'RLH'}
                recs.append(dict(i=d['i'],ch=ch,Y=Y,yaw=d['yaw'],u=u,C=d['C'],drawn=d['drawn']))
            out[(look,)+key]=recs
    return out
def place(ch):
    for a,name,step,mix in ch:
        if a=='PLAYS' and name in ROW:
            r=ROW[name]; return 'afterBack' if step>r['back'] else ('beforeGrab' if step<=r['grab'] else 'between')
    return 'rest'
def evaluate(data,ls,parts='RL',bar=60.0):
    res={}
    for key,recs in data.items():
        look=key[0]; prev=None
        for r in recs:
            y=0.0 if r['Y'] is None else r['Y']*(1-eff(r['ch'],ls,r['Y']))
            p={k:rot(r['u'][k],r['C'],y) for k in parts}
            if prev is not None:
                for k in parts:
                    d=dist(prev[k],p[k]); e=res.setdefault((look,k),dict(over=0,longest=0.0,where='',n=0))
                    e['n']+=1
                    if d>bar: e['over']+=1
                    if d>e['longest']: e['longest']=d; e['where']='%s %s %d %s yaw %.2f'%(key[1],key[2],r['i'],place(r['ch']),y)
            prev=p
    return res
if __name__=='__main__':
    for tier in ('rough','film'):
        data=prepare('out/work/men/b5762/yawpos.%s.txt'%tier)
        # 1. the model on today's lists against the tool's own rows
        bad=0; worst=0
        for key,recs in data.items():
            for r in recs:
                if r['Y'] is None: continue
                y=r['Y']*(1-eff(r['ch'],NOW,r['Y'])); worst=max(worst,abs(y-r['yaw']))
                if key[0]==-20.0 and abs(r['Y']+20)>1e-3: bad+=1
        print(tier,'records',sum(len(v) for v in data.values()),'yaw drawn again from the look\'s own: worst difference %.5f deg; records at the -20 look whose own yaw is not -20: %d'%(worst,bad))
        res=evaluate(data,NOW)
        for look in sorted({k[0] for k in res}):
            print('  look %6.1f  R over %3d longest %.1f | L over %3d longest %.1f   (%s)'%(look,res[(look,'R')]['over'],res[(look,'R')]['longest'],res[(look,'L')]['over'],res[(look,'L')]['longest'],res[(look,'R')]['where']))
