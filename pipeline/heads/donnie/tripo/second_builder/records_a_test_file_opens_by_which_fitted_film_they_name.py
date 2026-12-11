#!/usr/bin/env python3
"""records_a_test_file_opens_by_which_fitted_film_they_name.py: a READER of words in files (no run of a test, nothing judged).

    python3 -B second_builder/records_a_test_file_opens_by_which_fitted_film_they_name.py --test shapes.test.mjs --names A=sha8 [--names B=sha8 ...] --out OUT.json

In the test file (read as text) every word that ends in .json is taken as a record's name; it is sought in the test's folder
and in second_builder/ (the name's last part; a name with ${...} in it is counted apart as NOT FOLLOWED). Each record found is
read as text and asked which of the given sha256 beginnings (8 hex) it holds. Each name is laid to the describe( line above it
(a 'row' here is a describe block, not an it). Printed: how many records were found, how many hold each beginning and each
pair of them, and how many describe blocks open a record that holds each. It says what the records NAME, not what a row
reads from them: a record may name a file it does not read. Written for B6512."""
import argparse, json, os, re
ap = argparse.ArgumentParser(); ap.add_argument('--test', required=True); ap.add_argument('--names', action='append', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(a.test)); names = dict(n.split('=', 1) for n in a.names)
rows = []; cur = None; found = {}; not_followed = 0; missing = set()
for n, line in enumerate(open(a.test).read().split('\n'), 1):
    if line.startswith('describe('): cur = n
    for w in re.findall(r'[A-Za-z0-9_${}./-]+\.json', line):
        if '${' in w and not w.startswith('${DIR}/'): not_followed += 1; continue
        base = w.split('/')[-1]; path = None
        for c in (os.path.join(here, base), os.path.join(here, 'second_builder', base)):
            if os.path.isfile(c): path = c; break
        if path is None: missing.add(base); continue
        if path not in found:
            t = open(path).read(); found[path] = sorted(k for k, v in names.items() if v in t)
        rows.append((cur, path))
by = {k: sum(1 for v in found.values() if k in v) for k in names}
only = {k: sum(1 for v in found.values() if v == [k]) for k in names}
blocks = {k: len({r for r, p in rows if r is not None and k in found[p]}) for k in names}
blocks_only = {k: len({r for r, p in rows if r is not None and found[p] == [k]}) for k in names}
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/records_a_test_file_opens_by_which_fitted_film_they_name.py', test=os.path.basename(a.test), names=names,
           recordsFound=len(found), namesNotFound=len(missing), namesNotFollowed=not_followed, describeBlocks=len({r for r, p in rows if r is not None}),
           recordsHolding=by, recordsHoldingThatOneAlone=only, describeBlocksOpeningARecordHolding=blocks, describeBlocksOpeningARecordHoldingThatOneAlone=blocks_only,
           records={os.path.relpath(p, here): v for p, v in sorted(found.items()) if v})
json.dump(out, open(a.out, 'w'), indent=1)
print({k: out[k] for k in ('recordsFound', 'namesNotFound', 'namesNotFollowed', 'describeBlocks', 'recordsHolding', 'recordsHoldingThatOneAlone', 'describeBlocksOpeningARecordHolding', 'describeBlocksOpeningARecordHoldingThatOneAlone')})
