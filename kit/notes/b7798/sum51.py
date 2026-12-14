# 45.408's sum, named and forecast there first. BY SUM, weak, zero starts. sum33's road (the world's path of a man's five, the pile under a stack's END read each count)
# beside the CARRIED counts of a man's hand (touch, let go; STATED, B7814 2): on which counts does a stack's landing place (move.to: onmove.ts l.31, the path's end
# while the world moves it, where it lies after) rise, and is the stack then drawn by that place (placeOnMove, handsteps.ts l.296: "goes" and "landed" read move.to;
# "stands" and "rides" do not)?
import io,contextlib,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.chdir(sys.path[0])
with contextlib.redirect_stdout(io.StringIO()):
    import sum33 as W
S=W.S; ps=W.ps; SEATS=W.SEATS; CNT={"Donnie":(20,44),"Vince":(12,40),"Sal":(20,44)}
def lv_list(men,tick):
    out=[]
    for k in W.order:
        p=ps[k]
        if p['man'] in men and p['end']<=tick: out.append((S.rect(p['t'][0],p['t'][1],p['y1']),1+max([l for (r,l,_) in out if S.inside(r,*p['t'])],default=0),k))
    return out
def to_level(k,men,tick):
    L=lv_list(men,tick); p=ps[k]
    for (r,l,kk) in L:
        if kk==k: return l-1            # it lies: the levels under it
    return max([l for (r,l,_) in L if S.inside(r,*p['t'])],default=0)   # on its way: the pile under its end now
for man in (0,1,2):
    seat=SEATS[man]; touch,let=CNT[seat]; mine=[k for k in range(15) if ps[k]['man']==man]
    rises=[]
    for k in mine:
        prev=to_level(k,(man,),0)
        for tick in range(1,70):
            cur=to_level(k,(man,),tick)
            if cur!=prev: rises.append((tick,ps[k]['key'][1],(cur-prev)*6,"lies" if ps[k]['end']<=tick else "on its way"))
            prev=cur
    ends=sorted(ps[k]['end'] for k in mine)
    last=max([r[0] for r in rises],default=0)
    drawn=[r for r in rises if r[0]>let]
    print(f"{seat}: the world's rests at counts {ends}; his hand: touch {touch}, let go {let} (CARRIED). The landing place's height changes {len(rises)} times, at counts {sorted(set(r[0] for r in rises))}, by mm {sorted(set(r[2] for r in rises))}; the last at {last}: {let-last} counts BEFORE the let go. Changes after the let go (drawn in the go or landed): {len(drawn)}")
    print("     ",sorted(rises))
