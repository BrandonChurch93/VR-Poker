"""Sal's reach on each road, for Brandon's choice (the lead, B108; the manager, Dec 2, 7:53 AM MT): the pile's far edge,
the pile's middle from above, the player's money and the ashtray, each on four roads, and one still of each road.

  python3 pipeline/blender/sal/reach_roads.py              the measure, the stills, and REACH.md's sections (d) to (g)
  python3 pipeline/blender/sal/reach_roads.py nostills     the measure and the text only
  python3 pipeline/blender/sal/reach_roads.py onlystills   the stills again from the last measure (only=07,08 draws just those)
  python3 pipeline/blender/sal/reach_roads.py onlytext     REACH.md's sections again from the last measure
Run it after reach_measure.py, which writes REACH.md's sections (a) to (c) and drops the rest.

It builds nothing for the game and moves no target. The poses live in copies of actions.json in out/work/sal_reach/.
A pose with a move of the hips is a picture only: actions.py stops if a performance holds one.

The roads:
  1 as built        hips on the chair, lean 22 (the largest lean of a pose), the rail holds his belly
  2 more lean       hips on the chair, the lean that brings the hands nearest (the rail still holds his belly)
  3 half rise       he stands at the table, both feet on the floor: the hips go up (at most his leg's length lets them),
                    forward or back, the pelvis tips, he leans
                    (his legs then stand where the seat stand-in is: it holds only with the chair pushed back)
  6 the same with the chair where it is: both feet on the floor in front of the seat
  4 kneels          the hips go higher than his legs reach the floor from, the knees on the seat's top
  5 up on his seat  both feet on the seat's top, crouched
A pose counts only when the checks pass on it: no layer point through, no layer gap under -0.001 m, no point of him
0.002 m or deeper in the table stand-in, no point of a hand or a lower sleeve 0.002 m or deeper in the trunk, no wrist
moved by the trunk rule; road 3: the feet on the floor; road 4: the knees on the seat's top.
What is measured: `short`, the distance by which a wrist stops before its place with the arm straight (the larger of
the two hands; the ashtray is the right hand's alone).
"""
import json, shutil, time, math, os, re, subprocess, sys

os.environ['TZ'] = 'America/Boise'      # times are Mountain Time
time.tzset()
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'out', 'work', 'sal_reach')
os.makedirs(OUT, exist_ok=True)
BL = os.path.join(ROOT, '.tools/blender/blender')
B = json.load(open(os.path.join(HERE, 'body.json')))
C = json.load(open(os.path.join(ROOT, 'config/showcase.json')))
SEAT = [0.02 - 0.22, 0.02 + 0.22]                    # the seat stand-in's front and back edge (build_body.py table_standin), his frame, y
MONEY = [-0.29, 0.335]                               # src/scenes/table/layout.ts PLACES money.You, room x and z (as reach_measure.py reads it)
PLACES = ['F', 'M', 'P', 'A']
NAMES = {'F': "the pile's far edge, both hands (the pot pulled in)", 'M': "over the pile's middle, both hands (E5.04, the cover)",
         'P': "the player's money, right hand (H2.02, H2.03)", 'A': 'the ashtray, right hand'}
T = {'F': [0.09, -0.1675, 0.04], 'M': [0.06, 0.0, 0.04]}
RIGHT = lambda off: {"hold": "@pot", "off": off, "dir": [0.25, -1, -0.15], "palm": [0.2, 0.1, -1], "elbow": [-1, 0, -0.2], "grip": "claw"}
ROADS = {1: 'as built: hips on the chair, lean 22', 2: 'more lean, hips on the chair (the rail holds his belly)',
         3: 'half rise: he stands at the table, both feet on the floor', 4: 'he kneels on his seat',
         5: 'he is up on his seat, both feet on its top, crouched',
         6: 'half rise with the chair where it is: both feet on the floor in front of the seat'}


def pose(t, lean, hips=(0, 0, 0)):
    if t in 'PA':
        # one hand. As the builds reach with one hand: twist 12 and the right shoulder forward (28 for the ashtray as
        # idle 2 has it, 32 for the money, the largest of any pose). With the hips on the chair the left hand keeps its
        # home; with the hips moved it is set on the felt before him.
        hold = {"hold": "@ashtray", "off": [0, 0, 0.04], "dir": [0.05, -1, -0.1], "palm": [0.4, 0, -0.9], "elbow": [-1, 0, -0.2], "grip": "pinch"} if t == 'A' \
            else {"hold": "@pot", "off": [MONEY[0], -MONEY[1], 0.04], "dir": [0.05, -1, -0.1], "palm": [0.2, 0.1, -1], "elbow": [-1, 0, -0.2], "grip": "claw"}
        out = {"base": "ash_reach", "lean": lean, "twist": 12, "fwd": [0, 28 if t == 'A' else 32], "hips": list(hips), "R": hold}
        if any(hips):
            out["L"] = {"hold": "@pot", "off": [0.25, 0.30, 0.04], "dir": [-0.25, -1, -0.15], "palm": [-0.2, 0.1, -1], "elbow": [1, 0, -0.2], "grip": "claw"}
        return out
    l = T[t]
    return {"base": "pot_reach", "lean": lean, "twist": 0, "hips": list(hips), "L": {"off": l}, "R": RIGHT([-l[0], l[1], l[2]])}


LINE = re.compile(r'POSE (\S+)\s+short L ([\d.]+) R ([\d.]+) moved L ([\d.]+) R ([\d.]+) \| layers (-?[\d.]+) through (\d+) \| table ([\d.]+) '
                  r'\| hand in trunk ([\d.]+), lower sleeve ([\d.]+), upper ([\d.]+) \| thigh ([\d.]+) '
                  r'\| legs (\S+), feet off floor ([\d.]+), knee off seat ([\d.]+), knee y (\S+) \| trunk over the table: points (\d+), lowest ([\d.]+)')


def run(tag, poses, extra=()):
    """poses: name -> pose. Runs the pose check of actions.py on a copy and returns name -> the numbers of its line."""
    A = json.load(open(os.path.join(HERE, 'actions.json')))
    A['poses'].update(poses)
    f = os.path.join(OUT, f'actions.{tag}.json')
    json.dump(A, open(f, 'w'))
    log = os.path.join(OUT, f'{tag}.log')
    if not ('fromlogs' in sys.argv and os.path.exists(log) and not extra):      # fromlogs: read the last run's lines again, no Blender
      subprocess.run([BL, '--background', '--factory-startup', '--python', os.path.join(HERE, 'build_body.py'), '--',
                    os.path.join(ROOT, 'config/showcase.json'), os.path.join(HERE, 'body.json'), os.path.join(OUT, tag), '--pose=seated', '--level=film',
                    '--export', f'--actions={f}', '--poses', '--only=zzzz', *extra], stdout=open(log, 'w'), stderr=subprocess.STDOUT, cwd=ROOT)
    rows = {}
    for l in open(log):
        m = LINE.match(l)
        if m and (m.group(1) in poses or m.group(1) == 'pot_reach'):
            g = m.groups()
            one = g[0][0] in 'PA'
            rows[g[0]] = {'short': float(g[2]) if one else max(float(g[1]), float(g[2])), 'moved': max(float(g[3]), float(g[4])),
                          'layers': float(g[5]), 'through': int(g[6]), 'table': float(g[7]), 'hand': float(g[8]), 'lower': float(g[9]), 'upper': float(g[10]),
                          'legs': g[12], 'feetOff': float(g[13]), 'kneeOff': float(g[14]), 'kneeY': None if g[15] == 'none' else float(g[15]),
                          'trunkOverTablePoints': int(g[16]), 'trunkLowestOverTopM': float(g[17])}
    return rows


def passes(r, road):
    ok = r['through'] == 0 and r['layers'] >= -0.001 and r['table'] < 0.002 and r['hand'] < 0.002 and r['lower'] < 0.002 and r['moved'] < 0.0005
    if road in (3, 6):
        ok = ok and r['legs'] == 'floor' and r['feetOff'] <= 0.004
    if road == 4:
        ok = ok and r['legs'] == 'kneel' and r['kneeOff'] <= 0.001 and SEAT[0] <= r['kneeY'] <= SEAT[1]
    if road == 5:
        ok = ok and r['legs'] == 'on-the-seat' and r['kneeOff'] <= 0.004 and SEAT[0] + 0.05 <= r['kneeY'] <= SEAT[1]
    return ok


def grid(road):
    """name -> (place, lean, hips) for a road."""
    g = {}
    leg = B['legs']['hipZ'] - (C['seat']['seatHeightM'] + B['hipAboveSeatM'])      # how far his hips can rise with the soles on the floor
    for t in PLACES:
        if road == 1:
            g[f'{t}1_l022'] = (t, 22, (0, 0, 0))
        elif road == 2:
            for lean in range(22, 77, 2):
                g[f'{t}2_l{lean:03d}'] = (t, lean, (0, 0, 0))
        else:
            us = {3: [round(leg * k, 4) for k in (0, 0.33, 0.67, 0.83, 1)], 4: [0.26, 0.29, 0.32], 5: [0.34, 0.38, 0.42, 0.46, 0.50]}
            us[6] = [round(leg * k, 4) for k in (0.33, 0.67, 1)]
            us = us[road]
            # road 6: the ankles stand 0.12 m in front of the hip joints (actions.py _legs), so from 0.15 m forward the shins are clear of the seat's front edge
            fs = {3: range(-24, -5, 3), 4: range(0, 13, 3), 5: range(0, 31, 6), 6: range(15, 31, 5)}[road]
            tips = {3: range(10, 46, 5), 4: range(15, 46, 5), 5: range(20, 61, 10), 6: range(-20, 41, 10)}[road]
            for iu, u in enumerate(us):
                for f in fs:
                    for tip in tips:
                        for lean in ((22, 37) if road < 5 else (22,) if road == 5 else (0, 22)):
                            if tip + lean <= 72:
                                g[f'{t}{road}_u{iu}_f{f + 50:02d}_t{tip:02d}_l{lean}'] = (t, lean, (f / 100, u, tip))
    return g


def best(rows, g, road, t):
    """The pose of this road that passes the checks and leaves the place least short; among equals the smallest move."""
    c = [(rows[n]['short'], g[n][2][1], abs(g[n][2][0]), g[n][2][2], g[n][1], n) for n in g if g[n][0] == t and n in rows and passes(rows[n], road)]
    if not c:
        return None
    n = min(c)[-1]
    return {'pose': n, 'place': t, 'lean': g[n][1], 'hips': list(g[n][2]), **rows[n]}


def measure():
    from concurrent.futures import ThreadPoolExecutor
    grids = {r: grid(r) for r in ROADS}
    with ThreadPoolExecutor(5) as ex:
        fut = {r: ex.submit(run, f'road{r}', {n: pose(*v) for n, v in grids[r].items()}) for r in (2, 3, 4, 5, 6)}
        rows = {1: run('road1', {n: pose(*v) for n, v in grids[1].items()})}
        for r, f in fut.items():
            rows[r] = f.result()
    res = {'tried': {r: len(grids[r]) for r in grids}, 'read': {r: len(rows[r]) for r in rows}, 'roads': {}, 'standIn': rows[1].get('pot_reach'),
           'passing': {r: {t: sum(1 for n in grids[r] if grids[r][n][0] == t and n in rows[r] and passes(rows[r][n], r)) for t in PLACES} for r in ROADS}}
    for r in ROADS:
        res['roads'][r] = {t: best(rows[r], grids[r], r, t) for t in PLACES}
    # every road: the least short with the checks NOT applied (what a pose would give if it were let through), with what it breaks
    res['unchecked'] = {}
    for r in ROADS:
        res['unchecked'][r] = {}
        for t in PLACES:
            c = [(rows[r][n]['short'], rows[r][n]['table'], n) for n in grids[r] if grids[r][n][0] == t and n in rows[r]
                 and (rows[r][n]['short'] > 0.0005 or passes(rows[r][n], r))]      # a reading of 0 that breaks the checks is the jump REACH.md (c) names: not counted
            if c:
                n = min(c)[-1]
                res['unchecked'][r][t] = {'pose': n, 'lean': grids[r][n][1], 'hips': list(grids[r][n][2]), **rows[r][n]}
    # road 6: the pose that is least deep in the table
    c = [(rows[6][n]['table'], n) for n in grids[6] if n in rows[6]]
    n = min(c)[-1]
    res['road6LeastInTable'] = {'pose': n, 'lean': grids[6][n][1], 'hips': list(grids[6][n][2]), **rows[6][n]}
    # the least rise of the hips at which no point of him is in the table while the trunk stands over it (any road with the hips moved)
    clear = [(grids[r][n][2][1], r, n) for r in (3, 4, 5) for n in grids[r] if n in rows[r] and passes(rows[r][n], r) and rows[r][n]['trunkOverTablePoints'] > 0
             and rows[r][n]['trunkLowestOverTopM'] > 0]
    res['roadsPoses'] = {str(r): {n: pose(*grids[r][n]) for t in PLACES for n in [(res['roads'][r][t] or {}).get('pose')] if n} for r in ROADS}
    json.dump(res, open(os.path.join(OUT, 'roads.json'), 'w'), indent=1)
    return res


ONLY = [a[5:].split(',') for a in sys.argv if a.startswith('only=')]
ONLY = ONLY[0] if ONLY else None      # only=07,08 draws just those stills again; the key is written for all


# SEEN by the builder in the stills of Dec 2, 2026, 8:26 to 8:29 AM MT (looked at 8:38 AM MT, each face cut out and enlarged).
# These are words about those pictures: look again and write them again when a pose changes.
SEEN = {'01': "SEEN of his face from the player's eye: all of it: both brows, both eyes, nose, mouth, cigar.",
        '02': "SEEN of his face from the player's eye: all of it: both brows, both eyes, nose, mouth, cigar.",
        '03': "SEEN of his face from the player's eye: the top of his head, both brows, the nose and the cigar; his eyes are dark slits under the brows (no white of an eye shows); of his mouth one line at a corner, the lips and chin not.",
        '04': "SEEN of his face from the player's eye: the same as reach-03: the top of his head, both brows, the nose and the cigar; his eyes are dark slits under the brows; of his mouth one line at a corner.",
        '05': "SEEN of his face from the player's eye: the top of his head (more of it than face), both brows, the nose and the cigar; his eyes are dark slits under the brows; of his mouth one line at a corner, the lips and chin not.",
        '06': "SEEN of his face from the player's eye: the same as reach-05: the top of his head, both brows, the nose and the cigar; his eyes are dark slits; of his mouth one line at a corner.",
        '07': "SEEN of his face from the player's eye: the top of his head, the line of his brows and the end of the cigar. No eye, no mouth, the nose only as a tip under the brows.",
        '08': "SEEN of his face from the player's eye: the top of his head, both brows, the nose and the cigar; his eyes are dark slits; of his mouth one line at a corner."}
HEAD_NOTE = ("In every pose here his head rides his chest and tips with his trunk: the body's file gives the neck and the head no key (the head's own moves are "
             "the head builder's). No pose with the head lifted toward the player was tried, so how much of his face a lifted head would show is UNKNOWN.")


def stills(res, draw=True):
    """One still of each chosen pose from room.v1's eye, 1568 wide, with neutral names; the key is written beside them."""
    shots = [('01', 'pot_reach', None, 1, "As built, the stand-in that plays today for the pot pulled in and for E5.04: both hands at the pile's NEAR edge")]
    for no, road, t, what in (('02', 1, 'P', "As built, farthest reach of the right hand toward the player's money (H2.02 has no performance in the file; nothing plays today)"),
                              ('03', 3, 'F', "Half rise, feet on the floor, toward the pile's far edge (the pot pulled in). His legs stand where the seat stand-in is: the pose holds only if his chair is pushed back"),
                              ('04', 3, 'M', "Half rise, feet on the floor, over the pile's middle (E5.04, the cover). His legs stand where the seat stand-in is: the pose holds only if his chair is pushed back"),
                              ('05', 4, 'F', "He kneels on his seat, toward the pile's far edge (the pot pulled in). His shins lie back past the seat's back edge"),
                              ('06', 4, 'M', "He kneels on his seat, over the pile's middle (E5.04, the cover). His shins lie back past the seat's back edge"),
                              ('07', 5, 'F', "He is up on his seat, both feet on the seat's top, crouched, hands on the pile's far edge (the pot pulled in)"),
                              ('08', 5, 'M', "He is up on his seat, both feet on the seat's top, crouched, hands over the pile's middle (E5.04, the cover)")):
        b = res['roads'][road][t]
        if b:
            shots.append((no, b['pose'], b, road, what))
    poses = {n: p for r in res['roadsPoses'].values() for n, p in r.items()}
    d = os.path.join(OUT, 'stills')
    os.makedirs(d, exist_ok=True)
    pot, ash = B['sources']['places']['pot'], B['sources']['places']['ashtray']
    marks = [['pile', 0.1675, pot[0], pot[1], [0.85, 0.7, 0.2]], ['far_L', 0.02, 0.09, pot[1] + 0.1675, [0.8, 0.1, 0.1]], ['far_R', 0.02, -0.09, pot[1] + 0.1675, [0.8, 0.1, 0.1]],
             ['ashtray', 0.055, ash[0], ash[1], [0.75, 0.75, 0.78]], ['money', 0.06, MONEY[0], MONEY[1], [0.2, 0.35, 0.8]]]
    json.dump({'width': 1568, 'side': True, 'marks': marks, 'shots': [[n, f'reach-{no}.png'] for no, n, _, _, _ in shots if not ONLY or no in ONLY]}, open(os.path.join(d, 'list.json'), 'w'))
    if draw:
        run('stills', poses, extra=('--stills', f'--reachStills={os.path.join(d, "list.json")}'))
    from PIL import Image, ImageDraw
    key = ['# Key to the reach stills', '',
           "Each still: from the player's eye in the view room.v1 (config seat.eyeHeightM, formats.seatFovDegrees, the tilt of room.v1), film level, the same light,",
           "1568 pixels wide. Plain preview colours, no look materials. On the table stand-in: the yellow disc is the pile's place (0.1675 m round the pot's middle), the two red",
           "dots are where his hands would go on the pile's far edge, the grey disc is the ashtray's place, the blue disc is the player's money's place.",
           'None of these poses is joined to the game. `reach-sides.jpg` is the same poses from his right side, for the legs and the chair.',
           HEAD_NOTE, '']
    for no, n, b, road, what in shots:
        f = os.path.join(d, f'reach-{no}.png')
        if os.path.exists(f):
            Image.open(f).convert('RGB').save(f.replace('.png', '.jpg'), quality=90)
        r = b or res['standIn']
        line = f"reach-{no}: {what}. "
        if b:
            line += f"Short {b['short']:.3f} m. Hips forward {b['hips'][0]:+.3f} m, up {b['hips'][1]:.3f} m, pelvis tipped {b['hips'][2]} degrees, lean {b['lean']}. "
        else:
            line += "Short of the near edge 0.000 m; of the far edge and of the middle see the table. Hips on the chair, lean 22. "
        if r:
            line += (f"Checks: points through {r['through']}, worst layer gap {r['layers']:.4f} m, deepest in the table {r['table']:.4f} m, hand in trunk {r['hand']:.4f} m, "
                     f"lower sleeve in trunk {r['lower']:.4f} m, upper sleeve deeper than at rest {r['upper']:.4f} m. "
                     + (f"Trunk over the table: {r['trunkOverTablePoints']} points, the lowest {r['trunkLowestOverTopM']:.3f} m over the rail's top."
                        if r['trunkOverTablePoints'] else 'No point of his trunk is over the table.'))
        key.append('- ' + line + ' ' + SEEN.get(no, ''))
    open(os.path.join(d, 'KEY.md'), 'w').write('\n'.join(key) + '\n')
    # the side views on one sheet, and copies of the JPEGs and the key beside REACH.md (the repo is read at a commit)
    w, h = 392, round(392 * 700 / 860)
    sides = [os.path.join(d, f'reach-{no}.side.png') for no, *_ in shots]
    if all(os.path.exists(f) for f in sides):
        sheet = Image.new('RGB', (w * 4, (h + 22) * ((len(sides) + 3) // 4)), (40, 40, 40))
        dr = ImageDraw.Draw(sheet)
        for i, f in enumerate(sides):
            x, y = (i % 4) * w, (i // 4) * (h + 22)
            sheet.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 22))
            dr.text((x + 6, y + 5), f'reach-{shots[i][0]}, from his right side', fill=(255, 255, 255))
        sheet.save(os.path.join(d, 'reach-sides.jpg'), quality=90)
        sheet.save(os.path.join(d, 'reach-sides.png'))
    pub = os.path.join(HERE, 'reach')
    os.makedirs(pub, exist_ok=True)
    for f in [f'reach-{no}.jpg' for no, *_ in shots] + ['reach-sides.jpg', 'KEY.md']:
        if os.path.exists(os.path.join(d, f)):
            shutil.copyfile(os.path.join(d, f), os.path.join(pub, f))
    return key


NAMES = {'F': "the pile's far edge, both hands (the pot pulled in)", 'M': "the pile's middle from above, both hands (E5.04, the cover)",
         'P': "the player's money, right hand (H2.02, H2.03)", 'A': "the ashtray, right hand"}
SHORT_ROAD = {1: 'As built', 2: 'More lean', 6: 'Half rise, chair in place', 3: 'Half rise, chair pushed back', 4: 'Kneels on his seat', 5: 'Up on his seat'}
ORDER = (1, 2, 6, 3, 4, 5)


def text(res, key=None):
    """REACH.md from '## (d)' on: the roads, the lines the manager's call M43 asks, the kit's two lines, the key of the stills."""
    R, U = res['roads'], res['unchecked']
    seat, sal = C['seat'], B['sources']['seatPlaceRoom']
    rail = seat['tableHeightM'] + B['sources']['railRiseM']
    hip_sit = seat['seatHeightM'] + B['hipAboveSeatM']
    edge_gap = (abs(sal[1]) - seat['tableDiameterM'] / 2) + SEAT[0]
    cell = lambda b: 'none passes' if b is None else f"{b['short']:.3f}"
    how = lambda b: 'no pose' if b is None else (f"lean {b['lean']}" + ('' if not any(b['hips']) else f", hips forward {b['hips'][0]:+.2f} m, up {b['hips'][1]:.3f} m, pelvis tipped {b['hips'][2]}"))
    w = ['## (d) Five roads, each place with its own hands (the manager\'s call M43)', '',
         f"MEASURED {time.strftime('%b %-d, %Y, %-I:%M %p MT', time.localtime(max(os.path.getmtime(os.path.join(OUT, f'road{r}.log')) for r in ROADS)))} with `reach_roads.py` on this build: {sum(res['tried'].values())} poses tried, {sum(res['read'].values()) - len(res['read'])} read back.",
         'The pile and the cover are two-hand acts and the number is the hand that is farther short. The money and the ashtray are one-hand acts (right hand, twist 12,',
         'right shoulder forward 32 for the money and 28 for the ashtray, as the builds reach with one hand). A pose counts only if it passes the checks every performance',
         'passes: points through 0, no layer gap under -0.001 m, nothing 0.002 m or deeper in the table stand-in, hand and lower sleeve under 0.002 m in the trunk,',
         'no wrist moved off its place. `short` is how far the hand stops from the place, in metres; 0.000 is a reach.', '',
         '| Place | ' + ' | '.join(SHORT_ROAD[r] for r in ORDER) + ' |', '| --- |' + ' --- |' * len(ORDER)]
    for t in PLACES:
        w.append(f"| {NAMES[t]} | " + ' | '.join(cell(R[r][t]) for r in ORDER) + ' |')
    w += ['', 'The pose behind each number (the hips\' move is from where he sits: forward is toward the table, up is off the chair):', '',
          '| Place | ' + ' | '.join(SHORT_ROAD[r] for r in ORDER) + ' |', '| --- |' + ' --- |' * len(ORDER)]
    for t in PLACES:
        w.append(f"| {NAMES[t]} | " + ' | '.join(how(R[r][t]) for r in ORDER) + ' |')
    w += ['', 'Does his trunk clear the rail? MEASURED for the same poses: the number of trunk points (jacket, waistcoat, shirt, tie, trousers) that stand over the table,',
          f'the height of the lowest of them over the rail\'s top ({rail:.3f} m), and the deepest point of all of him in the table stand-in.', '',
          '| Place | ' + ' | '.join(SHORT_ROAD[r] for r in ORDER) + ' |', '| --- |' + ' --- |' * len(ORDER)]
    for t in PLACES:
        w.append(f"| {NAMES[t]} | " + ' | '.join('no pose' if R[r][t] is None else
                 (f"{R[r][t]['trunkOverTablePoints']} points, lowest {R[r][t]['trunkLowestOverTopM']:.3f} m over, in the table {R[r][t]['table']:.4f} m" if R[r][t]['trunkOverTablePoints']
                  else f"none over the table, in the table {R[r][t]['table']:.4f} m") for r in ORDER) + ' |')
    # the lines M43 asks
    c = {}
    for l in open(os.path.join(HERE, 'REACH.md')):
        for k, name in (('F', "| the pile's far edge |"), ('M', "| the pile's middle, from above |")):
            if l.startswith(name):
                c[k] = [x.strip() for x in l.strip().strip('|').split('|')]
    w += ['', '## (e) What the roads say', '']
    if len(c) == 2:
        w.append(f"1. THE LEAN ROAD IS CLOSED for the two acts on the pile (MEASURED, table (c) above): with the rail holding his belly the far edge is least short {c['F'][1]} m at lean {c['F'][2]} "
                 f"and the middle {c['M'][1]} m at lean {c['M'][2]}; with the rail rule off, {c['F'][3]} m at lean {c['F'][4]} and {c['M'][3]} m at lean {c['M'][4]}, with {c['F'][5]} m of him in the table. "
                 f"Within the checks (table (d)) the lean stops at {R[2]['F']['lean']} (from lean 30 a layer gap goes under -0.001 m, from 32 layer points come through) and leaves {R[2]['F']['short']:.3f} m and {R[2]['M']['short']:.3f} m. No still of more lean is made.")
    b6 = res.get('road6LeastInTable')
    w.append(f"2. THE HALF RISE WITH BOTH FEET ON THE FLOOR. STATED from `body.json` and the config: standing, his hip joints are {B['legs']['hipZ']:.2f} m up, "
             f"{rail - B['legs']['hipZ']:.3f} m UNDER the rail's top; seated they are {hip_sit:.3f} m up, so with his soles on the floor his hips rise {B['legs']['hipZ'] - hip_sit:.3f} m at most. "
             f"The seat stand-in's front edge is {-SEAT[0]:.2f} m in front of his seat's place and the table's edge {abs(sal[1]) - seat['tableDiameterM'] / 2:.3f} m: {edge_gap:.3f} m between them on the plan. "
             + (f"MEASURED: with the chair where it is and his feet on the floor in front of it, {sum(res['passing'][6].values())} of {res['tried'][6]} poses pass; the one least deep in the table has {b6['table']:.3f} m of him in it "
                f"(hips forward {b6['hips'][0]:+.2f} m, up {b6['hips'][1]:.3f} m, pelvis tipped {b6['hips'][2]}, lean {b6['lean']}). " if b6 else '')
             + f"With the chair pushed back (his legs stand where the seat stand-in is now; a chair's place is not this folder's) the nearest pose is {R[3]['F']['short']:.3f} m short of the far edge and {R[3]['M']['short']:.3f} m short of the middle: "
             f"hips {abs(R[3]['F']['hips'][0]):.2f} m BACK and {R[3]['F']['hips'][1]:.3f} m up, pelvis tipped {R[3]['F']['hips'][2]} degrees; his trunk is over the table, the lowest point {R[3]['F']['trunkLowestOverTopM']:.3f} m over the rail's top, "
             f"{R[3]['F']['table']:.4f} m in the table. NO POSE WITH HIS FEET ON THE FLOOR REACHES either place. Stills 03 and 04 are that nearest pose.")
    w.append(f"3. OFF THE FLOOR. Kneeling on his seat (hips {R[4]['M']['hips'][1]:.2f} m up, forward {R[4]['M']['hips'][0]:+.2f} m, pelvis tipped {R[4]['M']['hips'][2]}): {R[4]['M']['short']:.3f} m short of the middle and {R[4]['F']['short']:.3f} m short of the far edge; "
             f"trunk over the table, lowest point {R[4]['F']['trunkLowestOverTopM']:.3f} m over the rail's top. His knees are {R[4]['F']['kneeY']:.3f} m behind his seat's place and his shins lie back past the seat's back edge "
             f"({SEAT[1]:.2f} m behind it): whether a chair's back leaves room is UNKNOWN (the seat is a box here). Stills 05 and 06. "
             f"Up on his seat with both feet on its top, crouched: he REACHES the far edge ({R[5]['F']['short']:.3f} m short; hips up {R[5]['F']['hips'][1]:.2f} m, forward {R[5]['F']['hips'][0]:+.2f} m, pelvis tipped {R[5]['F']['hips'][2]}) "
             f"and the middle ({R[5]['M']['short']:.3f} m short; hips up {R[5]['M']['hips'][1]:.2f} m, pelvis tipped {R[5]['M']['hips'][2]}); trunk over the table, lowest point {R[5]['F']['trunkLowestOverTopM']:.3f} m and "
             f"{R[5]['M']['trunkLowestOverTopM']:.3f} m over the rail's top. That is a climb onto the chair, not a half rise. Stills 07 and 08.")
    mon = [R[r]['P']['short'] for r in ORDER if R[r]['P']]
    w.append(f"4. THE PLAYER'S MONEY STAYS OUT OF REACH from his side of the table on every road (MEASURED, one hand): {R[1]['P']['short']:.3f} m short as built, {R[2]['P']['short']:.3f} m with the lean where it is least within the checks "
             f"(lean {R[2]['P']['lean']}; with the layer checks not applied the least is {U[2]['P']['short']:.3f} m at lean {U[2]['P']['lean']}, with {U[2]['P']['through']} layer points through), {R[3]['P']['short']:.3f} m in the half rise with the chair pushed back, {R[4]['P']['short']:.3f} m kneeling, "
             f"{R[5]['P']['short']:.3f} m up on his seat. The least is {min(mon):.3f} m. No still of a rise is made for it. "
             f"(Table (b) above and the hand-over have 0.546 m as built: that is BOTH hands sent to the money, no twist, both shoulders forward 32, the hand that is farther short. "
             f"{R[1]['P']['short']:.3f} m here is the right hand alone, twist 12, right shoulder forward 32, as a one-hand act is made.)")
    w.append(f"5. THE ASHTRAY, one hand: {R[1]['A']['short']:.3f} m short as built, {R[2]['A']['short']:.3f} m with the lean (lean {R[2]['A']['lean']}; with the layer checks not applied the least is {U[2]['A']['short']:.3f} m at lean {U[2]['A']['lean']}, with {U[2]['A']['through']} layer points through), "
             f"{R[3]['A']['short']:.3f} m in the half rise with the chair pushed back, {R[4]['A']['short']:.3f} m kneeling, {R[5]['A']['short']:.3f} m up on his seat. "
             "(The hand-over's 0.348 m is the plan distance of the hold point in the pose `ash_reach` as idle 2 plays it; the number here is the check's `short` with the hand sent to the ashtray itself.)")
    # rough: Vince and Donnie
    import math
    money = MONEY
    d = lambda at: math.hypot(money[0] - at[0], money[1] - at[1])
    seats = {'Sal': (0.0, sal[1]), 'Vince': (-0.859, 0.0), 'Donnie': (0.857, 0.0)}
    arm = d(seats['Sal']) - R[1]['P']['short']
    rel = seat['heightsRelativeToVince']
    w.append(f"6. ROUGH, not built, not measured on a body: could Vince or Donnie, seated, reach the player's money? Sal's right hand as built gets {arm:.2f} m from his seat's place on the plan "
             f"({d(seats['Sal']):.3f} m to the money less {R[1]['P']['short']:.3f} m short). The money is {d(seats['Vince']):.3f} m from Vince's seat's place and {d(seats['Donnie']):.3f} m from Donnie's "
             f"(`src/scenes/table/layout.ts` SEATS and PLACES). With Sal's arm as the yardstick Vince reaches it with {arm - d(seats['Vince']):.2f} m to spare and Donnie is {d(seats['Donnie']) - arm:.2f} m short; "
             f"with the arm made longer by each man's height over Sal's ({rel['Vince'] / rel['Sal']:.2f} and {rel['Donnie'] / rel['Sal']:.2f}), Vince has {arm * rel['Vince'] / rel['Sal'] - d(seats['Vince']):.2f} m to spare "
             f"and Donnie is {d(seats['Donnie']) - arm * rel['Donnie'] / rel['Sal']:.2f} m short. So, roughly: Vince yes, Donnie no. Their bodies are not built; this is a yardstick, not a measure.")
    w += ['', '## (f) The kit\'s two lines that bear on the choice, word for word', '',
          '- `kit/02-SUBJECT.md`, line 25: "The men keep their seats: Sal opposite the player, Vince on the player\'s left, Donnie on the player\'s right."',
          '- `kit/02-SUBJECT.md`, Sal\'s row: "He deals, takes and pays out the pot, sells from under the table"', '',
          'Nothing here is joined to the game. Until Brandon\'s word the stand-ins play (B108): `pull-in-the-pot` with his hands at the pile\'s near edge; E5.04, H2.02 and H2.03 are named stand-ins.',
          '`actions.py` stops the build if a performance holds a pose with a move of the hips.']
    if key:
        w += ['', '## (g) The stills (copies in `pipeline/blender/sal/reach/`)', ''] + key[2:]
    f = os.path.join(HERE, 'REACH.md')
    old = open(f).read().split('\n## (d)')[0].rstrip('\n')
    open(f, 'w').write(old + '\n\n' + '\n'.join(w) + '\n')
    return w


if __name__ == '__main__':
    again = 'onlystills' in sys.argv or 'onlytext' in sys.argv
    res = measure() if not again else json.load(open(os.path.join(OUT, 'roads.json')))
    if again:
        for k in ('roads', 'unchecked', 'passing', 'tried', 'read'):
            res[k] = {int(a): v for a, v in res[k].items()}
    for r in ROADS:
        for t in PLACES:
            b = res['roads'][r][t]
            print(r, t, None if b is None else (b['pose'], b['short'], 'lean', b['lean'], 'hips', b['hips'], 'table', b['table'], 'upper', b['upper'], b['legs'], 'over', b['trunkOverTablePoints'], b['trunkLowestOverTopM']))
    print('passing', res.get('passing'))
    key = None
    if 'nostills' not in sys.argv:
        key = stills(res, draw='onlytext' not in sys.argv)
    print('\n'.join(text(res, key)))
