import json,sys,re
def rd(p):
    j=json.load(open(p)); d={}
    for t in j['testResults']:
        for a in t['assertionResults']:
            if 'blink' in t['name']: continue
            d[t['name'].split('/tests/')[-1]+' | '+a['title']]=(a['status'], (a['failureMessages'][0].split('\n')[0] if a['failureMessages'] else ''))
    return d
A=rd(sys.argv[1]); B=rd(sys.argv[2])
print('A red',sum(v[0]=='failed' for v in A.values()),'B red',sum(v[0]=='failed' for v in B.values()),'rows',len(A),len(B))
for k in A:
    a=A[k]; b=B.get(k,('absent',''))
    if a[0]!=b[0]: print('CHANGED %s -> %s | %s\n    A: %s\n    B: %s'%(a[0],b[0],k[:170],a[1][:260],b[1][:260]))
    elif a[0]=='failed' and a[1]!=b[1]: print('RED BOTH, number moved | %s\n    A: %s\n    B: %s'%(k[:170],a[1][:260],b[1][:260]))
