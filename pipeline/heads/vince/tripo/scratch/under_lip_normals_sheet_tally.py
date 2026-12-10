#!/usr/bin/env python3
"""sheet_tally.py <the key (outside the tree, never pushed)> <answers.json> -- the tally of under_lip_normals_sheet_1 by the rule
pushed in under_lip_normals_sheet.plan.txt (a84206bb) BEFORE the sheet went out; no word of the rule is changed here.
answers.json, typed from the readers' answers as the clerk sent them: {"<reader>": {"<row>": {"same": true|false|null,
"nearer": "middle"|"right"|"level"|"cannot"|null}}}. "cannot" (CANNOT TELL, the lead's rule to the clerk) and null name no side
and no level: by the rule they count as the placed pair's side in T2 and as neither in T3. Written before any answer was read."""
import sys, json, math
key = json.load(open(sys.argv[1])); ans = json.load(open(sys.argv[2])); rows = {r['row']: r for r in key['rows']}
null = [n for n, r in rows.items() if r.get('null')]; chg = [n for n, r in rows.items() if r.get('sidesChanged')]; assert len(null) == 1 and len(chg) == 1
of = rows[chg[0]].get('showsRowAgain'); pairs = [n for n in sorted(rows) if n not in (null[0], chg[0])]
if of is None: of = next(n for n in pairs if rows[n]['kind'] == rows[chg[0]]['kind'])
assert len(pairs) == key['pairs'] and rows[of]['middle'] == rows[chg[0]]['right'] and rows[of]['right'] == rows[chg[0]]['middle']
print('rows %d; pairs %d %s; the null row %d; the changed row %d shows row %d again' % (len(rows), len(pairs), pairs, null[0], chg[0], of))
mirror = {'middle': 'right', 'right': 'middle', 'level': 'level'}; t1 = True; make = placed = level = none = 0
for rd in sorted(ans):
    a = {int(k): v for k, v in ans[rd].items()}; n0 = a.get(null[0], {}); c1 = n0.get('same') is True or (n0.get('nearer') == 'level' and n0.get('same') is not False)
    x, y = a.get(of, {}).get('nearer'), a.get(chg[0], {}).get('nearer'); c2 = x in mirror and mirror[x] == y; t1 = t1 and c1 and c2
    print('reader %s: C1 (null row %d: same %s, nearer %s) %s; C2 (row %d %s, changed row %d %s) %s' % (rd, null[0], n0.get('same'), n0.get('nearer'), 'MET' if c1 else 'NOT MET', of, x, chg[0], y, 'MET' if c2 else 'NOT MET'))
    for n in pairs:
        v = a.get(n, {}).get('nearer'); side = rows[n].get(v) if v in ('middle', 'right') else ('level' if v == 'level' else 'none')
        make += side == 'make'; placed += side == 'placed'; level += side == 'level'; none += side == 'none'
        print('   row %2d (%s; middle %s, right %s): same %s, nearer %s -> %s' % (n, rows[n]['kind'], rows[n]['middle'], rows[n]['right'], a.get(n, {}).get('same'), v, side))
rr = len(ans) * len(pairs); need = math.ceil(0.75 * rr)
print('BESIDE THE RULE, NO BAR AND NO VERDICT (Report 180: the lot put the make in the middle in %d of %d pairs): each reader\'s words over the pairs' % (sum(rows[n]['middle'] == 'make' for n in pairs), len(pairs)))
for rd in sorted(ans):
    a = {int(k): v for k, v in ans[rd].items()}; w = [a.get(n, {}).get('nearer') for n in pairs]
    print('   reader %s: middle %d, right %d, level %d, no side and no level %d; on the rows where the make is at the right: %s' % (rd, w.count('middle'), w.count('right'), w.count('level'), len(w) - w.count('middle') - w.count('right') - w.count('level'), ', '.join('row %d %s' % (n, a.get(n, {}).get('nearer')) for n in pairs if rows[n]['right'] == 'make')))
print('reader-rows %d: the make\'s side %d, level %d, the placed pair\'s side %d, no side and no level %d' % (rr, make, level, placed, none))
t2 = make + level >= need; t3 = placed < make
print('T1 (both readers meet C1 and C2): %s' % ('MET' if t1 and len(ans) == 2 else 'NOT MET'))
print('T2 (the make\'s side or level on at least %d of %d): %d: %s' % (need, rr, make + level, 'MET' if t2 else 'NOT MET'))
print('T3 (the placed pair\'s side on fewer reader-rows than the make\'s): %d against %d: %s' % (placed, make, 'MET' if t3 else 'NOT MET'))
print('BY THE RULE: %s' % ('the make is carried to the lead for his ruling; nothing is placed on the tally' if (t1 and len(ans) == 2 and t2 and t3) else 'the make is closed, not placed; line 8 stays NOT MET by name on the placed pair'))
