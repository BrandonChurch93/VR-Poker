"""one_sided.py: marks named materials of a head file single-sided, so triangles turned away from the eye are not drawn.

    python3 one_sided.py IN.glb OUT.glb --materials donnie_clay_face[,more]

Nothing else in the file changes (no point, no picture, no shape). Prints each material's old and new word.
"""
import argparse, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--materials', required=True); a = ap.parse_args()
J, B = glbio.load(a.src); want = set(a.materials.split(',')); seen = set()
for m in J['materials']:
    was = bool(m.get('doubleSided', False))
    if m['name'] in want:
        seen.add(m['name']); m.pop('doubleSided', None)
    print(f"{m['name']:24s} {'two-sided' if was else 'one-sided'} -> {'two-sided' if m.get('doubleSided') else 'one-sided'}")
if seen != want: raise SystemExit(f'not in the file: {sorted(want - seen)}')
glbio.save(a.out, J, B)
