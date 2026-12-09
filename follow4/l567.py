import sys,math,collections
A=[l.rstrip('\n').split('\t') for l in open('/tmp/gen/wr/follow4/dump.h19f.txt')]
B=[l.rstrip('\n').split('\t') for l in open('/tmp/gen/wr/follow4/dump.h19t.txt')]
print('lines',len(A),len(B))
nW=nS=0; sdiff=0; smax=0.0; meta=0
wd=[]  # differing wrist rows
allw=0; wmax_else=0.0
for a,b in zip(A,B):
    if a[0]!=b[0] or a[1]!=b[1] or a[2]!=b[2]: print('ORDER DIFFERS',a[:3],b[:3]); break
    if a[0]=='S':
        nS+=1
        d=math.dist([float(x) for x in a[4:7]],[float(x) for x in b[4:7]])
        if a[3]!=b[3]: meta+=1
        if d>0: sdiff+=1
        smax=max(smax,d)
    else:
        nW+=1
        if a[3:10]!=b[3:10]: meta+=1
        d=math.dist([float(x) for x in a[10:13]],[float(x) for x in b[10:13]])
        if d>0: wd.append((int(a[1]),a[2],a[3],int(a[4]),a[5],a[6],a[8],d))
print('S rows',nS,'with any difference',sdiff,'largest mm',smax,'; W rows',nW,'rows whose action/clip/step columns differ (W and S)',meta)
print('W rows with wrist differing at all:',len(wd))
g=collections.OrderedDict()
for r in wd: g.setdefault((r[1],r[2],r[3]),[]).append(r)
for k,v in g.items():
    print(k, 'rows',len(v),'ticks',v[0][0],'to',v[-1][0],'largest mm %.4f'%max(x[7] for x in v))
    for x in v: print('   tick',x[0],'clip',x[4],'step',x[5],'drawn',x[6],'d mm %.4f'%x[7])
