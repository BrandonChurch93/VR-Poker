#!/usr/bin/env python3
"""disc_against_the_corner_by_parts.py: a reader (B3407 (1) (a)). It holds no bar, judges nothing and changes nothing.

The readers of m184 put the picture's left eye's disc against the corner (white at its right 0 to 0.04 of the opening against the
copy's 0.11 to 0.14, STATED by them). The lead: print whether it is the ball's centre in the head file or the look's weights
(the faces' owner's) before touching anything. This prints the parts, per eye, of one still of ring_still.mjs with its record:

  on the file     the ball's middle in the head's frame (the node's own origin) and its forward at no turn: the line from the middle
                  through the ball's point farthest from it (the bulge's top; ball_dark_out_to_an_angle.py's rule), degrees to his
                  left and down of the head's +z.
  the look's      the turn the page had set on the ball at the still (the record's), the forward in the room (the ball's matrix on
                  the file's forward) against the line from the ball's middle to the place the look is held on: the angle, its
                  part to his left, and what that part is in px of the picture across the ball (radius x sin, at the ball's depth).
  in the picture  by dark_over_the_opening.py (as it stands): the opening's columns, the disc's columns, the white at each end
                  over the width, and the dark and the white px of the opening that lie right and left of the disc's columns (a
                  dark corner beside the disc reads to the eye as the disc reaching the corner); and the ball's middle laid into the picture (a pinhole at the record's camera, the number handed
                  to setCamera as the upright angle, held_px_trace.py's rule): its column's place along the opening's width.
  the copy        the same picture reading on the copy of F3 (outside git), where no ball's middle is known.

With the forward on the line to the seat the disc's middle stands at the ball's middle's column, so the white at each end is then
set by where the ball's middle stands between the corners and by the disc's width: the file's and the head's turn to the seat,
not the look's weights. The look's part is the px its miss moves the disc.

    python3 -B disc_against_the_corner_by_parts.py --copy /tmp/ref/F3.png --still NAME=S.png:HEAD.glb [...] --out J.json
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
COPYBOXES = 'left=1684,338,1762,374;right=1850,344,1903,372'; STILLBOXES = 'left=592,282,736,390;right=860,282,1040,390'; BALL = dict(left='eyeball_R', right='eyeball_L')
unit = lambda v: v / np.linalg.norm(v); left_down = lambda v: (float(np.degrees(np.arctan2(v[0], v[2]))), float(np.degrees(np.arcsin(np.clip(-v[1], -1, 1)))))
def picture(pic, boxes):
    t = tempfile.mktemp(suffix='.json'); m = tempfile.mktemp(suffix='.png'); subprocess.run([sys.executable, '-B', os.path.join(H, 'dark_over_the_opening.py'), '--picture', pic, '--boxes', boxes, '--out', t, '--mask', m], capture_output=True, text=True, check=True)
    r = json.load(open(t)); os.remove(t); from PIL import Image
    K = np.asarray(Image.open(m).convert('L')); os.remove(m); x = 0; side = {}
    for kv in boxes.split(';'):   # the reader's own mask, one px a px: 0 dark px of the opening, 255 its white px
        nm, b = kv.split('='); x0, y0, x1, y1 = [int(q) for q in b.split(',')]; v = r['eyes'][nm]; S = K[:y1 - y0, x:x + x1 - x0]; x += x1 - x0 + 4; d0, d1 = v['discsColumns'][0] - x0, v['discsColumns'][1] - x0
        side[nm] = dict(darkPxLeftOfTheDiscsColumns=int((S[:, :d0] == 0).sum()), darkPxRightOfTheDiscsColumns=int((S[:, d1 + 1:] == 0).sum()), whitePxLeftOfTheDiscsColumns=int((S[:, :d0] == 255).sum()), whitePxRightOfTheDiscsColumns=int((S[:, d1 + 1:] == 255).sum()),
                        columnsRightOfTheDiscsThatHoldADarkPx=int((S[:, d1 + 1:] == 0).any(axis=0).sum()), columnsLeftOfTheDiscsThatHoldADarkPx=int((S[:, :d0] == 0).any(axis=0).sum()))
    return r['picture'], {s: dict(side[s], darksWidestRowPx=v['darksWidestRowPx'], openingsColumns=v['openingsColumns'], discsColumns=v['discsColumns'], openingsWidthPx=v['openingsWidthPx'], discsWidthOfColumnsPx=v['discsColumns'][1] - v['discsColumns'][0] + 1,
        whiteLeftOfTheDiscOverWidth=v['whiteLeftOfTheDiscOverWidth'], whiteRightOfTheDiscOverWidth=v['whiteRightOfTheDiscOverWidth'],
        discsMiddleAlongTheWidth=round(((v['discsColumns'][0] + v['discsColumns'][1]) / 2 - v['openingsColumns'][0]) / v['openingsWidthPx'], 3)) for s, v in r['eyes'].items()}
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--copy', required=True); ap.add_argument('--still', action='append', default=[]); ap.add_argument('--out', required=True); a = ap.parse_args()
    import glbio
    pic, eyes = picture(a.copy, COPYBOXES); doc = dict(tool='pipeline/heads/donnie/tripo/disc_against_the_corner_by_parts.py', pictureReader='pipeline/heads/donnie/tripo/dark_over_the_opening.py', leftAndRight="the picture's; the picture's left eye is eyeball_R",
                                                     copyOfF3=dict(picture=pic, boxes=COPYBOXES, eyes=eyes), stillBoxes=STILLBOXES, stills={})
    for kv in a.still:
        name, rest = kv.split('='); still, glb = rest.split(':'); r = json.load(open(still + '.record.json')); n = r['checkout']['filesThatDifferFromTheCommit']
        assert r['head']['sha256'] == sha(glb), 'the still is not of this head file: ' + still; assert n == 0 or n == []
        J, B = glbio.load(glb); pic, eyes = picture(still, STILLBOXES); cam = np.array(r['camera']['placeM'], float); aim = np.array(r['camera']['aimM'], float); Wp, Hp = r['px']
        f = unit(aim - cam); rt = unit(np.cross(f, [0, 1.0, 0])); up = np.cross(rt, f); t = np.tan(np.radians(float(r['camera']['fovDeg'])) / 2); look = np.array(r['lookHeldOnM'], float)
        project = lambda p: (float(((p - cam) @ rt) / ((p - cam) @ f) / (t * Wp / Hp) + 1) / 2 * Wp, float(1 - ((p - cam) @ up) / ((p - cam) @ f) / t) / 2 * Hp)
        e = dict(still=pic, headSha256=r['head']['sha256'], tier=r['tier'], drawer=r['drawerAsked'], checkout=r['checkout']['commit'], face=(r.get('face') or {}).get('name'), lookJsonSha256=r.get('lookJsonSha256'),
                 numberHandedToSetCamera=r['camera']['fovDeg'], lookHeldOnM=r['lookHeldOnM'], eyeShapesThePageHadSet=r.get('eyeShapesThePageHadSetAtTheStill'), eyes={})
        for side in ('left', 'right'):
            ball = BALL[side]; nd = next(x for x in J['nodes'] if x.get('name') == ball); pr = J['meshes'][nd['mesh']]['primitives'][0]; assert 'rotation' not in nd and 'matrix' not in nd and 'scale' not in nd
            P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); rr = np.linalg.norm(P, axis=1); top = int(np.argmax(rr)); fw = P[top] / rr[top]; l0, d0 = left_down(fw)
            b = r['eyeballsInTheRoom'][ball]; M = np.array(b['world'], float).reshape(4, 4).T; Pm = np.array(b['hangsOnWorld'], float).reshape(4, 4).T; at = M[:3, 3]; sc = float(np.linalg.norm(M[:3, 0]))
            fr = unit(M[:3, :3] @ fw); to = unit(look - at); Rp = Pm[:3, :3] / np.linalg.norm(Pm[:3, :3], axis=0); fl, fd = left_down(Rp.T @ fr); tl, td = left_down(Rp.T @ to)
            depth = float((at - cam) @ f); pxPerM = Hp / 2 / t / depth; radius = float(np.median(rr)) * sc; x, y = project(at); tipx, tipy = project(at + fr * float(rr[top]) * sc); v = eyes[side]; c0, c1 = v['openingsColumns']
            mid = (v['discsColumns'][0] + v['discsColumns'][1]) / 2
            e['eyes'][side] = dict(ball=ball, onTheFile=dict(ballsMiddleInTheHeadsFrameMm=[round(q * 1000, 2) for q in nd.get('translation', [0, 0, 0])], forwardAtNoTurnToHisLeftDeg=round(l0, 2), forwardAtNoTurnDownDeg=round(d0, 2), ballsRadiusMm=round(float(np.median(rr)) * 1000, 2)),
                theLooks=dict(theTurnThePageHadSetDeg=r['ballsTurnAtTheStillDeg'][ball], lineToTheSeatToHisLeftOfTheHeadsForwardDeg=round(tl, 2), forwardToHisLeftOfTheHeadsForwardDeg=round(fl, 2),
                              angleOfTheForwardToTheLineToTheSeatDeg=round(float(np.degrees(np.arccos(np.clip(fr @ to, -1, 1)))), 2), forwardStandsToHisLeftOfTheLineDeg=round(fl - tl, 2), forwardStandsBelowTheLineDeg=round(fd - td, 2),
                              thatPartToHisLeftInPxAcrossTheBall=round(radius * pxPerM * float(np.sin(np.radians(fl - tl))), 2)),
                inThePicture=dict(v, ballsMiddlePx=[round(x, 1), round(y, 1)], ballsRadiusPx=round(radius * pxPerM, 1), bulgesTopPx=[round(tipx, 1), round(tipy, 1)], ballsMiddleAlongTheWidth=round((x - c0) / v['openingsWidthPx'], 3),
                                  discsMiddleLessBallsMiddlePx=round(mid - x, 1), bulgesTopLessBallsMiddlePx=round(tipx - x, 1), pxFromTheBallsMiddleToTheOpeningsRightEnd=round(c1 - x, 1), pxFromTheBallsMiddleToTheOpeningsLeftEnd=round(x - c0, 1)))
        doc['stills'][name] = e
    json.dump(doc, open(a.out, 'w'), indent=1)
    g = lambda v: 'opening %s disc %s white left %.3f right %.3f disc mid %.3f; right of the disc dark %d white %d px, left dark %d white %d' % (v['openingsColumns'], v['discsColumns'], v['whiteLeftOfTheDiscOverWidth'], v['whiteRightOfTheDiscOverWidth'], v['discsMiddleAlongTheWidth'], v['darkPxRightOfTheDiscsColumns'], v['whitePxRightOfTheDiscsColumns'], v['darkPxLeftOfTheDiscsColumns'], v['whitePxLeftOfTheDiscsColumns'])
    for s in ('left', 'right'): print('copy', s, g(doc['copyOfF3']['eyes'][s]))
    for n, e in doc['stills'].items():
        for s in ('left', 'right'):
            v = e['eyes'][s]; p = v['inThePicture']; k = v['theLooks']
            print(n, s, v['ball'], g(p), '| ball mid at', p['ballsMiddleAlongTheWidth'], 'px', p['ballsMiddlePx'], 'radius px', p['ballsRadiusPx'], 'disc mid less ball mid', p['discsMiddleLessBallsMiddlePx'], 'bulge top less ball mid', p['bulgesTopLessBallsMiddlePx'],
                  '| forward to the line', k['angleOfTheForwardToTheLineToTheSeatDeg'], 'deg, left', k['forwardStandsToHisLeftOfTheLineDeg'], '=', k['thatPartToHisLeftInPxAcrossTheBall'], 'px | file forward', v['onTheFile']['forwardAtNoTurnToHisLeftDeg'], v['onTheFile']['forwardAtNoTurnDownDeg'])
if __name__ == '__main__':
    main()
