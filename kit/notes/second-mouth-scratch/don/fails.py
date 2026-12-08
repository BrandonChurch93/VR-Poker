import json,sys
for p in sys.argv[1:]:
    d=json.load(open(p)); print(f"== {p}: files {d['numTotalTestSuites'] if 0 else len(d['testResults'])}, tests {d['numTotalTests']}: passed {d['numPassedTests']}, failed {d['numFailedTests']}, pending {d['numPendingTests']}, todo {d.get('numTodoTests')}")
    for f in d['testResults']:
        for t in f['assertionResults']:
            if t['status']=='failed': print('  x', f['name'].split('/tests/')[-1], '|', t['title'][:110], '|', (t['failureMessages'][0].split('\n')[0] if t['failureMessages'] else '')[:330])
