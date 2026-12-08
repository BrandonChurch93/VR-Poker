#!/usr/bin/env python3
"""eye_aim.py: where each eyeball's forward points, on the file and on the page (reads only; numpy).

    python3 eye_aim.py --glb donnie-head.rough.glb [--record STILL.png.record.json] [--report r.json]

WHY: B1919 (2) (a): both blind readers of the seat's own sheet read both eyes as turned to the picture's right, past the viewer, while
the look is held on the player. The lead: measure first whose it is. With no aim laid, do the two eyeballs' forwards lie within 1
degree of the head's forward? If not it is the file's, if so it is the aim's.

AN EYE'S FORWARD is the line from the ball's middle (the node's own origin; the ball's points stand round it) through the middle of the
pupil's points (COLOR_0's lum under 0.006, pupil_mark.py's rule), in the node's own axes.
ON THE FILE (no aim laid): a ball's node carries no turn of its own, so its forward in the head's frame is that line as it stands. Said
per ball: degrees to his left (about +y; +x is his left), degrees down (about +x), and the whole angle to the head's forward (+z, the
axis src/faces/head.ts applyFace says the head looks down). Bar (the lead's): 1 degree.
ON THE PAGE (--record, a still of ring_still.mjs with the seat's flags, whose record holds each ball's matrix in the room, the matrix
of what it hangs on, the turn the page had set and the place the look is held on): the forward in the room is the ball's matrix on
the file's forward; the line to the seat runs from the ball's middle in the room to the place the look is held on. Said per ball: the
angle between the two; its parts in the head's frame (how far the forward stands to his left of that line, and below it); the turn
the page had set; and how far from the look's place the forward's line passes it (mm, at its nearest). A row of the head's test reads
`angleToTheLineToTheSeatDeg` (bar 1 degree). What this does NOT say: how the eyes look, or which lid covers what.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
LUM = np.array([0.2126, 0.7152, 0.0722]); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
unit = lambda v: v / np.linalg.norm(v)
left_down = lambda v: (float(np.degrees(np.arctan2(v[0], v[2]))), float(np.degrees(np.arcsin(np.clip(-v[1], -1, 1)))))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--record'); ap.add_argument('--report'); ap.add_argument('--pupil-as-in'); a = ap.parse_args()
    import glbio
    J, B = glbio.load(a.glb); out = dict(tool='pipeline/heads/donnie/tripo/eye_aim.py', head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), barDeg=1.0, onTheFile={}); fw = {}
    for name in ('eyeball_L', 'eyeball_R'):
        nd = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][nd['mesh']]['primitives'][0]
        assert 'rotation' not in nd and 'matrix' not in nd and 'scale' not in nd, 'the ball\'s node carries a turn of its own; this reader takes none'
        P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); C = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(float) / 65535.0
        pup = (C[:, :3] @ LUM) < 0.006; asin = None
        if a.pupil_as_in:   # --pupil-as-in OTHER.glb: the pupil's points are the points OTHER.glb's same ball holds under 0.006 (for a file whose pupil's paint no longer stands under it); it stops unless the two balls hold the same points
            Jo, Bo = glbio.load(a.pupil_as_in); po = Jo['meshes'][next(n for n in Jo['nodes'] if n.get('name') == name)['mesh']]['primitives'][0]
            Po = np.asarray(glbio.acc(Jo, Bo, po['attributes']['POSITION']), float); assert Po.shape == P.shape and float(np.abs(Po - P).max()) == 0.0, 'the two files\' balls do not hold the same points'
            pup = (glbio.acc(Jo, Bo, po['attributes']['COLOR_0']).astype(float)[:, :3] / 65535.0 @ LUM) < 0.006; asin = dict(file=os.path.basename(a.pupil_as_in), sha256=sha(a.pupil_as_in), pointsOfThisFileUnder0006=int(((C[:, :3] @ LUM) < 0.006).sum()))
        f = unit(P[pup].mean(0)); fw[name] = f; l, d = left_down(f)
        out['onTheFile'][name] = dict(points=len(P), pupilPoints=int(pup.sum()), ballsMiddleInTheHeadsFrameMm=[round(v * 1000, 2) for v in nd.get('translation', [0, 0, 0])], forwardInTheHeadsFrame=[round(float(v), 5) for v in f],
                                      toHisLeftDeg=round(l, 2), downDeg=round(d, 2), angleToTheHeadsForwardDeg=round(float(np.degrees(np.arccos(np.clip(f[2], -1, 1)))), 2))
        if asin: out['onTheFile'][name]['pupilsPointsTakenAsIn'] = asin
    L, R = out['onTheFile']['eyeball_L'], out['onTheFile']['eyeball_R']
    out['onTheFile']['theTwoForwardsApartDeg'] = round(float(np.degrees(np.arccos(np.clip(fw['eyeball_L'] @ fw['eyeball_R'], -1, 1)))), 2)
    out['onTheFile']['theirMiddleToHisLeftDeg'] = round((L['toHisLeftDeg'] + R['toHisLeftDeg']) / 2, 2)
    if a.record:
        r = json.load(open(a.record)); assert r['head']['sha256'] == out['head']['sha256'], 'the still is not of this head file'; assert r['checkout']['filesThatDifferFromTheCommit'] == 0
        look = np.array(r['lookHeldOnM'], float); pg = dict(record=os.path.basename(a.record), stillSha256=r['pngSha256'], checkout=r['checkout'], tier=r['tier'], state=r['state'], lookHeldOnM=r['lookHeldOnM'], camera=r['camera'], lookJsonSha256=r['lookJsonSha256'], eyes={})
        for name in ('eyeball_L', 'eyeball_R'):
            b = r['eyeballsInTheRoom'][name]; M = np.array(b['world'], float).reshape(4, 4).T; Pm = np.array(b['hangsOnWorld'], float).reshape(4, 4).T
            at = M[:3, 3]; f = unit(M[:3, :3] @ fw[name]); to = unit(look - at); Rp = Pm[:3, :3] / np.linalg.norm(Pm[:3, :3], axis=0)
            fl, fd = left_down(Rp.T @ f); tl, td = left_down(Rp.T @ to); t = float((look - at) @ f); miss = look - (at + t * f)
            hf = unit(Rp @ np.array([0, 0, 1.0])); x, y, z, w = b['turn']
            pg['eyes'][name] = dict(ballsMiddleInTheRoomM=[round(float(v), 5) for v in at], hangsOn=b['hangsOn'], forwardInTheRoom=[round(float(v), 5) for v in f], lineToTheSeatInTheRoom=[round(float(v), 5) for v in to],
                                    angleToTheLineToTheSeatDeg=round(float(np.degrees(np.arccos(np.clip(f @ to, -1, 1)))), 2),
                                    forwardStandsToHisLeftOfTheLineDeg=round(fl - tl, 2), forwardStandsBelowTheLineDeg=round(fd - td, 2),
                                    inTheHeadsFrame=dict(forwardToHisLeftDeg=round(fl, 2), forwardDownDeg=round(fd, 2), lineToTheSeatToHisLeftDeg=round(tl, 2), lineToTheSeatDownDeg=round(td, 2)),
                                    theTurnThePageHadSetDeg=r['ballsTurnAtTheStillDeg'][name], theFilesOwnForwardAtNoTurn=out['onTheFile'][name]['toHisLeftDeg'],
                                    theHeadsForwardToTheLineToTheSeatDeg=round(float(np.degrees(np.arccos(np.clip(hf @ to, -1, 1)))), 2),
                                    theForwardsLinePassesTheLooksPlaceByMm=round(float(np.linalg.norm(miss)) * 1000, 1), seatM=round(float(np.linalg.norm(look - at)), 3))
        out['onThePage'] = pg
    print(json.dumps(out))
    if a.report: json.dump(out, open(a.report, 'w'), indent=1)

if __name__ == '__main__':
    main()
