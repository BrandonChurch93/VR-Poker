#!/usr/bin/env python3
"""Pairs of pictures by thing: WH=<where.json> python3 pairs_by_thing.py <a.png> <b.png> [<a2.png> <b2.png> ...]
For each pair: the pixels with a channel step over 8 and over 32 (diff_where.py), then by thing over8/over32 (largest step)."""
import json,sys,subprocess,os
WH=os.environ.get("WH","where.json")
D=os.path.dirname(os.path.abspath(__file__))
for a,b in zip(sys.argv[1::2],sys.argv[2::2]):
    d=json.loads(subprocess.check_output(['python3',D+'/diff_where.py',''+WH+'',a,b]))
    print(f"{a} vs {b}: over8 {d['over8']} over32 {d['over32']}")
    print('   '+'; '.join(f"{k.replace('every ','')} {v['over8']}/{v['over32']} ({v['largestStep']})" for k,v in d['byThing'].items()))
