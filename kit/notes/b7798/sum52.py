# 45.412's sum, named and forecast there first (and the rows read in 45.413's named read). BY SUM, weak, zero starts. 8f1ae744's numbers as read:
# rows layout.ts l.381 to l.390; the discards' three parts l.257 to l.259; PATH cards.ts l.82 to l.92; the way's counts cards.ts l.130 to l.137, l.172;
# the delays index.ts l.67 (a draw, 6 n) and l.99 (a fold, 4 n); the part is (cards in the discards at the call) mod 3 (cards.ts l.476 to l.478).
# TAKEN: each card starts from its row place (a held card's or a fan's place is the men's or the player's hand: not read). Both kinds of way are printed for each seat.
import math,itertools
ROWS={'You':((0,0.418),(0.074,0)),'Sal':((-0.03,-0.255),(-0.022,0)),'Vince':((-0.26,-0.11),(0,-0.022)),'Donnie':((0.255,-0.095),(0,0.022))}
PARTS=[(0.12,-0.225),(0.165,-0.24),(0.145,-0.2)]
rnd=lambda x: max(1,math.floor(x*60+0.5))
def counts(far,kind):
    if kind=='slides': return rnd(max(0.25,far*1.6))
    sl=min(0.07,far*0.4); return rnd(max(0.22,(far-sl)*0.55))+rnd(0.28)
def ends(seat,slots,n0,gap,kind):
    (ax,az),(sx,sz)=ROWS[seat]; out=[]
    for n,s in enumerate(slots):
        x,z=ax+(s-2)*sx,az+(s-2)*sz; px,pz=PARTS[(n0+n)%3]
        out.append(n*gap+counts(math.hypot(px-x,pz-z),kind))
    return out
for seat in ROWS:
    for kind in ('slides','flies'):
        for name,gap,sets in (('fold of five',4,[tuple(range(5))]),('draw of 2 to 5',6,[c for k in range(2,6) for c in itertools.combinations(range(5),k)])):
            cases=0; tied=0; turned=0; least=99; worst=None; pairs=0; badpairs=0
            for slots in sets:
                for n0 in range(3):
                    e=ends(seat,slots,n0,gap,kind); cases+=1
                    d=[e[i+1]-e[i] for i in range(len(e)-1)]; pairs+=len(d); badpairs+=sum(1 for x in d if x<=0)
                    if min(d)<0: turned+=1
                    elif min(d)==0: tied+=1
                    if min(d)<least: least=min(d); worst=(slots,n0,e)
            print(f"{seat:6s} {kind:6s} {name:14s}: cases {cases:2d} (the cards chosen x the pile's count mod 3); a neighbour pair landing on ONE count in {tied}, in TURNED order in {turned}; pairs so {badpairs} of {pairs}; the least gap {least} counts; worst: slots {worst[0]}, pile {worst[1]} mod 3, ends {worst[2]}")
