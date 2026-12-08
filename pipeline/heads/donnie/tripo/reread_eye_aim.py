#!/usr/bin/env python3
"""reread_eye_aim.py: lays one tier's eye_aim.py report into eye_aim_on_the_page.json and into its own named reading for the row of B1945 (B3437 (2)).

    python3 -B reread_eye_aim.py --tier rough --report AIM.json --on 2e3f4fe7 --read-again "..." [--write]

AIM.json is eye_aim.py's report of this folder's TIER head file with the record of the page's still at 26.3 on llvmpipe. It is laid as it
is into eye_aim_on_the_page.json's tiers.TIER, and written with the sentence of --read-again as
eye_aim_at_the_held_look_26_3_llvmpipe_named_TIER_sha256_XXXXXXXX_on_ON.json, which eye_aim_at_the_held_look_row.json then names for the
tier. It stops if the report is not of this folder's head file. It reads no picture and judges nothing."""
import argparse, hashlib, json, os, sys
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--report', required=True); ap.add_argument('--on', required=True); ap.add_argument('--read-again', required=True); ap.add_argument('--write', action='store_true'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); r = json.load(open(a.report)); own = hashlib.sha256(open(os.path.join(H, 'donnie-head.%s.glb' % a.tier), 'rb').read()).hexdigest()
if r['head']['sha256'] != own or 'onThePage' not in r: sys.exit('the report is not of this folder\'s %s head file with a still\'s record' % a.tier)
P = os.path.join(H, 'eye_aim_on_the_page.json'); J = json.load(open(P)); was = J['tiers'][a.tier]; J['tiers'][a.tier] = r; J['readAgain'] = (J.get('readAgain', '') + ' ' + a.read_again).strip()
name = 'eye_aim_at_the_held_look_26_3_llvmpipe_named_%s_sha256_%s_on_%s.json' % (a.tier, own[:8], a.on); I = os.path.join(H, 'eye_aim_at_the_held_look_row.json'); X = json.load(open(I)); X[a.tier] = name
e = lambda d: {n: (d['onTheFile'][n]['toHisLeftDeg'], d['onTheFile'][n]['downDeg'], d['onThePage']['eyes'][n]['angleToTheLineToTheSeatDeg']) for n in ('eyeball_L', 'eyeball_R')}
print(a.tier, 'was (sha256 %s)' % was['head']['sha256'][:8], e(was), 'now', e(r), name)
if a.write:
    json.dump(J, open(P, 'w'), indent=1); json.dump(dict(r, readAgain=a.read_again), open(os.path.join(H, name), 'w'), indent=1); json.dump(X, open(I, 'w'), indent=1); print('written')
