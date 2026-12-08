import sys,re
grips, rows = sys.argv[1], sys.argv[2]
R=[l.rstrip("\n") for l in open(rows) if l.startswith("    { p: [")]
assert len(R)==5, len(R)
L=open(grips).read().split("\n")
a=next(i for i,l in enumerate(L) if l.startswith("export const FAN_HOLD_WIDE:"))
b=next(i for i in range(a,len(L)) if L[i].strip()=="left: [")
k=0
for i in range(b+1,b+12):
    if L[i].startswith("    { p: ["):
        L[i]=R[k]; k+=1
    if k==5: break
assert k==5
open(grips,"w").write("\n".join(L))
