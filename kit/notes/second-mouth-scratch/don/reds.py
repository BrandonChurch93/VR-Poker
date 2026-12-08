import json,sys
j=json.load(open(sys.argv[1])); n=p=f=0
for t in j['testResults']:
    for a in t['assertionResults']:
        n+=1
        if a['status']=='failed':
            f+=1; print(t['name'].split('/tests/')[-1], '|', a['title'][:150])
        elif a['status']=='passed': p+=1
print('rows',n,'pass',p,'red',f)
