# unit_forecast.py: the forecast for the places the lead passed in B6577 (3) and (4), written before the read.
# BY FILE and BY RECORD, A SUM OF MINE ON BALLS at the grasp alone (places_forecast.py, its very model, run here
# by its own lines); nothing ran in the game for it. It also writes /tmp/wp/fo44/places.json in the lead's order.
import json,math,re,sys,io,contextlib
src=open('/tmp/wp/fo45/places_forecast.py').read(); cut=src.index("st1=[]")
with contextlib.redirect_stdout(io.StringIO()): exec(src[:cut])
BOTH={'dice':[2,3,5,6,7,8,9,10,12,13,18],'darts':[5,6,7,8,15],'quarters':[2,6,7,8,9,11,13,14,15,17]}
LEFT={'bottle_rocket':[2,3,4],'flare':[2,8]}
read=[[o,k,'both'] for o in ('dice','darts','quarters') for k in BOTH[o]]+[[o,k,'left'] for o in ('bottle_rocket','flare') for k in LEFT[o]]
json.dump({'read':read},open('/tmp/wp/fo44/places.json','w'))
GATE=16.17; hof={n:h for (n,k,x,z,r,h) in things}; geo={n:(x,z,r) for (n,k,x,z,r,h) in things}
def word(r,n):
    v=r['out'][n]; f=r['foot'][n]; tall=hof[n]>0.06; rings=26.5<=f<=252.4
    if v<-3 and rings and (tall or v<-GATE): return 'INSIDE'
    if rings and tall and v>3: return 'OUT'
    if rings and (not tall) and v>GATE: return 'OUT'
    if f<26.5 and v>GATE: return 'OUT'
    if f>252.4:
        # past the balls' far end the cloth runs on to 520 mm from the wrist: across the line alone
        W=r['W']; a=(math.sin(math.radians(r['az'])),math.cos(math.radians(r['az']))); x,z,rad=geo[n]
        across=abs((x-W[0])*a[1]-(z-W[2])*a[0])-rad-0.0541
        if f>520+1000*rad+54.1 or 1000*across>GATE: return 'OUT'
    return 'OPEN'
print('THE FORECAST, AT THE GRASP ALONE (the ticks at or after the hold), by the sum on balls of 4:08 PM: %d entries, %d place-and-hand units'%(len(read),sum(2 if w=='both' else 1 for o,k,w in read)))
print('THE WORDS: INSIDE: the balls in the thing by more than 3 mm beside the rings (26.5 to 252.4 mm along), a thing 60 mm high or less by more than %.2f mm. OUT: beside the rings the balls out of a tall thing by more than 3 mm, of a low thing by more than %.2f mm; before the rings by more than %.2f mm; past them (the cloth runs to 520 mm) by more than %.2f mm across the line. OPEN: all else. THE WAY to the grasp is OPEN for every thing at every place.'%(GATE,GATE,GATE,GATE))
print('HOW A WORD FALLS: INSIDE falls if, in a start read where the thing is held and that thing did not move before the hold, the cloth is in it on no tick at or after the hold. OUT falls if in any held start read the cloth is in it on a tick at or after the hold. OPEN cannot fall. A start never held, a start counted out and a thing that moved before the hold are named and not judged.')
tot={'INSIDE':0,'OUT':0,'OPEN':0}; units=0; held=0; nf=0
for o,k,w in read:
    p=places[o][k-1]; st=STEP[o]; yw=math.radians(p[2]); P=(p[0]+st*math.cos(yw),p[1]-st*math.sin(yw))
    for hand,sx in (('right',1),('left',-1)):
        if w!='both' and w!=hand: continue
        units+=1; r=model(o,P,sx)
        if not r['ok']: nf+=1; print('UNIT %s %d %s [%g, %g]: the wrist %.1f mm from the shoulder, inside the two bones: NOT FORECAST, every thing OPEN'%(o,k,hand,p[0],p[1],1000*r['d'])); continue
        ws={n:word(r,n) for n in r['out']}; held+=1 if r['held'] else 0
        for n in ws: tot[ws[n]]+=1
        bn=[n for n in ws if n.startswith('whiskey_bottle')][0]
        named=['glass.You %s (%+.1f)'%(ws['glass.You'],r['out']['glass.You']),'whiskey_bottle %s (%+.1f)'%(ws[bn],r['out'][bn])]
        named+=['%s %s (%+.1f, %.0f mm along)'%(n,ws[n],r['out'][n],r['foot'][n]) for n in sorted(ws) if n not in ('glass.You',bn) and ws[n]!='OUT']
        print('UNIT %s %d %s [%g, %g]: wrist %.1f mm from the shoulder%s; %s; the other %d things read OUT'%(o,k,hand,p[0],p[1],1000*r['d'],' (HELD to its own side: by file alone, not weighed)' if r['held'] else '','; '.join(named),sum(1 for n in ws if n not in ('glass.You',bn) and ws[n]=='OUT')))
print('TOTAL: %d units, %d not forecast, %d held to its own side; thing-words INSIDE %d, OUT %d, OPEN %d'%(units,nf,held,tot['INSIDE'],tot['OUT'],tot['OPEN']))
