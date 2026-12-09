#!/usr/bin/env python3
"""teeth_nodes_carrying_normals.py: for a TRIAL alone (B4605 bar (3)): runs the join's pipeline/mouth/teeth_nodes.py with three
lines changed IN MEMORY, so that a head whose shapes carry a NORMAL beside the POSITION passes it. The join's file is not
changed, nor any file of either tree; no named head file is written by this (the out path is the caller's, a trial's).

    python3 -B second_builder/teeth_nodes_carrying_normals.py --join /tmp/w/jn IN.glb OUT.glb [--material donnie_clay_teeth] [--report out.json] --changes c.json

WHY: the join's teeth_nodes.py (tree 01cede1a, line 40) stops with "a head whose shapes carry more than POSITION is not
handled" (MEASURED on trial z1's fit, 9:28 PM MT Dec 8). The mend of that file is its owner's; this is what a trial is drawn
through until then, and it is named on the trial's key.
THE THREE CHANGES (each old line must stand in the join's file exactly once, else this stops):
 1. the assert: every shape of the head's draw carries POSITION alone, or every one POSITION and NORMAL; a NORMAL is read as
    the float it is (any other type stops).
 2. the head's draw after the teeth are taken out: each shape gets its NORMAL rows of the points kept, written as the join's
    glbio.Rewriter.add_shape writes a shape's POSITION (sparse floats where that is smaller).
 3. the two teeth draws get POSITION alone, as before; it stops if a point of theirs has a NORMAL row that is not 0.
--changes gets: the join file's sha256, the sha256 of the source run, and the old and new lines.
"""
import hashlib, json, os, sys
i = sys.argv.index('--join'); join = sys.argv[i + 1]; del sys.argv[i:i + 2]; i = sys.argv.index('--changes'); ch = sys.argv[i + 1]; del sys.argv[i:i + 2]
path = os.path.join(join, 'pipeline/mouth/teeth_nodes.py'); src = open(path).read()
OLD1 = '    assert all(set(t) == {"POSITION"} for t in targets), "a head whose shapes carry more than POSITION is not handled"\n'
NEW1 = ('    assert all(set(t) == {"POSITION"} for t in targets) or all(set(t) == {"POSITION", "NORMAL"} for t in targets), "a head whose shapes carry more than POSITION and NORMAL is not handled"\n'
        '    assert all(g["accessors"][t["NORMAL"]]["componentType"] == 5126 for t in targets if "NORMAL" in t), "a shape NORMAL that is not a float is not handled"\n'
        '    normal_shapes = [glbio.acc(g, b, t["NORMAL"]).astype(np.float32) for t in targets] if targets and "NORMAL" in targets[0] else None\n')
OLD2 = '            p["targets"] = [{"POSITION": rw.add_shape(shapes[i][rows_])} for i in shape_ids]\n'
NEW2 = ('            if normal_shapes is not None and keep_part:\n'
        '                p["targets"] = [{"POSITION": rw.add_shape(shapes[i][rows_]), "NORMAL": rw.add_shape(normal_shapes[i][rows_])} for i in shape_ids]\n'
        '            else:\n'
        '                assert normal_shapes is None or all(not normal_shapes[i][rows_].any() for i in shape_ids), "a tooth\'s point has a NORMAL row that is not 0"\n'
        '                p["targets"] = [{"POSITION": rw.add_shape(shapes[i][rows_])} for i in shape_ids]\n')
assert src.count(OLD1) == 1 and src.count(OLD2) == 1, "the join's teeth_nodes.py is not the file these changes were written for"
new = src.replace(OLD1, NEW1).replace(OLD2, NEW2); h = lambda s: hashlib.sha256(s.encode()).hexdigest()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/teeth_nodes_carrying_normals.py', toolSha256=hashlib.sha256(open(os.path.abspath(__file__), 'rb').read()).hexdigest(), how=__doc__.split('\n\n', 2)[2].strip(),
               joinsFile=dict(path='pipeline/mouth/teeth_nodes.py', sha256=hashlib.sha256(open(path, 'rb').read()).hexdigest()), sourceRunSha256=h(new), changes=[dict(old=OLD1, new=NEW1), dict(old=OLD2, new=NEW2)], argv=sys.argv[1:]), open(ch, 'w'), indent=1)
sys.path.insert(0, os.path.join(join, 'pipeline/mouth')); sys.argv[0] = path
exec(compile(new, path + ' (with normals carried, in memory)', 'exec'), {'__name__': '__main__', '__file__': path})
