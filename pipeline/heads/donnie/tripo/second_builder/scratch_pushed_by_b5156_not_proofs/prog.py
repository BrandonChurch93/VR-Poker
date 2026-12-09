import json, sys, collections
S='/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/'
d=json.load(open(sys.argv[1])); z=json.load(open(S+'suite_rows_h1b_gate_standing_pair_in_the_folder.json'))
nm=lambda x: x['name'] if isinstance(x, dict) else x
zp=set(nm(x) for x in z['passedRows']); zv=set(nm(x) for x in z['failedByValue'])
dv=[x for x in d['failedByValue']]; dn=[x for x in d['failedWithNoReadingOfThisFile']]
print('rows', d['rows'], 'red', d['failed'], 'by value', len(dv), 'no reading', len(dn))
nv=[x for x in dv if nm(x) not in zv]; print('by value now, not by value on standing:', len(nv))
for x in nv[:int(sys.argv[2]) if len(sys.argv)>2 else 6]: print('  V', nm(x)[:150], '|', x['says'][:160])
un=[x for x in dn if nm(x) in zp]; print('unread and passing on standing:', len(un), '; unread and red on standing:', len(dn)-len(un))
c=collections.Counter(nm(x).split(':')[0][:80] for x in un)
if len(sys.argv)>3:
    for k,v in sorted(c.items(), key=lambda t:-t[1])[:int(sys.argv[3])]: print('  ', v, k)
