"""The list of scratch files that are to be removed from the sandbox (B2042 (1)): path, bytes and sha256 of each, written BEFORE they go. It removes nothing.

  python3 -B removal_list.py --json out.json --group 'name|dir|keepPrefix1,keepPrefix2,...|onlyRegex' [--group ...]

Every plain file of dir (not below it) whose name matches onlyRegex (empty: every file) and does not begin with one of the keep prefixes followed by a dot.
The stills' own .record.json files are listed with them. Told: per group the files and MB; the whole.
--tree 'name|dir|how' (B2091 (4)): a whole folder. how = git: a checkout (its commit, and every file that differs from the commit); how = cache: files and bytes
only; how = files: every file below it with bytes and sha256.
"""
import argparse, json, os, re, hashlib, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--json', required=True); ap.add_argument('--group', action='append', default=[]); ap.add_argument('--tree', action='append', default=[]); a = ap.parse_args()
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/removal_list.py', 'groups': {}}; whole = 0
for g in a.group:
    name, d, keep, only = g.split('|', 3); keep = [k for k in keep.split(',') if k]; fs = []
    for f in sorted(os.listdir(d)):
        p = os.path.join(d, f)
        if not os.path.isfile(p) or (only and not re.search(only, f)) or any(f.startswith(k + '.') for k in keep): continue
        fs.append({'file': f, 'bytes': os.path.getsize(p), 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest()})
    b = sum(q['bytes'] for q in fs); whole += b; out['groups'][name] = {'dir': d, 'kept': keep, 'only': only, 'files': len(fs), 'bytes': b, 'list': fs}; print(name, len(fs), 'files', round(b / 1e6, 1), 'MB')
out['trees'] = {}
for t in a.tree:   # --tree 'name|dir|how': a whole folder (B2091 (4)). how = git: a checkout; told: its commit and every file that differs from that commit (those with sha256), no list of the files git holds.
    name, d, how = t.split('|', 2); n = 0; b = 0; fs = []   # how = cache: files and bytes only (a cache of public packages). how = files: every file below it with bytes and sha256.
    for r, ds, ff in os.walk(d):
        for f in ff:
            q = os.path.join(r, f)
            if os.path.islink(q): continue
            n += 1; z = os.path.getsize(q); b += z
            if how == 'files': fs.append({'file': os.path.relpath(q, d), 'bytes': z, 'sha256': hashlib.sha256(open(q, 'rb').read()).hexdigest()})
    e = {'dir': d, 'how': how, 'files': n, 'bytes': b}
    if how == 'git':
        e['commit'] = subprocess.run(['git', '-C', d, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(); st = [l for l in subprocess.run(['git', '-C', d, 'status', '--short'], capture_output=True, text=True).stdout.splitlines()]
        e['filesOfTheCommitNotInTheFolder'] = sum(1 for l in st if l[:2] == ' D'); oth = [l for l in st if l[:2] != ' D']; e['otherThanTheCommit'] = []
        for l in oth:
            q = os.path.join(d, l[3:]); e['otherThanTheCommit'].append({'status': l[:2], 'file': l[3:], 'what': 'a link to ' + os.readlink(q) if os.path.islink(q) else ('sha256 ' + hashlib.sha256(open(q, 'rb').read()).hexdigest() if os.path.isfile(q) else 'a folder')})
    if how == 'files': e['list'] = fs
    out['trees'][name] = e; whole += b; print(name, n, 'files', round(b / 1e6, 1), 'MB', e.get('commit', '')[:8], e.get('otherThanTheCommit', ''))
out['wholeBytes'] = whole; json.dump(out, open(a.json, 'w'), indent=0); print('whole', round(whole / 1e6, 1), 'MB')
