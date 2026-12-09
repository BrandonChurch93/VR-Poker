#!/usr/bin/env python3
"""bytes_record.py <man> <commit that holds his head pair before the mouth> [folder of the pair in that commit]

Makes a man's entry of pipeline/mouth/built/bytes.json again (the lead, B3464 (2): by its own command, in the same commit
as the new pair, never by hand). It does what tests/pipeline.mouth.bytes.test.ts does for the man: his head pair is read
out of git at the named commit (never from the working tree), fitted into a folder of the machine's own by the tool his
fit names under `tool` (fit_mouth.py without it), then by teeth_nodes.py when his fit names teethNodes, with the piece as
committed (make_piece.py is not run), and the sha256 of what went in and of what is written are set down for both tiers.
`from` and `readAt` become the named commit; `landed` is true when what is written is, on both tiers, the file in
public/assets/men, and false otherwise (printed). Every other key of his entry (`whereMissing`) and every other man's
entry stay as they are; the file keeps its layout (json, indent 1). Run it after pipeline/mouth/build.sh has written the
pair:

  bash pipeline/mouth/build.sh sal <commit> public/assets/men
  python3 pipeline/mouth/bytes_record.py sal <commit> public/assets/men
"""
import sys, os, json, hashlib, subprocess, tempfile, shutil, re
man, commit = sys.argv[1], sys.argv[2]; folder = sys.argv[3] if len(sys.argv) > 3 else 'public/assets/men'
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '..', '..'))
commit = subprocess.check_output(['git', '-C', root, 'rev-parse', commit + '^{commit}']).decode().strip()
fit = json.load(open(os.path.join(here, 'fit', man + '.json'))); tool = fit.get('tool', 'fit_mouth.py')
if not re.fullmatch(r'[A-Za-z0-9_]+\.py', tool): sys.exit('the fit names a tool that is not a .py file of pipeline/mouth: ' + tool)
sha = lambda b: hashlib.sha256(b).hexdigest()
rec_file = os.path.join(here, 'built', 'bytes.json'); rec = json.load(open(rec_file)); entry = rec['men'].setdefault(man, {})
tmp = tempfile.mkdtemp(prefix='mouth-bytes-record-'); env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1'); landed = True
try:
    tiers = {}
    for tier in ('film', 'rough'):
        head = subprocess.check_output(['git', '-C', root, 'show', f'{commit}:{folder}/{man}-head.{tier}.glb'])
        src = os.path.join(tmp, f'{man}-head.{tier}.glb'); open(src, 'wb').write(head); out = os.path.join(tmp, f'fitted.{tier}.glb')
        subprocess.run(['python3', os.path.join(here, tool), '--man', man, '--tier', tier, '--in', src, '--out', out, '--report', os.path.join(tmp, f'report.{tier}.json'), '--from', commit],
                       check=True, stdout=subprocess.DEVNULL, env=env, cwd=root)
        if fit.get('teethNodes'):
            nodes = os.path.join(tmp, f'nodes.{tier}.glb')
            subprocess.run(['python3', os.path.join(here, 'teeth_nodes.py'), out, nodes, '--material', fit['teethNodes'], '--report', os.path.join(tmp, f'nodes.{tier}.json')],
                           check=True, stdout=subprocess.DEVNULL, env=env, cwd=root); out = nodes
        got = sha(open(out, 'rb').read()); file = os.path.join(root, 'public', 'assets', 'men', f'{man}-head.{tier}.glb')
        there = sha(open(file, 'rb').read()) if os.path.exists(file) else ''
        landed = landed and got == there; tiers[tier] = {'in': sha(head), 'out': got}
        print(f'{man} {tier}: in {sha(head)[:12]}, the tool {tool} writes {got[:12]}, the file in public/assets/men {there[:12] or "is not there"}')
finally:
    shutil.rmtree(tmp, ignore_errors=True)
new = {'from': commit, 'readAt': commit, 'landed': landed}
for k, v in entry.items():
    if k not in ('from', 'readAt', 'landed', 'film', 'rough'): new[k] = v
new['film'] = tiers['film']; new['rough'] = tiers['rough']; rec['men'][man] = new
raw = open(rec_file).read(); open(rec_file, 'w').write(json.dumps(rec, indent=1, ensure_ascii=False) + ('\n' if raw.endswith('\n') else ''))
print(f'{man}: from and readAt {commit}, landed {str(landed).lower()}; written to pipeline/mouth/built/bytes.json')
