# BY FILE (layout.ts 180, 192 to 194, 349 to 351; kinds.ts 37, 53): the player's five cards (flat, left out of the sum)
# and the shop's house card against the 108 points of within_both.py and the six points chosen
import csv
R={}
for r in csv.DictReader(open('/tmp/wp/fo52/clear_map.csv')):
    if r['kind']=='dice': R[(r['hand'],float(r['x']),float(r['z']))]=r
pts=sorted({(k[1],k[2]) for k in R})
S108=[q for q in pts if all(R[(h,)+q]['part']!='PAST' and R[(h,)+q]['all19']=='CLEAR' for h in ('right','left')) and R[('right',)+q]['stands']=='']
cards=[(i*0.074,0.418,0.0635/2,0.089/2) for i in (-2,-1,0,1,2)]; house=(0.005,0.286,0.19/2,0.125/2)
on=lambda q,b,m=0.0: abs(q[0]-b[0])<=b[2]+m and abs(q[1]-b[1])<=b[3]+m
oc=[q for q in S108 if any(on(q,c) for c in cards)]; oh=[q for q in S108 if on(q,house)]
far=[q for q in S108 if q[1]>0.418+0.089/2 and not any(on(q,c) for c in cards)]
near=[q for q in S108 if q[1]<0.418-0.089/2 and not any(on(q,c) for c in cards)]
gap=[q for q in S108 if not any(on(q,c) for c in cards) and q not in far and q not in near]
print("the set: %d points; the cards' span x %.4f to %.4f m, z %.4f to %.4f m; a card's outline over the point at %d; the house card's at %d; not under a card: %d on the player's side of the cards (z over %.4f), %d on the far side, %d in the gaps between cards or beside them"%(len(S108),cards[0][0]-cards[0][2],cards[-1][0]+cards[-1][2],0.418-0.0445,0.418+0.0445,len(oc),len(oh),len(far),0.4625,len(near),len(gap)))
six=[(-0.18,0.46),(-0.16,0.44),(0.0,0.40),(0.0,0.48),(0.16,0.44),(0.18,0.46)]
for i,q in enumerate(six):
    d=[(q[0],q[1]),(q[0]+0.024,q[1])]
    print("point %d [%.2f, %.2f]: in the set %s; the die taken's middle under a card %s; the order's other die at [%.3f, %.2f] under a card %s; the least way from the taken die's middle to a card's outline %.1f mm"%(i+1,q[0],q[1],q in S108,any(on(d[0],c) for c in cards),d[1][0],d[1][1],any(on(d[1],c) for c in cards),1000*min(max(abs(q[0]-c[0])-c[2],abs(q[1]-c[1])-c[3],0) if not on(q,c) else 0 for c in cards)))
