#!/usr/bin/env python3
"""fitted_record.py: writes which fitted file the join's fit made of which raw head file (a record for rows that read a FITTED file
and must be of this very head file). Reads only the files named; changes none.

    python3 -B fitted_record.py --raw donnie-head.film.glb --fit-report p.fit.film.json --fitted p.n.film.glb --join-tree /tmp/w/jn --tier film --out r.json

It stops unless the fit's own report names the raw file's sha256 as its input."""
import argparse, hashlib, json, subprocess
ap = argparse.ArgumentParser()
for k in ('raw', 'fit-report', 'fitted', 'join-tree', 'tier', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rep = json.load(open(a.fit_report)); raw = sha(a.raw)
assert rep['inSha256'] == raw and rep['tier'] == a.tier, 'the fit report is not of this raw file'
tip = subprocess.run(['git', '-C', a.join_tree, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/fitted_record.py', tier=a.tier, raw=dict(sha256=raw), fitted=dict(sha256=sha(a.fitted), bytes=len(open(a.fitted, 'rb').read())),
           joinTreeTip=tip, by=['pipeline/mouth/fit_mouth.py --man donnie --tier %s --from trial' % a.tier, 'pipeline/mouth/teeth_nodes.py --material donnie_clay_teeth'],
           fitReportSays=dict(inSha256=rep['inSha256'], after=rep.get('after')))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False); print(json.dumps(out)[:300])
