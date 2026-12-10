#!/usr/bin/env python3
"""parts_px_table_from_bit_plane_jsons.py (second builder; B5893 (2), Dec 10): one table of the px each named draw covers in whole stills.

  python3 -B parts_px_table_from_bit_plane_jsons.py --row NAME=WHOLE.json [--row ...] --out OUT.json

WHOLE.json is what flat_parts_px_in_a_box_by_bit_planes.py wrote for the whole frame of one still. For each row it lists, for every
part whose name begins with eyeball, teeth, hair, head, tongue, mouth, donnie_ (and any name given by --also), the px its own draw
covers (the px where it is the nearest draw), how many of them are dark in the lit still, and the box of its px. It adds nothing up
and compares nothing; a part not met in a still is written as 0 px with no box.
"""
import argparse, json
ap = argparse.ArgumentParser(); ap.add_argument('--row', action='append', required=True); ap.add_argument('--also', action='append', default=[]); ap.add_argument('--out', required=True)
a = ap.parse_args(); heads = ('eyeball', 'teeth', 'hair', 'head', 'tongue', 'mouth', 'donnie_') + tuple(a.also)
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/parts_px_table_from_bit_plane_jsons.py', 'rows': {}}; names = []
for r in a.row:
    n, f = r.split('=', 1); d = json.load(open(f)); got = {}
    for x in d['rows']:
        p = x.get('part'); nm = p.get('name') if isinstance(p, dict) else None
        if nm and nm.startswith(heads):
            got[nm] = {'px': x['px'], 'darkPx': x['darkPx'], 'boxOfItsPx': x['boxOfItsPx']}
            if nm not in names: names.append(nm)
    out['rows'][n] = {'json': f, 'still': d.get('still'), 'stillSha256': d.get('stillSha256'), 'head': d.get('head'), 'box': d.get('box'), 'parts': got}
for n in out['rows']:
    for nm in names: out['rows'][n]['parts'].setdefault(nm, {'px': 0, 'darkPx': 0, 'boxOfItsPx': None})
json.dump(out, open(a.out, 'w'), indent=1)
names.sort(); print('still | ' + ' | '.join(names))
for n, r in out['rows'].items(): print(n + ' | ' + ' | '.join(str(r['parts'][nm]['px']) for nm in names))
