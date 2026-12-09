import math,collections
def load(f):
    W={}
    for l in open(f):
        a=l.rstrip('\n').split('\t')
        if a[0]=='W': W[(int(a[1]),a[2])]=(a[3],int(a[4]),a[5],int(a[6]),[float(x) for x in a[10:13]])
    return W
A=load('dump.h19f.txt'); B=load('dump.h19t.txt')
first={}
for (t,m) in sorted(A):
    if math.dist(A[(t,m)][4],B[(t,m)][4])>0:
        k=(m,A[(t,m)][0],A[(t,m)][1])
        first.setdefault(k,t)
print("by action: clip; step lengths mm from the step onto the let go's (s0) to the 9th after it; largest change between neighbours among s0..s9 (and among s1..s8)")
for k,t0 in first.items():
    lg=t0-4
    def steps(W):
        return [math.dist(W[(lg+4*i,k[0])][4],W[(lg+4*(i-1),k[0])][4]) for i in range(0,10)]
    def big(s,a,b):
        d=[abs(s[i+1]-s[i]) for i in range(a,b)]
        j=max(range(len(d)),key=lambda i:d[i]); return d[j],a+j
    sa=steps(A); sb=steps(B)
    clip=A[(t0,k[0])][2]
    acts={A[(lg+4*i,k[0])][0] for i in range(0,10)}
    print(k[0],k[1],'since',k[2],clip,'let go tick',lg, 'actions over the steps',sorted(acts))
    for nm,s in (('without',sa),('with   ',sb)):
        b1=big(s,0,9); b2=big(s,1,8)
        print('   ',nm,' '.join('%.3f'%x for x in s),'| largest change %.3f (s%d to s%d); among s1..s8 %.3f (s%d to s%d)'%(b1[0],b1[1],b1[1]+1,b2[0],b2[1],b2[1]+1))
