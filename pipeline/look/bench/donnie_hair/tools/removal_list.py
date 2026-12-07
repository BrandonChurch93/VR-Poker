"""The list of scratch files that are to be removed from the sandbox (B2042 (1)): path, bytes and sha256 of each, written BEFORE they go. It removes nothing.

  python3 -B removal_list.py --json out.json --group 'name|dir|keepPrefix1,keepPrefix2,...|onlyRegex' [--group ...]

Every plain file of dir (not below it) whose name matches onlyRegex (empty: every file) and does not begin with one of the keep prefixes followed by a dot.
The stills' own .record.json files are listed with them. Told: per group the files and MB; the whole.
"""
import argparse, json, os, re, hashlib
ap = argparse.ArgumentParser(); ap.add_argument('--json', required=True); ap.add_argument('--group', action='append', required=True); a = ap.parse_args()
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/removal_list.py', 'groups': {}}; whole = 0
for g in a.group:
    name, d, keep, only = g.split('|', 3); keep = [k for k in keep.split(',') if k]; fs = []
    for f in sorted(os.listdir(d)):
        p = os.path.join(d, f)
        if not os.path.isfile(p) or (only and not re.search(only, f)) or any(f.startswith(k + '.') for k in keep): continue
        fs.append({'file': f, 'bytes': os.path.getsize(p), 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest()})
    b = sum(q['bytes'] for q in fs); whole += b; out['groups'][name] = {'dir': d, 'kept': keep, 'only': only, 'files': len(fs), 'bytes': b, 'list': fs}; print(name, len(fs), 'files', round(b / 1e6, 1), 'MB')
out['wholeBytes'] = whole; json.dump(out, open(a.json, 'w'), indent=0); print('whole', round(whole / 1e6, 1), 'MB')
