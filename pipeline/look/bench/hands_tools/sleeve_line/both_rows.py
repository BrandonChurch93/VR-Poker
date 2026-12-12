# from clear_map.csv alone: the points CLEAR for BOTH hands, row by row, and a second count of the sums' last line
import csv,collections
R={}
for r in csv.DictReader(open('/tmp/wp/fo52/clear_map.csv')): R[(r['kind'],r['hand'],float(r['x']),float(r['z']))]=r
kinds=['bottle_rocket','dice','darts','quarters','flare']
pts=sorted({(k[2],k[3]) for k in R},key=lambda q:(q[1],q[0]))
def runs(xs):
    out=[]; xs=sorted(xs)
    for x in xs:
        if out and abs(x-out[-1][1]-0.02)<1e-6: out[-1][1]=x
        else: out.append([x,x])
    return ', '.join('%.2f to %.2f'%(a,b) if b>a else '%.2f'%a for a,b in out) or 'none'
for o in kinds:
    ok3=[q for q in pts if all(R[(o,h)+q]['three']=='CLEAR' for h in ('right','left'))]
    ok19=[q for q in pts if R[(o,'right')+q]['stands']=='' and all(R[(o,h)+q]['all19']=='CLEAR' for h in ('right','left'))]
    print("BOTH HANDS %s, from the csv: CLEAR of the three %d points; CLEAR of every standing thing (19) with no outline over the point %d"%(o,len(ok3),len(ok19)))
o='dice'
print("\nROWS, the dice kind, x (m) of the points CLEAR by 14 mm of glass.You, the ashtray and his roll for BOTH hands (w: some of the row within 560 mm for a hand):")
for z in sorted({q[1] for q in pts}):
    xs=[q[0] for q in pts if q[1]==z and all(R[(o,h)+q]['three']=='CLEAR' for h in ('right','left'))]
    xa=[q[0] for q in pts if q[1]==z and R[(o,'right')+q]['stands']=='' and all(R[(o,h)+q]['all19']=='CLEAR' for h in ('right','left'))]
    print("z %.2f: the three: %s | every standing thing (19), no outline over the point: %s"%(z,runs(xs),runs(xa)))
nr=collections.Counter(R[(o,'right')+q]['all19_nearest'] for q in pts if R[(o,'right')+q]['three']=='NOT CLEAR')
print("\nRIGHT HAND, the dice kind, NOT CLEAR of the three at %d points: the nearest thing there: %s"%(sum(nr.values()),dict(nr)))
nl=collections.Counter(R[(o,'left')+q]['all19_nearest'] for q in pts if R[(o,'left')+q]['three']=='NOT CLEAR')
print("LEFT HAND, the dice kind, NOT CLEAR of the three at %d points: the nearest thing there: %s"%(sum(nl.values()),dict(nl)))
wr=[float(R[(o,h)+q]['wrist_mm']) for q in pts for h in ('right','left')]
print("THE WRIST from the shoulder over the grid, the dice kind: %.1f to %.1f mm; points with the wrist over 931 mm (the most at the 41 places): right %d, left %d"%(min(wr),max(wr),sum(1 for q in pts if float(R[(o,'right')+q]['wrist_mm'])>931),sum(1 for q in pts if float(R[(o,'left')+q]['wrist_mm'])>931)))
