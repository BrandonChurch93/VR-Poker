"""copy_of_a_folder_with_the_clean_checkout_leaf_set_to_0.py SRC DST REPORT.json: a print's helper, read-only on SRC.

A trial pair is read in a PRIVATE COPY of the folder (trial_pair_in_a_private_copy_of_the_folder_2.sh). There the clone's own
`git status --short` lists the copy's files, so every reader that writes checkout.filesThatDifferFromTheCommit writes a count over
0, and each row that asks that leaf to be 0 stops there, before it reads a value. This helper copies SRC to DST and, in DST's
jsons alone, sets to 0 every leaf named filesThatDifferFromTheCommit that lies under a key named `checkout` and is over 0, and
lists each one (file, path, the count it held) in REPORT.json. suite_rows.py --dir DST then tells which of those rows are red by a
value and which by that leaf alone. DST's rows are a PRINT, not the folder's rows: no row is changed, no bar moved, and nothing
read in DST is a record of a clean checkout. It judges nothing.
"""
import json, os, shutil, sys

def walk(x, path, hits, under):
    if isinstance(x, dict):
        for k in list(x):
            if k == 'filesThatDifferFromTheCommit' and under and isinstance(x[k], int) and x[k] > 0:
                hits.append(('/'.join(path + [k]), x[k])); x[k] = 0
            else: walk(x[k], path + [str(k)], hits, k == 'checkout')
    elif isinstance(x, list):
        for i, y in enumerate(x): walk(y, path + [str(i)], hits, under)

def main():
    src, dst, rep = sys.argv[1:4]
    if os.path.exists(dst): shutil.rmtree(dst)
    shutil.copytree(src, dst, symlinks=True, ignore=shutil.ignore_patterns('__pycache__'))
    out = {'says': __doc__.strip(), 'from': src, 'to': dst, 'files': {}}
    for root, _, files in os.walk(dst):
        for f in sorted(files):
            if not f.endswith('.json'): continue
            p = os.path.join(root, f)
            try: d = json.load(open(p))
            except Exception: continue
            hits = []; walk(d, [], hits, False)
            if hits:
                json.dump(d, open(p, 'w'), indent=1); out['files'][os.path.relpath(p, dst)] = [{'path': a, 'held': b} for a, b in hits]
    out['jsonsChanged'] = len(out['files']); out['leavesSetTo0'] = sum(len(v) for v in out['files'].values())
    json.dump(out, open(rep, 'w'), indent=1); print('jsons changed', out['jsonsChanged'], 'leaves set to 0', out['leavesSetTo0'])

if __name__ == '__main__': main()
