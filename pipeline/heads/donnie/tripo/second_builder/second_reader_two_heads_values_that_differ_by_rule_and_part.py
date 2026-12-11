#!/usr/bin/env python3
"""second_reader_two_heads_values_that_differ_by_rule_and_part.py A.json B.json [--out r.json] (second builder; B6221 (1)): a read
of TWO reports of brandons_file_against_a_head_by_part_stable_under_ties.py, each holding ONE head. For each of that tool's two
rules ("sixRows", the sent reader's; "placesWithTies") and each part it walks the values the tool read with rows and
triangles as in the file (asInTheFile) and counts the values that differ between head A and head B, with both values.
The key hisPointsWithMoreThan6PlacesTaken is walked too. It reads no head file, changes no reader and writes no head file.
It says nothing of how a head looks and calls nothing met. json alone.
"""
import hashlib, json, sys
args = sys.argv[1:]; out = None
if '--out' in args: i = args.index('--out'); out = args[i + 1]; del args[i:i + 2]
assert len(args) == 2, 'two reports, each of one head'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def leaves(v, path=''):
    if isinstance(v, dict):
        for k, w in v.items(): yield from leaves(w, path + '/' + str(k))
    elif isinstance(v, list):
        for i, w in enumerate(v): yield from leaves(w, path + '/' + str(i))
    else: yield path, v
R = [json.load(open(f)) for f in args]
for r in R: assert len(r['heads']) == 1, 'a report here holds more than one head'
A, B = R[0]['heads'][0], R[1]['heads'][0]; res = {}
for rule in ('sixRows', 'placesWithTies'):
    res[rule] = {}
    for part in A['asInTheFile'][rule]:
        la = dict(leaves(A['asInTheFile'][rule][part])); lb = dict(leaves(B['asInTheFile'][rule].get(part, {})))
        d = sorted(p for p in set(la) | set(lb) if la.get(p) != lb.get(p))
        res[rule][part] = dict(valuesRead=len(set(la) | set(lb)), valuesThatDiffer=len(d), differing=[dict(at=p, a=la.get(p), b=lb.get(p)) for p in d])
for rule in res:
    print(rule, ': values that differ between', A['name'], A['file']['sha256'][:8], 'and', B['name'], B['file']['sha256'][:8], 'by part:', json.dumps({k: v['valuesThatDiffer'] for k, v in res[rule].items()}), '| all:', sum(v['valuesThatDiffer'] for v in res[rule].values()))
    for part, v in res[rule].items():
        for x in v['differing']: print('   ', rule, part + x['at'], ':', json.dumps(x['a'])[:40], '->', json.dumps(x['b'])[:40])
if out:
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/second_reader_two_heads_values_that_differ_by_rule_and_part.py', toolSha256=sha(__file__),
                   reports=[dict(file=f.split('/')[-1], sha256=sha(f), head=h['name'], headSha256=h['file']['sha256'], madeFromCommit=r.get('checkout')) for f, r, h in zip(args, R, (A, B))],
                   rules=R[0].get('rules'), byRuleAndPart=res), open(out, 'w'), indent=1)
