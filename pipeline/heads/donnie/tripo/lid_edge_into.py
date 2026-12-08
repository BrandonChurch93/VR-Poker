#!/usr/bin/env python3
"""lid_edge_into.py: one tier's lid_edge.py report set into lid_edge_on_the_page.json, the other tier kept (no reading of its own).

    python3 lid_edge_into.py --tier rough --report R.json --out lid_edge_on_the_page.json

R.json is lid_edge.py --report's file for the still at the look held on the player with 17 handed to the page's camera. It stops unless
the report names that tier and a camera of 17 degrees. Nothing is counted here.
"""
import argparse, json
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--report', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
r = json.load(open(a.report)); assert r['tier'] == a.tier and r['camera']['fovDeg'] == 17, 'not this tier\'s still at 17'
d = json.load(open(a.out)); d['tiers'][a.tier] = r; json.dump(d, open(a.out, 'w'), indent=1); print(a.tier, r['headSha256'][:8], 'set into', a.out)
