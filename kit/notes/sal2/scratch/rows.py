import json,sys,os
for p in sys.argv[1:]:
    j=json.load(open(p)); print('==',p,'tests',j['numTotalTests'],'passed',j['numPassedTests'],'failed',j['numFailedTests'],'pending',j['numPendingTests'])
    for f in sorted(j['testResults'],key=lambda f:f['name']):
        n=os.path.basename(f['name']).replace('.test.ts','')
        for a in f['assertionResults']:
            msg=(a.get('failureMessages') or [''])[0].split('\n')[0][:150]
            print(f"  {n} | {a['status']:7s} | {a['title'][:95]} | {msg}")
