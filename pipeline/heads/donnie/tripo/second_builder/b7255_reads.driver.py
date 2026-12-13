#!/usr/bin/env python3
"""B7255: the reads of item 277 in one run, by face_extents_px.tool.py and
deep_red_by_part.tool.py. The approved picture is read from a COPY under
deliver/ (ignored by git), never from references/approved.
Boxes were set by looking at a ruled cut of 4 times (said as such).
usage: b7255_reads.driver.py OUT.json
"""
import sys, json, subprocess, hashlib, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
TOOL = os.path.join(HERE, 'face_extents_px.tool.py'); PART = os.path.join(HERE, 'deep_red_by_part.tool.py')
F3 = '/home/user/workspace/VR-Poker/deliver/b7255/F3.copy.png'
REST = '/dev/shm/s1/b7255/still_at_rest.film.night.later.s3.t190.png'
SP = '/dev/shm/s1/b7203/stills_at_a_line.film.night.later.s3.E3.04.t71.png'
sha8 = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()[:8]
def t(p, kind, box, thr=0):
    return json.loads(subprocess.run([sys.executable, TOOL, p, kind, ','.join(str(v) for v in box), str(thr)], capture_output=True, text=True, check=True).stdout)
t0 = time.time()
R = {'what': 'B7255: Donnie at rest, the eye at the seat and turned to face him, beside the approved rest face; the deep red by part',
     'tools': {'face_extents_px.tool.py': sha8(TOOL), 'deep_red_by_part.tool.py': sha8(PART)},
     'approvedCopy': {'file': 'deliver/b7255/F3.copy.png', 'sha256_8': sha8(F3), 'restViewBox': [300, 0, 900, 760]},
     'still': {'file': REST, 'sha256_8': sha8(REST)}}
# the approved rest face's copy
pl, pr = t(F3, 'dark', [495, 545, 340, 385], 50), t(F3, 'dark', [650, 700, 340, 385], 50)
m = t(F3, 'dark', [590, 605, 440, 520], 90)
arow = (pl['middle'][1] + pr['middle'][1]) / 2
ag = t(F3, 'mean', [540, 660, 250, 290])['meanRGB'][1]
A = {'pupilsRow': round(arow, 1), 'moustacheUpperEdgeRow': m['boxAbout'][2], 'rowsPupilsToMoustache': round(m['boxAbout'][2] - arow, 1),
     'faceAtTheCheekRow': t(F3, 'skin', [360, 840, 400, 420])['medianRun'], 'irisDarkTall': (pl['tall'] + pr['tall']) / 2,
     'foreheadMeanG': ag, 'deepRedBoundG': round(0.6 * ag, 1),
     'deepRedPx': [t(F3, 'deep', [420, 560, 390, 500], round(0.6 * ag, 1))['count'], t(F3, 'deep', [640, 780, 390, 500], round(0.6 * ag, 1))['count']]}
R['approvedRest'] = A
# the still at rest (he is seen from his right side)
p = t(REST, 'dark', [950, 975, 505, 522], 50); m = t(REST, 'dark', [928, 938, 540, 580], 70)
g = t(REST, 'mean', [955, 1005, 475, 490])['meanRGB'][1]; b = round(0.6 * g, 1)
dr = t(REST, 'deep', [940, 1040, 520, 590], b); ln = t(REST, 'dark', [945, 995, 606, 630], 120)
S = {'nearPupil': p['middle'], 'irisDarkTall': p['tall'], 'irisDarkWide': p['wide'], 'moustacheUpperEdgeRow': m['boxAbout'][2],
     'rowsPupilToMoustache': round(m['boxAbout'][2] - p['middle'][1], 1),
     'faceAtTheCheekRow': t(REST, 'skin', [880, 1120, 535, 545])['medianRun'],
     'foreheadMeanG': g, 'deepRedBoundG': b, 'deepRed': {'box': [940, 1040, 520, 590], 'px': dr['count'], 'boxAbout': dr.get('boxAbout'), 'wide': dr.get('wide'), 'tall': dr.get('tall')},
     'lineUnderTheJaw': {'box': [945, 995, 606, 630], 'lumUnder': 120, 'px': ln['count'], 'wide': ln.get('wide'), 'meanThick': ln.get('meanInAColumnThatHasAny'), 'boxAbout': ln.get('boxAbout')}}
s = S['rowsPupilToMoustache'] / A['rowsPupilsToMoustache']; S['s'] = round(s, 3)
S['against'] = {'cheekRow': {'still': S['faceAtTheCheekRow']['long'], 'copyAtS': round(A['faceAtTheCheekRow']['long'] * s, 1), 'stillLessCopy': round(S['faceAtTheCheekRow']['long'] - A['faceAtTheCheekRow']['long'] * s, 1), 'note': 'he is seen from his side; the copy is a front view'},
                'deepRedPx': {'still': dr['count'], 'copyAtS': [round(v * s * s) for v in A['deepRedPx']]},
                'irisDarkTall': {'still': p['tall'], 'copyAtS': round(A['irisDarkTall'] * s, 1)}}
R['atRest_t190'] = S
# (2) the deep red of the spoken still by part
R['spoken_t71_deepRedByPart'] = json.loads(subprocess.run([sys.executable, PART, SP, '1745,1870,325,400', '86.9', '1800', '1858', '360,400', '/dev/shm/s1/b7255/deep_by_part.t71.x6.png'], capture_output=True, text=True, check=True).stdout)
R['seconds'] = round(time.time() - t0, 1)
json.dump(R, open(sys.argv[1], 'w'), indent=1)
print(json.dumps(R['approvedRest'])); print(json.dumps(R['atRest_t190'])); print(json.dumps(R['spoken_t71_deepRedByPart'])); print('seconds', R['seconds'])
