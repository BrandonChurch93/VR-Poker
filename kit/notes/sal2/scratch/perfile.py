import json,sys,os
j=json.load(open(sys.argv[1]))
tot={'passed':0,'failed':0,'other':0}
rows=[]
for f in j['testResults']:
    name=os.path.basename(f['name']).replace('.test.ts','')
    c={}
    for a in f['assertionResults']: c[a['status']]=c.get(a['status'],0)+1
    p=c.get('passed',0); fl=c.get('failed',0); o=sum(v for k,v in c.items() if k not in('passed','failed'))
    tot['passed']+=p; tot['failed']+=fl; tot['other']+=o
    rows.append((name,p,fl,o,f['status'],[a['title'][:110] for a in f['assertionResults'] if a['status']=='failed'], c))
rows.sort()
print('files',len(rows),'failed files',sum(1 for r in rows if r[2]>0 or r[4]!='passed'),'| tests passed',tot['passed'],'failed',tot['failed'],'other',tot['other'], '| numTotal',j.get('numTotalTests'),'numFailed',j.get('numFailedTests'),'numPending',j.get('numPendingTests'),'numTodo',j.get('numTodoTests'))
for r in rows:
    extra='' if r[3]==0 else ' +'+str({k:v for k,v in r[6].items() if k not in('passed','failed')})
    print(f"{r[0]}: {r[1]}/{r[1]+r[2]}{extra}{'' if r[4]=='passed' else ' FILE '+r[4]}")
    for t in r[5]: print('     RED:',t)
