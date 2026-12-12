# from clear_map.csv alone (B6638 (4)): the points within 560 mm for BOTH hands and CLEAR for both hands of every
# standing thing (19), with no standing thing's outline over the point; their span in x and z. BY SUM ON BALLS.
import csv,sys
R={}
for r in csv.DictReader(open('/tmp/wp/fo52/clear_map.csv')): R[(r['kind'],r['hand'],float(r['x']),float(r['z']))]=r
kinds=['bottle_rocket','dice','darts','quarters','flare']
pts=sorted({(k[2],k[3]) for k in R},key=lambda q:(q[1],q[0]))
def runs(xs):
    out=[]
    for x in sorted(xs):
        if out and abs(x-out[-1][1]-0.02)<1e-6: out[-1][1]=x
        else: out.append([x,x])
    return ', '.join('%.2f to %.2f'%(a,b) if b>a else '%.2f'%a for a,b in out) or 'none'
SETS={}
for o in kinds:
    w=lambda h,q: R[(o,h)+q]['part']!='PAST'
    a19=lambda h,q: R[(o,h)+q]['all19']=='CLEAR'
    t3=lambda h,q: R[(o,h)+q]['three']=='CLEAR'
    no=lambda q: R[(o,'right')+q]['stands']==''
    wb=[q for q in pts if w('right',q) and w('left',q)]
    we=[q for q in pts if w('right',q) or w('left',q)]
    s=[q for q in wb if a19('right',q) and a19('left',q) and no(q)]
    s3=[q for q in wb if t3('right',q) and t3('left',q)]
    e=[q for q in we if a19('right',q) and a19('left',q) and no(q)]
    SETS[o]=s
    print("%s: within 560 mm for BOTH hands %d points; of them CLEAR of the three for both %d; CLEAR of every standing thing (19) for both with no outline over the point %d: x %.2f to %.2f m, z %.2f to %.2f m. Within 560 mm for ONE hand or both %d; of them CLEAR of every standing thing for both hands (past or within), no outline, %d: x %.2f to %.2f, z %.2f to %.2f"%(o,len(wb),len(s3),len(s),min(q[0] for q in s),max(q[0] for q in s),min(q[1] for q in s),max(q[1] for q in s),len(we),len(e),min(q[0] for q in e),max(q[0] for q in e),min(q[1] for q in e),max(q[1] for q in e)))
print("the five kinds' sets of points are one set:",all(set(SETS[o])==set(SETS['dice']) for o in kinds),"; in all five:",len(set.intersection(*[set(v) for v in SETS.values()])))
print("ROWS, the dice kind, within 560 mm for both hands, CLEAR of every standing thing for both, no outline:")
for z in sorted({q[1] for q in SETS['dice']}): print("z %.2f: x %s (%d)"%(z,runs([q[0] for q in SETS['dice'] if q[1]==z]),sum(1 for q in SETS['dice'] if q[1]==z)))
