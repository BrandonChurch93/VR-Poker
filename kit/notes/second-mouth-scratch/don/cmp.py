import json, numpy as np, sys
from collections import Counter
def load(p):
    out={}
    for line in open(p):
        line=line.strip()
        if line.startswith('{'):
            d=json.loads(line); out[d['face']]=d
    return out
n=sys.argv[1]
for tag in ('','.30'):
    A=load(f'/tmp/don/after{n}{tag}.json'); B=load(f'/tmp/don/before2{tag}.json')
    for f in A:
        a=np.array([list(r) for r in A[f]['dump']['kinds']]); b=np.array([list(r) for r in B[f]['dump']['kinds']])
        ch=a!=b
        print(tag or '.25',f,'body in opening',B[f]['bodyPxInsideTheOpening'],'->',A[f]['bodyPxInsideTheOpening'],'changed px',int(ch.sum()),dict(Counter(zip(b[ch].tolist(),a[ch].tolist()))),'| parts after',{k:v for k,v in A[f]['pxNearestTheEyeInTheCut'].items() if k in('upper teeth','lower teeth','tongue','gums','hollow')})
