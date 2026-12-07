#!/usr/bin/env python3
"""Which head and body files the page's strand tile can reach (B2361 (2): one tile serves every man).
src/faces/strand-tile.ts applyStrandTile wires the tile only into a mesh whose geometry carries `_flow` (the file's `_FLOW`); a mesh without it is left untouched.
Told for each .glb given: its sha256, and each mesh's primitives that carry _FLOW / _FLOWG / _PART. Reads the files' JSON part only; opens nothing for writing.

  python3 -B tile_reach_of_heads.py file.glb [file.glb ...] [--json out.json]
"""
import sys, json, struct, hashlib, argparse, os

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('files', nargs='+'); ap.add_argument('--json'); a = ap.parse_args(); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/tile_reach_of_heads.py', 'files': []}
    for f in a.files:
        b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); rows = []
        for m in j.get('meshes', []):
            for p in m['primitives']:
                at = p['attributes']; rows.append({'mesh': m.get('name'), '_FLOW': '_FLOW' in at, '_FLOWG': '_FLOWG' in at, '_PART': '_PART' in at})
        r = {'path': f, 'sha256': hashlib.sha256(b).hexdigest(), 'primitives': len(rows), 'primitivesWithFlow': sum(x['_FLOW'] for x in rows), 'meshesWithFlow': sorted({x['mesh'] for x in rows if x['_FLOW']}), 'meshesWithPart': sorted({x['mesh'] for x in rows if x['_PART']})}
        out['files'].append(r); print(os.path.basename(f), '| sha256', r['sha256'][:8], '| primitives', r['primitives'], '| with _FLOW', r['primitivesWithFlow'], r['meshesWithFlow'], '| with _PART', r['meshesWithPart'])
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
