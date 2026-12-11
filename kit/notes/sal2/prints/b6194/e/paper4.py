# B6194 (4), row (h): a FOURTH elbow on paper, a rule that keeps nothing from one drawing to the next: at each whole step
# the turn = the clip's + (the drawn - the clip's) * k, k a line from 1 at age A0 to 0 at age 84 (and k = 1 before A0).
# Shoulder, wrist, bend from the kept prints; the clip's turn (whole degrees) from the read's prints.
import re,math,sys
sys.argv=[sys.argv[0]]
exec(open('/tmp/k/b6194/elbow.py').read().split("out=[]")[0])
out=[]
for A0 in (52,56,60,64,68):
    out.append(f'\nPAPER 4, k a line from 1 at age {A0} to 0 at age 84:')
    out.append('| night | steps, ages '+str(A0)+' to 84, mm | largest | the turn, deg | over the felt, mm | from the middle, mm | under the felt inside 600 mm |'); out.append('|---|---|---|---|---|---|---|')
    for sd in (3,7,11,12):
        R={}; C={}
        for l in open(f'/tmp/k/b6042/places.join.seed{sd}.txt'):
            m=re.search(r'age (-?\d+) "([^"]*)" hold (\S+) wrist (\S+) elbow (\S+) shoulder (\S+) ',l)
            if m: R[int(m.group(1))]=(v(m.group(4)),v(m.group(5)),v(m.group(6)))
        for l in open(f'/dev/shm/b6194/e/e.rough.seed{sd}.txt'):
            m=re.search(r'age (\d+) .*deg: clip (-?\d+),',l)
            if m: C[int(m.group(1))]=float(m.group(2))
        P={};T={}
        for a in range(A0-4,88,4):
            W,E,S=R[a]; ph,h,f=swivel(S,E,W); k=1 if a<=A0 else max(0,1-(a-A0)/(84-A0))
            t=C[a]+((ph-C[a]+180)%360-180)*k; T[a]=t; P[a]=place(S,W,t,h,f)
        ag=list(range(A0,88,4)); st=[ln(sub(P[a],P[a-4])) for a in ag[1:]]
        hs=[P[a][1]-740 for a in ag]; rs=[math.hypot(P[a][0],P[a][2]) for a in ag]
        out.append(f"| {sd} | {', '.join(f'{x:.1f}' for x in st)} | {max(st):.1f} | {', '.join(f'{T[a]:.0f}' for a in ag)} | {', '.join(f'{x:.1f}' for x in hs)} | {min(rs):.1f} to {max(rs):.1f} | {sum(1 for hh,rr in zip(hs,rs) if hh<0 and rr<600)} |")
open('/tmp/k/b6194/paper4.md','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
