# B7782 4 (i), (ii): the levels AS TYPED on bad9bef0 beside AS TRUE, and the cost of FORM A and of LOWEST as counts. sum15's functions.
# "bad9"  = the form as typed on bad9bef0 (96 places): the stacks on their way are levelled in the LIST's order, each over those before it in
#           the list (l.229, l.235), and the piece is read as if it came to lie last (l.238). The list's order is ASSUMED the order of sending.
# "bad9r" = the same with the list's order assumed the other way round inside each man's push.
# "A96"   = the same 96 places with every level read true (the stacks levelled in the order they come to lie; the piece at its own end).
# "A400"  = FORM A as typed on 8f1ae744 (the coming sorted by end before they are levelled: as typed IS as true in this sum). "A400low" = LOWEST.
# COST: places read for a piece (outlines made), and pair-tests (a level-and-outline test of one stack against one of the heap) for a piece.
# No engine, no vitest, no line of the repo run.
COST=[]
def SENTR(sent):
    out=[]; grp=[]
    for x in sent:
        if grp and (x[0]-grp[-1][0])!=3: out+=grp[::-1]; grp=[]
        grp.append(x)
    return out+grp[::-1]
FA=0
import io,contextlib,math,random,itertools
from fractions import Fraction as F
g={}
with contextlib.redirect_stdout(io.StringIO()): exec(open('/dev/shm/b7766/sum11.py').read().replace('if False:','if False:'),g)
place,corners,holds,sat,gap,offcards,KEYS,SEED=(g[k] for k in ('place','corners','holds','sat','gap','offcards','KEYS','SEED'))
def lvl(heap,x,z): return 1+max([l for (q,qo,l) in heap if holds(q,x,z)],default=0)
def lay(lain,seq):
    heap=lain[:]; p=0
    for (pg,po) in seq:
        l=lvl(heap,pg[0],pg[1]); p+=sum(1 for (q,qo,l2) in heap if l2==l and sat(po,qo)); heap.append((pg,po,l))
    return heap,p
def cast(sends,nots,rule,order,n0=0,lain0=()):
    lain=list(lain0); held=set(); n=n0; pairs=0; global FA,COST; fa=0; cost=[]; sent=[]; SK.clear(); fell=0; later=0; hi=0; least=9.0
    for send in sends:
        way=[]  # (end, g, o) of this send, on their way
        for e,last in [(e,gi==len(grp)-1) for grp in send for gi,e in enumerate(grp)]:
            pick=None; low=None; T=400 if rule in ("A400","A400low") else 96; rd=0; pt=0
            for k in range(n,n+T+1):
                if k in held: continue
                pg=place(SEED,k); po=corners(*pg); rd+=1
                if any(gap(po,x)<0.003 for x in nots) or not offcards(po): continue
                if rule in ("bad9","bad9r","bad9t"):
                    hT=lain[:]
                    for (se,sg,so) in (sent if rule=="bad9" else SENTR(sent) if rule=="bad9r" else [s for _,s in sorted(zip(SK,sent),key=lambda z:z[0])]):
                        hT.append((sg,so,lvl(hT,sg[0],sg[1])))
                    lp=lvl(hT,pg[0],pg[1]); pt+=len(hT)
                    if any(l2>=lp and sat(po,qo) for (q,qo,l2) in hT): continue
                if rule=="A96":
                    seq=sorted(way+[(e,pg,po)]); ix=[s[0] for s in seq].index(e)
                    heap=lain[:]; bad=False
                    for i,(_,mg,mo) in enumerate(seq):
                        l=lvl(heap,mg[0],mg[1])
                        if i>=ix and any(l2==l and sat(mo,qo) for (q,qo,l2) in heap): bad=True; break
                        heap.append((mg,mo,l))
                    if bad: continue
                if rule in ("A400","A400low"):
                    seq=sorted(way+[(e,pg,po)]); ix=[s[0] for s in seq].index(e)
                    heap=lain[:]; bad=False; mine=0
                    for i,(_,mg,mo) in enumerate(seq):
                        l=lvl(heap,mg[0],mg[1])
                        if i==ix: mine=l
                        if i>=ix:
                            pt+=len(heap)
                            if any(l2==l and sat(mo,qo) for (q,qo,l2) in heap): bad=True; break
                        heap.append((mg,mo,l))
                    if bad: continue
                    if rule=="A400low":
                        top=max(x[2] for x in heap)
                        if low is None or (mine,top)<low[0]: low=((mine,top),k)
                        if mine>1: continue
                pick=k; break
            if pick is None and rule=="A400low" and low is not None: pick=low[1]
            if pick is None and rule in ("A400","A400low"):
                for k in range(n,n+T+1):
                    po=corners(*place(SEED,k))
                    if k not in held and offcards(po) and all(gap(po,x)>=0.003 for x in nots): pick=k; fa+=1; break
            if pick is None:
                fell+=1; pick=next(k for k in range(n,n+T+1) if k not in held and offcards(corners(*place(SEED,k))))
            held.add(pick); hi=max(hi,pick); pg=place(SEED,pick); po=corners(*pg); n+=1
            least=min([least]+[gap(po,x)*1000 for x in nots])
            if order=="B later":
                ends=sorted(w[0] for w in way); cands=[e] if e not in ends else []
                for i,x in enumerate(ends):
                    if x>=e: cands.append((x+ends[i+1])/2 if i+1<len(ends) else x+1)
                best=None
                for c in sorted(cands):
                    p=lay(lain,[(w[1],w[2]) for w in sorted(way+[(c,pg,po)])])[1]
                    if best is None or p<best[0]: best=(p,c)
                if best[1]!=e: later+=1
                e=best[1]
            way.append((e,pg,po)); sent.append((e,pg,po)); SK.append(KQ.pop(0)); cost.append((rd,pt))
            if order=="B batch" and last:  # one man's push is whole: his pieces change ends among themselves, the best of all orders
                mine=way[-len([1 for grp in send if e in grp for _ in grp]):]; rest=way[:len(way)-len(mine)]; ends=[w[0] for w in mine]
                val=lambda o:(lambda h,p:(p,max(x[2] for x in h)))(*lay(lain,[(w[1],w[2]) for w in sorted(rest+[(ends[i],mine[o[i]][1],mine[o[i]][2]) for i in range(len(mine))])]))
                o=min(itertools.permutations(range(len(mine))),key=val)
                if list(o)!=list(range(len(mine))): later+=1
                way=rest+[(ends[i],mine[o[i]][1],mine[o[i]][2]) for i in range(len(mine))]
        seq=[(w[1],w[2]) for w in sorted(way)]
        if order=="B best":
            m=len(seq); val=lambda o:(lambda h,p:(p,max(x[2] for x in h)))(*lay(lain,[seq[i] for i in o]))
            if m<=4: o=min(itertools.permutations(range(m)),key=val)
            else:
                rnd=random.Random(1987); o=None
                for _ in range(60):
                    c=list(range(m)); rnd.shuffle(c); v=val(c); better=True
                    while better:
                        better=False
                        for a in range(m):
                            for b in range(a):
                                d=c[:]; d[a],d[b]=d[b],d[a]; w=val(d)
                                if w<v: c,v,better=d,w,True
                    if o is None or v<val(o): o=c
                    if v[0]==0 and _>=20: break
            seq=[seq[i] for i in o]
        lain,p=lay(lain,seq); pairs+=p; sent=[]; SK.clear()
        FA=fa; COST=cost
    L=max(x[2] for x in lain)
    return f"{pairs:2} pairs, {L:2} levels, {L*6:3} mm; by the fall-back {fell}; highest place {hi}"+(f"; least gap to the keys {least:.1f} mm" if nots else "")+(f"; put later {later}" if order=="B later" else "")+(f"; pushes whose order was changed {later}" if order=="B batch" else "")
fifteen=[[[F(3*i)+F(m,100) for i in range(5)] for m in range(3)]]
def fours(sign): return [[[F(sign*3*(j-s)) for j in range(s,min(34,s+4))]] for s in range(0,34,4)]
CASES=[("the test's fifteen, one count",fifteen,[]),("the pot of 34, fours, ends as sent (A)",fours(1),[]),("the pot of 34, fours, ends turned round (B)",fours(-1),[]),("the keys' row, 45 in three fifteens",fifteen*3,[KEYS])]
if False:
    for tag,sends,nots in CASES:
        print(tag)
        for name,rule in (("bad9bef0 as typed","bad9"),("bad9bef0 typed, list turned","bad9r"),("bad9bef0 as true","A96"),("8f1ae744 (A400)","A400"),("LOWEST","A400low")):
            r=cast(sends,nots,rule,"as sent"); c=COST
            print(f"  {name:27}: {r}; FORM A's own fall-back {FA}; places read for a piece: most {max(x[0] for x in c)}, mean {sum(x[0] for x in c)/len(c):.1f}, pieces that read 401: {sum(1 for x in c if x[0]>=401)}; for the pot {sum(x[0] for x in c)}; pair-tests for a piece most {max(x[1] for x in c)}, for the pot {sum(x[1] for x in c)}")
    print("THE COUNTING FILE'S FIVE ROWS:")
    for tag,his,taken in (("nothing in the ring",None,False),("(0, 0.09), his own",(0.0,0.09,0.0),False),("(0, 0.09), taken",(0.0,0.09,0.0),True),("(0.11, 0.045), his own",(0.11,0.045,0.0),False),("(0.11, 0.045), taken",(0.11,0.045,0.0),True)):
        nots=[corners(*his)] if his else []; l0=[(his,corners(*his),1)] if his else []
        for name,rule in (("bad9bef0 as typed","bad9"),("bad9bef0 typed, list turned","bad9r"),("bad9bef0 as true","A96"),("LOWEST","A400low")):
            r=cast(fifteen,nots,rule,"as sent",1 if taken else 0,l0).replace('to the keys','to his stack'); print(f"  {tag:22} {name:27}: {r}; FORM A's own fall-back {FA}; most places read for a piece {max(x[0] for x in COST)}")

SK=[]; KQ=[]
# THE TRUE ORDER (money.ts l.156, l.157; setup.ts l.35; config startStacks 15; two piles a seat, nextPile the lesser, the lower index on a tie):
# a man's stacks are made 0..14, made m in pile m%2 at level m//2+1; a push takes the HIGHEST first, then by id AS A STRING; the list holds them in the order made, seat by seat.
def keys_for(sends,men_of):
    have={}; out=[]
    for si,send in enumerate(sends):
        for gi,grp in enumerate(send):
            man=men_of(si,gi); st=have.setdefault(man,list(range(15)))
            if len(st)<len(grp): st+=list(range(max(st+[14])+1,max(st+[14])+1+len(grp)-len(st)))  # he pulls out more: made later, laid on his piles (not modelled past the count)
            take=sorted(st,key=lambda m:(-(m//2+1),str(m)))[:len(grp)]
            for m in take: st.remove(m)
            out+=[(man,m) for m in take]
    return out
def run(tag,sends,nots,men_of,n0=0,l0=()):
    global KQ
    res=[]
    for rule in ("bad9","bad9r","bad9t"):
        KQ=keys_for(sends,men_of) if rule=="bad9t" else [0]*999
        SK.clear(); res.append(cast(sends,nots,rule,"as sent",n0,list(l0)).split(';')[0])
    print(f"  {tag:40} as sent: {res[0]} | list turned: {res[1]} | TRUE ORDER: {res[2]}")
if __name__=="__main__":
    print("bad9bef0 AS TYPED (96 places), the heap levelled in the list's order: three readings of that order")
    run("the test's fifteen, one count",fifteen,[],lambda si,gi:gi)
    run("the pot of 34, fours, ends as sent",fours(1),[],lambda si,gi:si%3)
    run("the pot of 34, fours, ends turned round",fours(-1),[],lambda si,gi:si%3)
    run("the keys' row, 45 in three fifteens",fifteen*3,[KEYS],lambda si,gi:gi)
    print("the same with the men pushing in the list's order turned round (the last-made seat first):")
    run("the test's fifteen, one count",fifteen,[],lambda si,gi:2-gi)
    run("the pot of 34, fours, ends as sent",fours(1),[],lambda si,gi:2-si%3)
    run("the pot of 34, fours, ends turned round",fours(-1),[],lambda si,gi:2-si%3)
    run("the keys' row, 45 in three fifteens",fifteen*3,[KEYS],lambda si,gi:2-gi)
    print("the order taken by one man, made numbers, three pushes of 5 then of 4:")
    print("  fives:",[m for _,m in keys_for([[[0]*5]]*3,lambda si,gi:0)]); print("  fours:",[m for _,m in keys_for([[[0]*4]]*3,lambda si,gi:0)])
    print("THE COUNTING FILE'S FIVE ROWS, TRUE ORDER:")
    for tag,his,taken in (("nothing in the ring",None,False),("(0, 0.09), his own",(0.0,0.09,0.0),False),("(0, 0.09), taken",(0.0,0.09,0.0),True),("(0.11, 0.045), his own",(0.11,0.045,0.0),False),("(0.11, 0.045), taken",(0.11,0.045,0.0),True)):
        nots=[corners(*his)] if his else []; l0=[(his,corners(*his),1)] if his else []
        run(tag,fifteen,nots,lambda si,gi:gi,1 if taken else 0,l0)
