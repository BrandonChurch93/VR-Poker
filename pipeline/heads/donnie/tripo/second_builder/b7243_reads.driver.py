#!/usr/bin/env python3
"""B7243: the reads of item 275, by face_extents_px.tool.py, in one run.
Boxes were set by looking at ruled cuts at 2 and 4 times (said as such).
usage: b7243_reads.driver.py OUT.json   (prints a short table)
"""
import sys, json, subprocess, math, hashlib, os
HERE = os.path.dirname(os.path.abspath(__file__))
TOOL = os.path.join(HERE, 'face_extents_px.tool.py')
F3 = '/home/user/workspace/VR-Poker/references/approved/VR Poker - R4 F3 - 2400x1792.png'
SP = '/dev/shm/s1/b7203/stills_at_a_line.film.night.later.s3.E3.04.t%d.png'
RE = '/dev/shm/s1/b7243/reaimed.spoken.t%d.png'
LA = '/tmp/b7171/stills_one_tier.film.s2.t21659.standing.png'

def t(p, kind, box, thr=0):
    o = subprocess.run([sys.executable, TOOL, p, kind, ','.join(str(v) for v in box), str(thr)],
                       capture_output=True, text=True, check=True).stdout
    return json.loads(o)

def face(p, pl, pr, must, mthr, cheekrow, mbox, fore, cl, cr, seam=None):
    a, b = t(p, 'dark', pl, 50), t(p, 'dark', pr, 50) if pr else None
    r = {'pupilLeftInThePicture': a['middle'], 'irisDarkTall': a['tall'], 'irisDarkWide': a['wide']}
    row = a['middle'][1]
    if b:
        r['pupilRightInThePicture'] = b['middle']
        r['pupilToPupil'] = round(math.dist(a['middle'], b['middle']), 1)
        row = (a['middle'][1] + b['middle'][1]) / 2
        r['irisDarkTall'] = round((a['tall'] + b['tall']) / 2, 1); r['irisDarkWide'] = round((a['wide'] + b['wide']) / 2, 1)
    m = t(p, 'dark', must, mthr)
    r['pupilsRow'] = round(row, 1); r['moustacheUpperEdgeUnderTheNoseRow'] = m['boxAbout'][2]
    r['rowsPupilsToMoustache'] = round(m['boxAbout'][2] - row, 1)
    if cheekrow: r['faceAtTheCheekRow'] = t(p, 'skin', cheekrow)['medianRun']
    if mbox:
        w = t(p, 'dark', mbox, mthr); r['moustacheWide'] = w['wide']; r['moustacheMeanThick'] = w['meanInAColumnThatHasAny']
    g = t(p, 'mean', fore)['meanRGB'][1]; bound = round(0.6 * g, 1)
    r['foreheadMeanG'] = g; r['deepRedBoundG'] = bound
    r['deepRedPx'] = [t(p, 'deep', c, bound)['count'] if c else None for c in (cl, cr)]
    r['deepRedBoxes'] = [cl, cr]
    if seam:
        s = t(p, 'dark', seam, 120)
        r['lineUnderTheJaw'] = {'box': seam, 'lumUnder': 120, 'px': s['count'], 'wide': s['wide'], 'meanThick': s['meanInAColumnThatHasAny'], 'boxAbout': s['boxAbout']}
    return r

R = {'what': 'B7243: Donnie at the seat beside his approved face; reads by sums',
     'tool': {'file': 'face_extents_px.tool.py', 'sha256_8': hashlib.sha256(open(TOOL, 'rb').read()).hexdigest()[:8]},
     'approved': {'file': 'references/approved/VR Poker - R4 F3 - 2400x1792.png',
                  'sha256_8': hashlib.sha256(open(F3, 'rb').read()).hexdigest()[:8],
                  'viewBoxes': {'rest': [300, 0, 900, 760], 'laugh': [1500, 0, 2100, 760]}}}
R['approvedRest'] = face(F3, [495, 545, 340, 385], [650, 700, 340, 385], [590, 605, 440, 520], 90, [360, 840, 400, 420],
                         [480, 720, 455, 545], [540, 660, 250, 290], [420, 560, 390, 500], [640, 780, 390, 500])
R['approvedLaugh'] = face(F3, [1697, 1747, 335, 378], [1850, 1900, 335, 378], [1790, 1805, 440, 520], 90, None,
                          None, [1740, 1860, 250, 290], [1620, 1760, 390, 500], [1840, 1980, 390, 500])
for k in (71, 100):
    R['spokenDrawn_t%d' % k] = face(SP % k, [1640, 1690, 300, 335], [1760, 1810, 295, 330], [1708, 1718, 350, 400], 70,
                                    [1540, 1919, 326, 336], [1620, 1800, 360, 410], [1690, 1750, 235, 265],
                                    [1590, 1700, 325, 400], [1745, 1870, 325, 400], [1640, 1716, 458, 488])
    R['spokenTurnedToFaceHim_t%d' % k] = face(RE % k, [278, 302, 298, 316], [336, 362, 304, 322], [312, 318, 335, 370], 70,
                                              [220, 420, 322, 332], [260, 360, 340, 375], [305, 330, 270, 285],
                                              [245, 300, 315, 360], [335, 385, 315, 360])
R['laughDrawn_t21659'] = face(LA, [1670, 1705, 308, 332], None, [1630, 1640, 355, 400], 70, None, None,
                              [1720, 1775, 218, 248], [1640, 1820, 300, 380], None, [1645, 1720, 462, 492])

def dep(still, ap, keys):
    s = still['rowsPupilsToMoustache'] / ap['rowsPupilsToMoustache']; d = {'s': round(s, 3)}
    for k in keys:
        a = still[k]['long'] if isinstance(still[k], dict) else still[k]
        b = ap[k]['long'] if isinstance(ap[k], dict) else ap[k]
        d[k] = {'still': a, 'approvedAtS': round(b * s, 1), 'stillLessApproved': round(a - b * s, 1)}
    d['deepRedPx'] = {'still': still['deepRedPx'], 'approvedAtS': [None if v is None else round(v * s * s) for v in ap['deepRedPx']]}
    return d
K = ['pupilToPupil', 'faceAtTheCheekRow', 'moustacheWide', 'moustacheMeanThick', 'irisDarkTall', 'irisDarkWide']
R['departures'] = {}
for k in (71, 100):
    R['departures']['spokenDrawn_t%d_vs_rest' % k] = dep(R['spokenDrawn_t%d' % k], R['approvedRest'], K)
    R['departures']['spokenTurned_t%d_vs_rest' % k] = dep(R['spokenTurnedToFaceHim_t%d' % k], R['approvedRest'], K)
R['departures']['laughDrawn_t21659_vs_laugh'] = dep(R['laughDrawn_t21659'], R['approvedLaugh'], ['irisDarkTall'])
json.dump(R, open(sys.argv[1], 'w'), indent=1)
for n, d in R['departures'].items():
    print(n, 's', d['s'])
    for k, v in d.items():
        if k != 's': print('   ', k, v)
for n in ('spokenDrawn_t71', 'spokenDrawn_t100', 'laughDrawn_t21659'):
    print(n, 'line under the jaw', R[n]['lineUnderTheJaw'])
