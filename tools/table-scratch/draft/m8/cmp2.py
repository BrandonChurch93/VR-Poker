import sys
def blocks(p):
    out=[];cur=[]
    for l in open(p):
        r=l.rstrip('\n').split('\t')
        if r[1]=='1' and cur: out.append(cur);cur=[]
        cur.append(r)
    if cur: out.append(cur)
    return out
def sig(b): return tuple((r[11].split(' way ')[1],r[2],r[4]) for r in b)
A=blocks(sys.argv[1]);B=blocks(sys.argv[2])
mb={sig(b):b for b in B}
pairs=[]
for a in A:
    b=mb.get(sig(a))
    if b is None: print('NO MATCH for a block of',len(a)); continue
    pairs+=list(zip(a,b))
print('files',len(A),len(B),'askings matched',len(pairs))
worse=sorted(((float(y[3])-float(x[3]),x,y) for x,y in pairs),key=lambda t:-t[0])
print('new slower by >0.2 ms:',sum(1 for w in worse if w[0]>0.2),'; faster by >0.2:',sum(1 for w in worse if w[0]<-0.2))
for d,x,y in worse[:12]:
    print(f'{d:+.2f}',x[1],x[2],'cells',x[4],'st',x[5],'old',x[3],x[9],'new',y[3],y[9])
for lo,hi in ((1,1),(2,3),(4,9),(10,20),(21,99)):
    xs=[(float(x[3]),float(y[3])) for x,y in pairs if lo<=int(x[1])<=hi]
    print('n',lo,hi,len(xs),'old sum',round(sum(o for o,_ in xs),1),'new sum',round(sum(n for _,n in xs),1),'old over',sum(1 for o,_ in xs if o>2),'new over',sum(1 for _,n in xs if n>2))
for kind in ('straight','shut in','searched, a way','searched, no way','no cell near an end'):
    xs=[(float(x[3]),float(y[3])) for x,y in pairs if x[2]==kind]
    if xs: print(kind,len(xs),'old median',sorted(o for o,_ in xs)[len(xs)//2],'new median',sorted(n for _,n in xs)[len(xs)//2],'old sum',round(sum(o for o,_ in xs),1),'new sum',round(sum(n for _,n in xs),1))
