import json, sys, collections
def rd(p):
    r=json.load(open(p)); out={}
    for f in r['testResults']:
        fn=f['name'].split('/tests/')[-1] if '/tests/' in f['name'] else f['name'].split('/join/')[-1]
        if not f['assertionResults']: out[(fn,'<the file itself>')]=(f['status'], (f.get('message') or '')[:300])
        for a in f['assertionResults']:
            out[(fn,a['fullName'])]=(a['status'], (a.get('failureMessages') or [''])[0][:400])
    return r,out
r1,a=rd('/tmp/vh/pl/U1.json'); r0,b=rd('/tmp/vh/pl/U0.json')
for nm,r in (('placed',r1),('f4a01da7',r0)): print(nm, {k:r[k] for k in ('numTotalTestSuites','numTotalTests','numPassedTests','numFailedTests','numPendingTests','numTodoTests','numFailedTestSuites') if k in r})
keys=sorted(set(a)|set(b)); n=0
for k in keys:
    x=a.get(k,('absent','')); y=b.get(k,('absent',''))
    if x[0]!=y[0] or (x[0]=='failed' and x[1].split('\n')[0]!=y[1].split('\n')[0]):
        n+=1; print('---',k[0],'>',k[1][:200]); print('   placed  :',x[0],x[1].split('\n')[0][:300]); print('   f4a01da7:',y[0],y[1].split('\n')[0][:300])
print('rows that read otherwise:',n)
c=collections.Counter(); 
for k,(s,m) in a.items():
    if s=='failed': c['ENOENT' if 'ENOENT' in m else 'other']+=1
print('placed failed by kind',dict(c))
