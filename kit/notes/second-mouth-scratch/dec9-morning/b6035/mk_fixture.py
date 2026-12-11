#!/usr/bin/env python3
"""SCRATCH mk_fixture.py <kept pose record> <out json> <x,y> ...: the record of the unit row tests/pipeline.mouth.piece-before-skin.test.ts (B6035 (5)).
From a record my far-dots file kept (eye, aim, fov, W, H, px, dots, meshes as the page posed them): the head's mesh whole (name, world, index, part; of the meshes that carry parts, the one the tool itself reads), the
teeth nodes left out (no triangle of theirs covers the named px), px = the px named, dots = none. No picture; points and triangle rows only."""
import sys, json, base64, numpy as np
J = json.load(open(sys.argv[1])); heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):  # as piece_before_skin.py chooses the head: the mesh with the most triangles that hold no skin point
    p = np.frombuffer(base64.b64decode(m['part']), np.float32).round().astype(int); I = np.frombuffer(base64.b64decode(m['index']), np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
m = max(heads, key=has_piece); out = {'eye': J['eye'], 'aim': J['aim'], 'fov': J['fov'], 'W': J['W'], 'H': J['H'], 'px': [[int(v) for v in s.split(',')] for s in sys.argv[3:]], 'dots': [],
       'meshes': [{'name': m['name'], 'world': m['world'], 'index': m['index'], 'part': m['part']}]}
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':')); open(sys.argv[2], 'a').write('\n')
