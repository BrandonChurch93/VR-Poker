import re,sys
ansi=re.compile(r'\x1b\[[0-9;]*m')
R={}
for r in ('A1','B1','A2','B2'):
    rows=[]
    for l in open(f'/tmp/gen/wr/sipapart/{r}.log',errors='replace'):
        l=ansi.sub('',l)
        m=re.search(r'MEASURED (\w+), (sip\.\d) cut by (.*?), befores keeps \d+: ([\d.]+) s, (\d+) second starts read, ([\d.]+) ms a start',l)
        if m: rows.append((m.group(1),m.group(2),m.group(3),float(m.group(4)),int(m.group(5)),float(m.group(6))))
    R[r]=rows
print('rows read in each run:',{r:len(v) for r,v in R.items()})
def mean(x): return sum(x)/len(x)
print('run  tree                         Vince: rows, mean of the printed ms a start, seconds summed / starts summed   Donnie: the same')
out={}
for r in ('A1','B1','A2','B2'):
    line=f"{r}   {'laugh mend in (057ef3ea)' if r[0]=='A' else 'file as at a97378a6 (5b26e9b8)'}"
    for man in ('Vince','Donnie'):
        v=[x for x in R[r] if x[0]==man]
        a=mean([x[5] for x in v]); s=sum(x[3] for x in v); n=sum(x[4] for x in v)
        out[(r,man)]=(a,1000*s/n,s)
        line+=f"   {man}: {len(v)} rows, {a:.2f}, {1000*s/n:.3f} ({s:.1f} s / {n})"
    print(line)
for man in ('Vince','Donnie'):
    A1,B1,A2,B2=[out[(r,man)][1] for r in ('A1','B1','A2','B2')]
    a1,b1,a2,b2=[out[(r,man)][0] for r in ('A1','B1','A2','B2')]
    print(f"{man}: by seconds over starts: A2 less A1 {A2-A1:+.3f}; B2 less B1 {B2-B1:+.3f}; mean of A less mean of B {(A1+A2)/2-(B1+B2)/2:+.3f} ms a start")
    print(f"{man}: by the mean of the printed rows: A2 less A1 {a2-a1:+.2f}; B2 less B1 {b2-b1:+.2f}; mean of A less mean of B {(a1+a2)/2-(b1+b2)/2:+.2f} ms a start")
# row by row: largest difference between like rows
import collections
for pair in (('A1','A2'),('B1','B2'),('A1','B1'),('A2','B2')):
    d=[(abs(x[5]-y[5]),x[0],x[1],x[2],x[5],y[5]) for x,y in zip(R[pair[0]],R[pair[1]]) if x[:3]==y[:3]]
    d.sort(reverse=True)
    print(pair,'like rows',len(d),'; largest difference of one row',f"{d[0][0]:.1f} ms a start ({d[0][1]} {d[0][2]} {d[0][3]}: {d[0][4]} against {d[0][5]}); rows differing by 0.3 or more:",sum(1 for x in d if x[0]>=0.3-1e-9))
