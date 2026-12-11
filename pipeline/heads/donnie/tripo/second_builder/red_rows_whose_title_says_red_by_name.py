#!/usr/bin/env python3
"""red_rows_whose_title_says_red_by_name.py: a READER of titles. It changes nothing, judges nothing, holds no bar.

    python3 -B red_rows_whose_title_says_red_by_name.py [--out r.json]

Of the rows red by value in rhf6/unit_by_value/standing_folder.rows.json (failedByValue): those whose own title holds the words
"red by name", with the words that follow up to the closing bracket. What it does not do: say why a row is red or whose it is."""
import argparse, json, os, re
H = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--out', default=''); a = ap.parse_args()
R = json.load(open(os.path.join(H, 'rhf6/unit_by_value/standing_folder.rows.json'))); F = R['failedByValue']
hit = [r for r in F if 'red by name' in r['name']]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/red_rows_whose_title_says_red_by_name.py', rough=R.get('rough'), film=R.get('film'), redByValue=len(F), titlesWithRedByName=len(hit),
           rows=[dict(start=r['name'][:60], words=(re.search(r'red by name[^)]*', r['name']) or [None])[0], tier='rough' if ' rough' in r['name'] else 'film' if ' film' in r['name'] else None) for r in hit])
for r in out['rows']: print('%s | %s | %s' % (r['tier'], r['start'][9:56], r['words'][:70]))
print('red by value', out['redByValue'], '| titles with "red by name"', out['titlesWithRedByName'])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
