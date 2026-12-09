#!/usr/bin/env python3
"""suite_rows_against_the_standing_pairs_print.py ROWS.json [LINES [GROUPS]]: a PRINT of a suite_rows.py file of a trial's
private copy against the standing pair's own (suite_rows_h1b_gate_standing_pair_in_the_folder.json beside this file): the rows,
the red ones with a reading of the file and with none, the ones red with a reading now that are not so on the standing pair (the
first LINES of them by name and by their own words), and the unread ones that pass on the standing pair, counted by the row's
first words (the GROUPS most). It reads two JSON files and judges nothing. (The scratch print used for h1b's and h2's chains,
committed as it ran, but for where it finds the standing pair's file.)"""
import json, sys, collections, os
S = os.path.dirname(os.path.abspath(__file__)) + '/'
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
