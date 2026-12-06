"""Writes pipeline/blender/sal/RESULTS.md from the records of the last build, so every number in it was MEASURED.

  python3 pipeline/blender/sal/results.py out/work/sal

Reads (never writes): the records in out/work/sal, config/showcase.json, parts/PARTS.json, the head's two files.
"""
import hashlib
import json
import os
import struct
import subprocess
import sys

OUT = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
C = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))
B = json.load(open(os.path.join(HERE, 'body.json')))
A = json.load(open(os.path.join(HERE, 'actions.json')))


def rec(tag):
    p = os.path.join(OUT, f'record.{tag}.json')
    return json.load(open(p)) if os.path.exists(p) else None


def glb(path):
    if not os.path.exists(path):
        return None
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    g = json.loads(b[20:20 + n])
    tris = sum(g['accessors'][p['indices']]['count'] // 3 for m in g['meshes'] for p in m['primitives'])
    return {'bytes': len(b), 'meshes': len(g['meshes']), 'draws': sum(len(m['primitives']) for m in g['meshes']), 'triangles': tris,
            'images': len(g.get('images', [])), 'animations': len(g.get('animations', [])), 'sha': hashlib.sha256(b).hexdigest()[:16]}


now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], env={**os.environ, 'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip()
F, R, ST = rec('seated.film'), rec('seated.rough'), rec('standing.film')
L = []
w = L.append
w("# Sal's body: what was measured")
w('')
w(f'Written by `results.py` from the records of the last build, {now}. Labels: MEASURED (the build ran it and read the')
w('number), STATED (a file or a person says so), UNKNOWN. Nothing here says a body or a pose is good or finished:')
w('the sheets go to fresh reviewers.')
w('')
w('## 1. The body')
w('')
w('| Level | Points | Triangles | Meshes | Material slots | Bones | File bytes | Animations in the file |')
w('| --- | --- | --- | --- | --- | --- | --- | --- |')
for name, r in (('film', F), ('rough', R)):
    if r:
        g = glb(os.path.join(ROOT, r['export']['file'])) if r.get('export') else None
        t = r['totals']
        w(f"| {name} | {t['points']} | {t['triangles']} | {t['meshes']} | {t['materialSlots']} | {r['bones']['count']} | {g['bytes'] if g else 'not exported'} | {g['animations'] if g else ''} |")
w('')
w('All MEASURED. The two levels come from one recipe: `density` in `body.json` (film 1.0, rough 0.5).')
w('')
if F:
    w('| Mesh | Slot | Points (film) | Triangles (film) |')
    w('| --- | --- | --- | --- |')
    for k, p in F['parts'].items():
        w(f"| `{k}` | `{p['slot']}` | {p['points']} | {p['triangles']} |")
    w('')
w('## 2. Sizes, in metres')
w('')
share = C['seat']['heightsRelativeToVince']['Sal']
w('| What | Number | Label and source |')
w('| --- | --- | --- |')
if ST:
    z = ST['sizes']
    w(f"| Standing height | {z['headTopZ']} | MEASURED on the build. Asked: config `seat.heightsRelativeToVince.Sal` {share} x {C['seat'].get('vinceStandingM', B['sources']['vinceStandingM'])} (config `seat.vinceStandingM`) = {round(share * 1.8, 3)} |")
    w(f"| Eyes, standing | {z['eyeZ']} | MEASURED |")
    w(f"| Across the jacket's sleeves | {z['acrossShouldersM']} | MEASURED |")
    w(f"| Across the hands, arms hanging | {z['acrossHandsM']} | MEASURED |")
    w(f"| Trunk depth, standing | {z['trunkDepthM']} | MEASURED |")
    w(f"| Hand, wrist to the tip of the middle finger | {z['handLengthM (wrist to the tip of the middle finger)']} | MEASURED |")
if F:
    z = F['sizes']
    w(f"| Eyes, seated | {z['eyeZ']} | MEASURED, with `hipAboveSeatM` {B['hipAboveSeatM']} (this file's own number; see section 4) |")
    w(f"| Top of head, seated | {z['headTopZ']} | MEASURED |")
    w(f"| Lowest point, seated (soles) | {z['bodyLowestZ']} | MEASURED: his soles hang this far above the floor on a seat {C['seat'].get('seatHeightM', B['sources']['seatHeightM'])} high (config `seat.seatHeightM`) |")
    w(f"| Collar over the head's neck cut | {round(F['collar']['coversHeadCutByM'], 4)} | MEASURED on the head's file at build time |")
w('')
w('## 3. The outline against P1')
w('')
op = os.path.join(OUT, 'outline.json')
if os.path.exists(op):
    o = json.load(open(op))
    w('`outline.py`: the width of the silhouette as a share of the height at each twentieth of the height, on a copy of P1')
    w('and on the standing stills. All MEASURED. Twentieths 1 to 4 are the head (the head builder\'s).')
    w('')
    w('```')
    for v in ('front', 'side'):
        w(f"{v:5} P1    " + ' '.join(f'{x:.2f}' for x in o['P1.' + v]))
        w(f"{v:5} build " + ' '.join(f'{x:.2f}' for x in o['built.' + v]))
        g = o['gap.' + v]
        w(f"      body's largest gap {g['bodyLargest']:+.3f} of the height at twentieth {g['bodyAtTwentieth']}; mean {g['bodyMeanAbs']:.3f}")
    for e in ('back', 'front'):
        w(f"side, {e} edge from the skull's upright line, P1    " + ' '.join(f'{x:+.2f}' for x in o['P1.side.' + e]))
        w(f"side, {e} edge from the skull's upright line, build " + ' '.join(f'{x:+.2f}' for x in o['built.side.' + e]))
        g = o['gap.side.' + e]
        w(f"      twentieths 5 to 14: largest gap {g['largest']:+.3f} at twentieth {g['atTwentieth']}; mean {g['meanAbs5to14']:.3f}")
    w('```')
    w('')
    w("The upright line is through the middle of the skull's top twentieth; it stands in for the ear's line.")
    w("The side gap at twentieth 19 is P1's shoe and its shadow on the floor. The roundness of the back in the light is")
    w('not in this measure: UNKNOWN by number.')
w('')
sp = os.path.join(OUT, 'shares.json')
if os.path.exists(sp):
    sh = json.load(open(sp))
    w("### 3b. His proportions as shares, like for like (shares.py): the copy of P1's front figure against the standing front still")
    w('')
    w('Nothing of Sal is scaled to V1 (the ruling B79); his proportions are held against P1, his own sheet. The rules that')
    w('read both pictures are at the top of `shares.py`. The neck row is the narrowest row between 0.10 and 0.30 of the height;')
    w("the head's width is the widest row above it (mended Dec 2, 7:38 AM MT: the first rule read P1's collar line as the head's")
    w("width; found by the head's builder; the ruling B104: the head stays built to F1 and nothing is widened to meet P1).")
    w('')
    w('| Share | P1 | Build | Build minus P1 | Label |')
    w('| --- | --- | --- | --- | --- |')
    for k, g in sh['gaps (built minus P1)'].items():
        w(f"| {k} | {sh['P1'][k]:.4f} | {sh['built'][k]:.4f} | {g:+.4f} | MEASURED{': MORE THAN 0.05 OFF' if abs(g) > 0.05 else ''} |")
    w('')
    w("Which part sets the shares that are more than 0.05 off: every one of them has the head's width or the head's height in")
    w("it, and the head's size is the head builder's (`sal.json`, built to F1): nothing in `body.json` is changed for them. The")
    w("shares that are the body's alone, shoulder width and hand over the standing height, are within 0.05. `shoulderUnderNeck`")
    w("tells that on the build the neck shows under the head, where on P1 the shoulders start at once: the collar and the")
    w("shoulders' slope are `body.json` `collar` and `trunk.profile` (rows 1.13 and up); NOT MENDED here, and the head's height")
    w('is in that number too.')
    w('')
w('## 4. The seated eyes in the view room.v1')
w('')
ep = os.path.join(OUT, 'eyes_v1.json')
if os.path.exists(ep):
    e = json.load(open(ep))
    v = e['V1 (read off the copy)']
    w('Shares of the frame\'s height from the top. Camera: from config `seat.eyeHeightM` over `layout.ts` `SEATS.You.at`,')
    w(f"straight ahead, {abs(e['camera']['pitchDeg'])} degrees down (`fit.ts` `FITTED.V1.pitch`), upright angle config `formats.seatFovDegrees`.")
    w('')
    w('| | Top of head | Eye line | Chin | Seated eyes (m) | Label |')
    w('| --- | --- | --- | --- | --- | --- |')
    for k, r in e['rows'].items():
        w(f"| {k} | {r['top']:.3f} | {r['eyes']:.3f} | {r['chin']:.3f} | {r['eyeZ']} | MEASURED (worked out with the camera; the top checked on the render) |")
    w(f"| the copy of V1 | {v['top']:.3f} | {v['eyes']:.3f} | {v['chin']:.3f} | | READ by eye off a grid of fiftieths, about 0.005 either way |")
    w('')
    w(f"V1's head is {e['V1 head, top to chin']:.3f} of the frame from top to chin; the build's is {list(e['rows'].values())[0]['head, top to chin']:.3f}. The head's size is the head builder's and the")
    w(f"distance is the table's. `body.json` holds `hipAboveSeatM` {B['hipAboveSeatM']} (the lead's ruling B72; STATED). Nothing is scaled; see section 4b.")
fp = os.path.join(OUT, 'frame_v1.json')
if os.path.exists(fp):
    fv = json.load(open(fp))
    w('')
    w('### 4b. How big he and the table stand in V1 and in the build (frame_v1.py)')
    w('')
    w("Asked by the lead to tell apart: the whole man small in the frame, only his head, or the camera (then the table is")
    w("off too). Nothing is scaled. A width is a share of the frame's width, a height or a row a share of its height.")
    w("V1 is READ by eye off a grid of hundredths over a copy, about 0.005 either way. The build is at `hipAboveSeatM` " + str(fv['hipAboveSeatM']) + '.')
    w('')
    w('| | What | V1 (READ) | Build | V1 over build | How the build\'s number was got |')
    w('| --- | --- | --- | --- | --- | --- |')
    for x in fv['rows']:
        ratio = x['V1 over build'] if x['V1 over build'] is not None else (f"row: V1 lower by {x['V1 minus build']}" if x.get('V1 minus build') is not None else 'none')
        note = f" ({x['note']})" if x.get('note') else ''
        w(f"| {x['key']} | {x['what']}{note} | {x['V1']} | {x['build'] if x['build'] is not None else 'not measured'} | {ratio} | {x['how']} |")
    w('')
    rr = {x['key']: x['V1 over build'] for x in fv['rows']}
    man = [rr[k] for k in ('a', 'b', 'c') if rr.get(k)]
    glass = [rr[k] for k in ('f_h', 'f_w') if rr.get(k)]
    w('What the table says, as numbers only: every thing that is in both stands larger in V1 than in the build, the table')
    w(f"included. The man by {min(man)} to {max(man)}, the table by {rr['d_wide']} or more, his glass by {min(glass)} to {max(glass)}, a card by {rr['e_card']}.")
    w('The hand row is not like for like (see its notes).')
w('')
w('## 5. The actions')
w('')
if F and F.get('actions'):
    a = F['actions']
    f = a['inTheFile']
    w(f"MEASURED on the exported film file, read back: {f['animations']} animations, {f['samplers']} samplers, {f['samplersNotStep']} not STEP,")
    w(f"{f['keysOffTheStepGrid']} keys off the grid of 1/{a['stepHz (config clock.puppetStepHz)']} s (config `clock.puppetStepHz`), {f['channelsOnNeckOrHead']} channels on `neck` or `head`,")
    w(f"longest {f['longestSeconds']} s, {f['keysWritten']} keys. Keys are written only where a pose changes.")
    w('')
    w('| Performance | What he does | Steps | Seconds | Layer gap (m) | Through: points, deepest (m) | In the table stand-in: points, deepest (m) | Reach short (m) | Wrist moved off its asked place by the trunk rule (m) | Hand in the trunk: points, deepest (m) | Lower sleeve or cuff in the trunk: points, deepest (m) | Upper sleeve deeper in the trunk than at rest: points, deepest (m) | A hand over his chin\'s line before his face, from the player\'s eye: left m, steps; right m, steps |')
    w('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for p in a['performances']:
        it, ip = p.get('inTrunkM', {}), p.get('inTrunkPoints', {})
        hf, hs = p.get('handBeforeFaceM', {}), p.get('handBeforeFaceSteps', {})
        face = '; '.join(f"{hf.get(k, 0):.4f}, {len(hs.get(k, []))}" for k in ('L', 'R'))
        arms = ' | '.join(f"{ip.get(c, 0)}, {it.get(c, 0):.4f}" for c in ('hand', 'lowerSleeve', 'upperSleeve'))
        w(f"| `{p['name']}` | {p['what']} | {p['steps']} | {p['seconds']} | {p['layersWorstM']:.4f} | {p.get('throughPoints', 0)}, {p.get('throughWorstM', 0):.4f} | {p['tablePointsIn']}, {p['tableWorstM']:.4f} | {p['reachShortM']:.4f} | {p.get('wristMovedByTrunkRuleM', 0):.4f} | {arms} | {face} |")
    w('')
    ps = a['performances']
    w(f"Counts, MEASURED, of {len(ps)} performances: {sum(1 for p in ps if p['layersWorstM'] < -0.001 or p.get('throughPoints', 0))} with a layer fault; "
      f"{sum(1 for p in ps if p['tableWorstM'] >= 0.002)} with a point 0.002 m or deeper in the table stand-in; "
      f"{sum(1 for p in ps if p['reachShortM'] > 0)} with a reach that stops short; "
      f"{sum(1 for p in ps if p.get('wristMovedByTrunkRuleM', 0) > 0)} where the rule that keeps the sleeves out of the trunk moved a wrist off the place the pose asks (most {max(p.get('wristMovedByTrunkRuleM', 0) for p in ps):.4f} m); "
      f"{sum(1 for p in ps if p.get('inTrunkPoints', {}).get('hand', 0))} with a hand point deeper than 0.002 m in the trunk; "
      f"{sum(1 for p in ps if p.get('inTrunkPoints', {}).get('lowerSleeve', 0))} with a lower-sleeve point deeper than 0.002 m in the trunk; "
      f"{sum(1 for p in ps if p.get('inThighPoints', {}).get('hand', 0) or p.get('inThighPoints', {}).get('lowerSleeve', 0))} with a hand or sleeve point in a thigh.")
    w('')
    fc = [p for p in ps if any(p.get('handBeforeFaceSteps', {}).get(k) for k in ('L', 'R'))]
    w("The last column, MEASURED: from the player's eye (room.v1), the points of a hand that stand before his face: within the")
    w("head's half width of his middle line, higher than his chin's line by more than 0.002 m and under the line of the top of")
    w("his head (a hand held over his head is not before his face). The number is how far over the chin's line the highest such")
    w("point stands, and for how many steps. The chin, the top and the width are read on the head's file at build time.")
    w("The line of the top of his head stays in the measure (the lead, B143, Dec 2, 2026, 9:24 AM MT): a hand over his hair is not")
    w("before his face. The count by the measure's first form, without that line, is not printed here: it needs a change of the")
    w("measure and a build, more than ten minutes (NOT DONE).")
    w(f"{len(fc)} of {len(ps)} performances have such a step" + (': ' + ', '.join(f"`{p['name']}`" for p in fc) + '.' if fc else '.'))
    w('')
    hh = [p for p in ps if any(p.get('handInHeadPoints', {}).values())]
    if ps and 'handInHeadPoints' in ps[0]:
        w("### A hand inside his head, in depth (the hand-over's step 5, built Dec 2, 2026)")
        w('')
        w("MEASURED at every step: each point of the clay hands and the ring against the mesh `head` of the head's file (a point is")
        w("inside when a line from it crosses the skin an odd number of times; two of three lines decide; the depth is its distance")
        w("to the nearest skin). The head stands as the chest carries it, looking straight ahead: where he looks is aimed live by the")
        w("game and is not in this measure. The cigar and the eyeballs are not in it. This count is not part of the Counts line above.")
        tried = a.get('handInHeadTried', {})
        w(f"The measure tried on two points whose answer is known: {json.dumps(tried)}.")
        w(f"{len(hh)} of {len(ps)} performances have a step with a hand point deeper than 0.002 m inside his head" + ('.' if not hh else ':'))
        if hh:
            w('')
            w('| Performance | Left hand: deepest (m), most points at one step, steps | Right hand: deepest (m), most points at one step, steps | Of steps |')
            w('| --- | --- | --- | --- |')
            for p in hh:
                cell = lambda k: f"{p['handInHeadM'][k]:.4f}, {p['handInHeadPoints'][k]}, {len(p['handInHeadSteps'][k])}"
                w(f"| `{p['name']}` | {cell('L')} | {cell('R')} | {p['steps']} |")
        w('')
    if ps and 'touch' in ps[0]:
        w("### One part in another, in depth (the lead's rulings of Dec 2, 2026, 11:00 and 11:12 AM MT)")
        w('')
        w("MEASURED at every step of every performance: the points of one hand in the other hand; the points of the shirt (its")
        w("collar), the tie, the waistcoat and the jacket in the mesh `head` of the head's file; the points of the trunk's cloth")
        w("(pocket square, lapels, jacket, waistcoat, tie, shirt) in a hand; the stand-in cards of his left hand in the trunk and")
        w("across the cloth. A point is inside as in the measure above; the depth is its distance to the nearest face. Crossing")
        w("faces are pairs of faces of the two parts that cut each other, counted also where no point is inside. The limit the lead")
        w("set is 0.002 m of depth. This count is not part of the Counts line above.")
        w(f"The measure tried on cases whose answer is known (the build stops if one fails): {json.dumps(a.get('touchTried', {}))}.")
        keys = {}
        for p in ps:
            for k, t in p['touch'].items():
                r = keys.setdefault(k, [0.0, 0, 0, 0, ''])
                if t[0] > r[0]:
                    r[0], r[4] = t[0], p['name']
                r[1], r[2], r[3] = max(r[1], t[1]), max(r[2], t[2]), r[3] + int(t[0] > 0.002)
        w('')
        w('| What in what | Deepest (m) | Most points deeper than 0.002 m at one step | Most crossing face pairs at one step | Performances over 0.002 m | Deepest in |')
        w('| --- | --- | --- | --- | --- | --- |')
        for k, r in sorted(keys.items(), key=lambda kv: -kv[1][0]):
            w(f"| {k} | {r[0]:.4f} | {r[1]} | {r[2]} | {r[3]} of {len(ps)} | {('`' + r[4] + '`') if r[4] else ''} |")
        if not keys:
            w('| nothing in anything | 0 | 0 | 0 | 0 | |')
        w('')
        w("The wrist (no number is ruled; the lead, 11:12 AM MT): the record keeps for every performance `wristBendDeg` (the most the")
        w("hand bends off the forearm's line) and `forearmTurnDeg` (the least and the most turn of the hand round that line, from the build pose).")
        wb = max(ps, key=lambda p: max(p['wristBendDeg'].values()))
        wt = max(ps, key=lambda p: max(abs(x) for sd in 'LR' for x in p['forearmTurnDeg'][sd]))
        w(f"MEASURED: the largest bend is {max(wb['wristBendDeg'].values()):.1f} degrees (`{wb['name']}`), the largest turn "
          f"{max(abs(x) for sd in 'LR' for x in wt['forearmTurnDeg'][sd]):.1f} degrees (`{wt['name']}`).")
        w('')
    w("### A hand before his face: the rows' own words (the lead, B134, Dec 2, 2026, 9:01 AM MT)")
    w('')
    w("The ruling: a row whose own words ask a hand or a thing at his face keeps it; where the words do not ask it, the hand")
    w("passes outside the head's half width or under the chin's line, same step count, every other check kept. The words below")
    w("are read from `script/lines.json` by this script, word for word. Before: MEASURED Dec 2, 9:04 AM MT, the pushed commit")
    w("3348f73's `actions.json` run through this same measure. After: this build.")
    w('')
    w('| Row | Its own words | Do the words ask a hand at his face | Before: left m, steps; right m, steps | Now | What was done |')
    w('| --- | --- | --- | --- | --- | --- |')
    LN = {r['id']: r for r in json.load(open(os.path.join(ROOT, 'script', 'lines.json')))}
    def words(i):
        r = LN[i]
        return f"when \"{r['when']}\"; text \"{r['text']}\"; act \"{r['detail']}\"; how \"{r['how']}\"; to \"{r['to']}\""
    def nowf(name):
        p = [q for q in ps if q['name'] == name][0]
        return '; '.join(f"{p['handBeforeFaceM'][k]:.4f}, {len(p['handBeforeFaceSteps'][k])}" for k in ('L', 'R')) + f" (of {p['steps']} steps)"
    idle_what = "`what` in actions.json; the row in parts/PARTS.json says \"Sal: idle at the table\"; kit/14-FACES.md: \"each man's idle business (Sal with his cigar and ashtray\" and \"puffs are a face and chest action\""
    B134 = [
        ('sal.action.idle-at-the-table.1', "\"idle: a puff on the cigar\" (" + idle_what + ")", 'No', '0.0000, 0; 0.2044, 26 (of 44)', 'the chest and shoulders rise and fall, both hands at home; same 44 steps'),
        ('sal.action.idle-at-the-table.2', "\"idle: takes the cigar out, leans across, taps the ash twice towards the ashtray, puts it back\" (" + idle_what + ")", 'Yes: "takes the cigar out", "puts it back"', '0.0000, 0; 0.2044, 16 (of 68)', 'kept until Dec 2, 2026, 1:07 PM MT; then, at the reviewers\' finding A6, the right hand takes the cigar from under it, palm up, at the corner of his mouth, and comes away to his right (71 steps)'),
        ('sal.act.G5.04.1', words('G5.04'), 'Yes: "wiping his eyes"', '0.0000, 0; 0.2612, 17 (of 30)', 'kept as it was'),
        ('sal.act.G5.07.1', words('G5.07'), 'No: "the side of his head"', '0.0000, 0; 0.2603, 12 (of 26)', 'the hand goes up round the outside (pose act_head_side_out) and stands 0.03 m farther out; same 26 steps; the trunk rule moves no wrist now (was 0.0662 m)'),
        ('sal.act.G5.13.1', words('G5.13'), 'No: "up to it" is the hair on the top of his head', '0.2608, 3; 0.2608, 3 (of 32)', 'the hands go up and come down round the outside (pose act_hands_out); same 32 steps; the trunk rule moves no wrist now (was 0.0191 m)'),
        ('sal.act.H1.15.1', words('H1.15'), 'No: "it" is the hair (when and text)', '0.2554, 12; 0.2554, 12 (of 31)', 'both hands go up round the outside and stand at the two sides of the top of his head (pose act_shield_hair), not before his mouth; same 31 steps'),
        ('sal.act.G3.04.1', words('G3.04'), 'No', '0.0000, 0; 0.1553, 4 (of 27)', 'the catch is made in front of his chest, under the chin\'s line; same 27 steps'),
        ('sal.act.C6.20.1', words('C6.20'), 'No', '0.0000, 0; 0.1822, 13 (of 57)', 'job 1, 8:43 AM MT: the left hand lifts and turns the glass, the right stays on the table; same 57 steps'),
        ('sal.act.E8.06.1', words('E8.06'), 'No', '0.0000, 0; 0.2016, 18 (of 32)', 'job 1, 8:43 AM MT: the chest and shoulders rise and fall, both hands at home; same 32 steps'),
    ]
    for name, wd, asks, before, done in B134:
        w(f"| `{name}` | {wd} | {asks} | {before} | {nowf(name)} | {done} |")
    w('')
    w("Kept by the ruling's part (a), their numbers in the column above: the three sips (the glass at his mouth is the act; changed Dec 2, 2026, 1:07 PM MT, see the table of the face's share below) and the")
    w("card rows whose finger tips stand 0.013 to 0.044 m over the chin's line (look-at-his-cards 1 and 3, ask-for-cards 1,")
    w("show-his-cards 1, swap-cards 1, A9.13). The frames of job 1 before and after are in `job1/sal-job1-before-after.jpg`.")
    w('')
    built = {}
    for p in a['performances']:
        built[p['id']] = built.get(p['id'], 0) + 1
    rows = [r for r in json.load(open(os.path.join(ROOT, 'parts', 'PARTS.json')))['rows']
            if r['unit'] == 'sal' and r['id'].split('.')[1] in ('action', 'act', 'answer')]
    need = C['acting']['actionVariantsMin']
    w('### The full list (every Sal row of `parts/PARTS.json` that asks his body to do something)')
    w('')
    w(f"`parts/PARTS.json` was read, not written; every row there is still `stand-in` (the built files are not committed")
    w(f"before the Look lock). Asked: at least {need} performances (config `acting.actionVariantsMin`) for the rows that say so.")
    w('')
    w('| Id | What | Performances built | State here |')
    w('| --- | --- | --- | --- |')
    nb = n_stand = 0
    STAND_INS = ('sal.act.E5.04', 'sal.act.H2.02', 'sal.act.H2.03', 'sal.answer.temper.sal.3')      # the lead, B108: his reach
    # a hold (the lead, B143): a performance whose every beat holds the home pose; counted and named apart
    HOLDS = {q['id'] for q in A['performances'] if all(b[0] == 'home' and b[1] == 0 for b in q['beats'])}
    LNS = {r['id']: r for r in json.load(open(os.path.join(ROOT, 'script', 'lines.json')))}
    cnt = {}
    for r in rows:
        n = built.get(r['id'], 0)
        asks = need if 'at least' in r['what'] else 1
        state = 'BUILT' if n >= asks else (f'PART BUILT: {n} of {asks}' if n else 'NOT BUILT')
        kind = 'answers' if r['id'].startswith('sal.answer.') else 'actions and acts'
        c = cnt.setdefault(kind, {'rows': 0, 'move': 0, 'hold': 0, 'standIn': 0, 'not': 0})
        c['rows'] += 1
        if r['id'] in STAND_INS:
            state = 'STAND-IN, not the performance of the act' if n else 'NOT BUILT'
            n_stand += 1 if n else 0
            c['standIn' if n else 'not'] += 1
        elif n >= asks and r['id'] in HOLDS:
            ln = LNS.get(r['id'].split('.', 2)[2])
            wd = (f"when \"{ln['when']}\"; text \"{ln['text']}\"; act \"{ln['detail']}\"; how \"{ln['how']}\"" if ln
                  else [q['what'] for q in A['performances'] if q['id'] == r['id']][0])
            state = f"HOLD: he holds the home pose and nothing moves. The row's words: {wd}"
            c['hold'] += 1
        elif n >= asks:
            c['move'] += 1
        else:
            c['not'] += 1
        nb += n >= asks and r['id'] not in STAND_INS
        w(f"| `{r['id']}` | {r['what']} | {n} | {state} |")
    w('')
    w(f"Count, MEASURED: {nb} of {len(rows)} rows built with the performances they ask; {len(rows) - nb} not, of which {n_stand} {'is' if n_stand == 1 else 'are'} built as a stand-in.")
    w("A hold at home counts as built and is counted and named apart (the lead, B143, Dec 2, 2026, 9:24 AM MT):")
    for kind, c in cnt.items():
        w(f"- {kind}, {c['rows']} rows: {c['move'] + c['hold']} built: {c['move']} with a move, {c['hold']} hold{'' if c['hold'] == 1 else 's'}; {c['standIn']} stand-in{'' if c['standIn'] == 1 else 's'}; {c['not']} not built.")
    w("What a hold is in the file: `HANDOVER.md`, section 5.")
    w('')
    w("THE 33 ANSWERS WERE MADE IN ONE PASS (Dec 2, 2026, 9:21 AM MT) AND NO REVIEWER HAS SEEN THEM. The lead, 9:27 AM MT: they")
    w("stay in. Before them the count was 54 of 90 (51 with a move, 3 holds), with 3 stand-ins and 33 not built.")
    w("- 10 take the move of their line's act: lighter.flame (C9.03), darts.hit (G3.04), camera.shot (G3.14), clippers.sides")
    w("  (G5.07), tonic.grow (G5.13), hands.fist (H1.04), hands.drink (H1.10, a hold), hands.hair (H1.15), grab.cigar (H1.16),")
    w("  temper.sal.3 (H2.02, a stand-in).")
    w("- 16 share four moves: the flinch back (ball.hit, quarters.hit, hands.peanut, hands.cards, hands.throw); the duck")
    w("  (ball.head, clippers.bald, clippers.newhair, tonic.nothing, hands.head); the larger flinch (hairspray.fire,")
    w("  firecrackers.single, extinguisher.blast); the flinch to one side (hairspray.spray, clippers.skin, hands.slap).")
    w("- 7 have beats of their own: hands.pat, hands.cash, hands.cutter, grab.glass, grab.cards, grab.money, temper.sal.2. Of")
    w("  these, hands.cutter and grab.cards hold the pose of grab.cigar (`lean_back`) for other lengths, and hands.pat and")
    w("  temper.sal.2 hold one pose (`toward_player`) for other lengths. So the poses that differ are fewer than the beats.")
    w("CHANGED Dec 2, 2026, 1:07 PM MT, at the findings of four reviewers (the three lines above say how the answers were")
    w("first made): hands.fist (with act H1.04, one move) has a pose of its own, `ans_fist_dodge`; hands.head ends 9 degrees")
    w("to the side; hands.cash reaches for the money and draws it in (three poses of its own); temper.sal.2 has its own two")
    w("poses, a raised finger and a finger pointed down; hairspray.fire and extinguisher.blast are held 14 steps and come back in 7.")
    ans = [q for q in A['performances'] if q['id'].startswith('sal.answer.')]
    w(f"MEASURED on `actions.json`: {len(ans)} answers, {len({json.dumps(q['beats']) for q in ans})} different lists of beats among them.")
    w('')
    for n in A['notBuilt']:
        w(f"- `{n['id']}`: {n['why']}")
    w('')
    w('### His hands at the pile (the lead, B108)')
    w('')
    w("When Sal wins, `sal.action.pull-in-the-pot` plays, with his hands at the pile's near edge (0.1675 m from the pot's")
    w("middle, on his side). The record gives the step at which the hands meet the edge (`handsMeetThePile`); from there the")
    w("pile's own move is the engine's. The same for `sal.action.push-the-pot` and for the stand-in of `sal.act.E5.04`.")
    w('')
    w('| Animation in the file | Step | Seconds | Nodes | Pose |')
    w('| --- | --- | --- | --- | --- |')
    for p in a['performances']:
        for c in p.get('handsMeetThePile', []):
            w(f"| `{p['name']}` | {c['step']} | {c['seconds']} | {', '.join('`' + x + '`' for x in c['nodes'])} | `{c['pose']}` |")
    w('')
    w('### The cigar in his hand (the key `cigar` of a performance)')
    w('')
    w("A performance in which his right hand takes the cigar from his mouth has the key `cigar`. `actions.py` writes it from")
    w("the beats: the held poses whose right hand holds at `@cigar`. `close`: the fingers close on the cigar; it is the SECOND")
    w("step of that held pose, so his trunk and head stand still from the step before (the scene's owner, Dec 2, 2026). `away`: the first")
    w("step the hand is away with it. `back`: the hand is back at the mouth (the second step of that pose). `leaves`: the hand leaves again, the cigar stays.")
    w("Between `close` and `back` the browser hangs the cigar on `node`. No other performance has the key.")
    w('')
    w('| Animation in the file | Node | close (step, seconds, pose) | away | back | leaves |')
    w('| --- | --- | --- | --- | --- | --- |')
    for p in a['performances']:
        c = p.get('cigar')
        if c:
            w(f"| `{p['name']}` | `{c['node']}` | " + ' | '.join(f"{c[k]['step']}, {c[k]['seconds']}, `{c[k]['pose']}`" for k in ('close', 'away', 'back', 'leaves')) + ' |')
    w('')
    w("### A hand before his face: the share of its box, and how far over the line of his mouth")
    w('')
    w("MEASURED at every step, from the player's eye (the reviewers' A1 and A6, Dec 2, 2026). `handCoversFaceShare`: the share of the")
    w("face's box (the head's width by chin to top) that lies inside the outline round ALL the hand's points, so it is the most it")
    w("can be. `handOverMouthLineM`: how far the hand's highest point before his face stands over the line of his mouth (the middle")
    w("of the cigar); his cheeks and eyes are over that line. Both are also given at the first step of each held pose")
    w("(`handCoversFaceAtHeld`, `handOverMouthLineAtHeld`). The rows where a hand covers more than 0.02 of the box, the most first:")
    w('')
    w('| Animation in the file | Share: left, right | Over the mouth line, m: left, right | Share at each held pose: left; right |')
    w('| --- | --- | --- | --- |')
    for p in sorted(a['performances'], key=lambda q: -max(q.get('handCoversFaceShare', {'L': 0}).values())):
        sh = p.get('handCoversFaceShare')
        if sh and max(sh.values()) > 0.02:
            om, hh = p['handOverMouthLineM'], p['handCoversFaceAtHeld']
            w(f"| `{p['name']}` | {sh['L']}, {sh['R']} | {om['L']}, {om['R']} | {hh['L']}; {hh['R']} |")
    w('')
    w('### Which asked action a performance shows (the key `shows`)')
    w('')
    w("Every performance has the key `shows`: the words of the game's own lists (`src/scenes/sal/character.ts`, `business`; and the puppet's actions \"ante\" and \"match the keys\", asked at `ante_paid` and `keys_matched`) that it")
    w("shows, or `[]`. The scene picks by the word, never by a number. The rows that show one:")
    w('')
    w('| Animation in the file | shows | Steps | Seconds | moveSha |')
    w('| --- | --- | --- | --- | --- |')
    for p in a['performances']:
        if p.get('shows'):
            w(f"| `{p['name']}` | {', '.join(p['shows'])} | {p['steps']} | {p['seconds']} | `{p['moveSha']}` |")
    w(f"MEASURED: {sum(1 for p in a['performances'] if p.get('shows'))} of {len(a['performances'])} rows show an asked action; the others have `[]`.")
    w('')
    w('### SEEN on the action sheets, with the frames (no judgement)')
    w('')
    w("- Seen on the sheets of the second builder (8:09 AM MT): in `sal.act.C6.20.1` and `sal.act.E8.06.1` the right hand stood")
    w("  before his mouth, his nose and the lower half of his glasses. Both rows are mended and measured now (the table above).")
    w("- `sal.action.idle-at-the-table.2`, `sal.act.G5.04.1` and the three sips: a hand stands before his face for the steps the")
    w("  table above gives; kept, because the rows' own words ask it (B134).")
    w("- `sal.act.G5.07.1`, step 7 (`act_head_side`), sheet 8: the hand stands beside and over the side of his head, with a gap")
    w("  between hand and head on the picture. `sal.act.G5.13.1` and `sal.act.H1.15.1`, step 10: both hands stand over the top of")
    w("  his head, palms in.")
    w("- `sal.act.H2.02.1` and `sal.act.H2.03.1` (stand-ins), step 5 (`fine_reach`): his right hand flat on the felt on his own")
    w("  side, short of the player's money.")
    w("- `sal.act.E5.04.1`, step 5 (`pot_reach`): both hands at the pile's near edge, not over the pile.")
    w('')
    w('### The cards that leave his hand (Decision B97)')
    w('')
    w('The deal stands as built: a card leaves his right hand over his own side of the felt and the game moves it to the')
    w("seat. For the scene to start the card's way there, the record of the build (`record.seated.film.json`, key")
    w('`actions.performances[].cardLeaves`) gives for each card the step on the grid at which the hand reaches the pose')
    w("that lets it go, and the node it leaves from. No place is written: the place is the node's, at that step.")
    w("A step is 4 ticks of the engine's 60 a second. Cards count from 0 in the order dealt. Seats carry the engine's names.")
    w('')
    w('| Animation in the file | Seats dealt | Card | Step | Seconds | Node | To | Pose |')
    w('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for p in a['performances']:
        for c in p.get('cardLeaves', []):
            w(f"| `{p['name']}` | {p['dealsToSeats']} | {c['card']} | {c['step']} | {c['seconds']} | `{c['node']}` | {c['to']} | `{c['pose']}` |")
    w('')
    w('MEASURED from the beats of `actions.json` at build time. A man who is out gets no card: the list is then shorter and')
    w("the performance still plays his card's beat; cutting that beat is not built (STATED).")
    w('')
    rd = [p for p in a['performances'] if p.get('round')]
    if rd:
        w("### The deal's round (the lead, B112 and B133, Dec 2, 2026, 8:57 and 9:01 AM MT)")
        w('')
        w("A full deal is five rounds of one card to each man. Each `sal.action.deal` performance in the file is one round of four")
        w("cards with its way in and its way out. For the game to play the round five times and the ways once, the record carries,")
        w("beside `cardLeaves` (whose shape is not changed), the key `round`. The steps `firstStep` to `endStep` less one are the")
        w("round; the pose at `endStep` is the pose at `firstStep` (the build stops if it is not), so the round can be played again")
        w("from `firstStep`. No performance in the file loops by itself: the looping is the game's to do, and it is not built here.")
        w('')
        w('| Animation in the file | Whole length: steps, seconds | Round: first step, end step, steps, seconds | Five rounds with the ways in and out once: steps, seconds |')
        w('| --- | --- | --- | --- |')
        for p in rd:
            r = p['round']
            five = p['steps'] + 4 * r['steps']
            w(f"| `{p['name']}` | {p['steps']}, {p['steps'] / 15:.4g} | {r['firstStep']}, {r['endStep']}, {r['steps']}, {r['seconds']} | {five}, {five / 15:.4g} |")
        w('')
        w('MEASURED from the beats at build time. The three `sal.action.deal-the-draw` performances have their `cardLeaves` rows and no')
        w('`round`: a draw is dealt once.')
        w('')
    w("### The pot and the dealt card: the engine's owner's answer")
    w('')
    w('From `/root/engine_owner_three`, Dec 2, 2026, 7:30 AM MT, read by it in the code on `agent/core`, so STATED here:')
    w('')
    w('- The pot: room x 0, z 0, on the felt (felt top y 0.74). The pale disc under it has radius 0.125 m; the ring of the line 0.16 m.')
    w('- A banded stack is 0.134 by 0.006 by 0.063 m; a roll is 0.054 m across and 0.066 m high.')
    w('- The pot is a loose heap. Smallest (one stack): farthest corner 0.0740 m from the middle. After the four antes: 0.1052 m.')
    w('  Largest: no corner farther than 0.1675 m from the middle. Its height in a real hand: UNKNOWN.')
    w("- Money of the player's that lies past the line becomes the pot's where it lies, so a pot thing can lie anywhere inside radius 0.16 m.")
    w("- A dealt card's way today starts at the deck's place on the felt (room x -0.027, z -0.367), not at his hand: card n starts")
    w("  10 ticks after card n - 1, from the tick of the game's event `deal_done`. Draw cards: card n starts (n + 2) * 6 ticks after it is asked.")
    w('- No code reads a list of leaving steps today. The card starting at the node of his hand is a change in the folder of the table,')
    w("  which is the engine's owner's (the lead's ruling B100).")
    w('')
    w('What is built to it, MEASURED: in the three performances of `sal.action.push-the-pot` the hands stand 0.1675 m from the')
    w("pot's middle, on the side away from the man the pot goes to. To the player both hands press from 0.1675 m to 0.16 m")
    w('(0.0075 m of way; at 0.15 m they are 0.006 m short). To a side man one hand stands at the point of that edge 50 degrees')
    w('round towards Sal (at 30 degrees it is 0.031 m short, straight to the side 0.114 m short) and sweeps 0.088 m across.')
    w("The three limits of these reaches are this folder's own numbers, not the kit's or the config's (STATED: no key for a")
    w("lean, a twist of the trunk or a shoulder's reach was found in `config/showcase.json` or `kit/`; `faces.live.shoulderMaxDegrees`")
    w("20 is the face player's turn of the shoulders to a look, another thing): lean 22 degrees is the most at which no point")
    w("lies 0.002 m in the table stand-in under the rail rule (MEASURED when it was set, commit 4672fbb); twist 12 and shoulder")
    w('forward 32 degrees are the largest numbers used in a pose, with no check that limits them.')
    w("How far short he is of the pile's far edge, of its middle from above and of the player's money, and what a move of the")
    w('hips or more lean would give: `REACH.md`, written by `reach_measure.py` (the lead, B108). No target is moved.')
    w('When Sal himself wins, hands beyond the pile: NOT BUILT. One hand, lean 22, twist 12, shoulder forward 32 degrees: 0.112 m')
    w("short at the pile's side, 0.225 m short half way round, 0.281 m short straight beyond. Both hands: 0.157, 0.238 and 0.282 m.")
    w('The pot does not move for his reach; the lead rules.')
    w('')
    w("### What the faces' owner asked of the body (src/faces/CONTRACT.md on `agent/faces`, section 10, request 10)")
    w('')
    nd = a['inTheFile'].get('nodes', {})
    hm = nd.get('sal_head_mount', {})
    ck = [v for k, v in a.items() if k.startswith('cigarAtTheHoldNode')]
    w('| Asked | What the file gives | Label |')
    w('| --- | --- | --- |')
    at = [v for k, v in hm.items() if k.startswith('at ')]
    off = [v for k, v in hm.items() if k.startswith('axesOff')]
    hsc = [v for k, v in hm.items() if k.startswith('scale')]
    w(f"| (a) `sal_head_mount` under the bone `head`, at the head file's origin, with the head file's axes | under `{hm.get('under')}`, at {at[0] if at else '?'} in the file at rest; its axes differ from the file's (+x his left, +y up, +z the way he faces) by at most {off[0] if off else '?'}; ITS SCALE in the file is {hsc[0] if hsc else '?'} (`body.json` `headMount.scale`, the lead's B258: the head hangs under it at scale 1 and is drawn that much larger; the head's files keep their bytes). The body is built round the head file's origin: the head's top, cut and collar are measured from it | MEASURED |")
    for sd in ('sal_hold_L', 'sal_hold_R'):
        h = nd.get(sd, {})
        at = [v for k, v in h.items() if k.startswith('at ')]
        w(f"| (b) `{sd}` under the hand | under `{h.get('under')}`, at {at[0] if at else '?'} at rest | MEASURED |")
    hp = A['rules']['holdPointM']
    if ck:
        c = ck[0]
        w(f"| (b) which point of a held thing sits at the hold node | the middle of the grip: {hp[0]} m from the wrist along the fingers, {hp[1]} m off the palm (`actions.json` `rules.holdPointM`). For the cigar, at the frame the fingers close (pose `puff_reach`), the node stands {c['holdFromMouthEndM']} m from its mouth end and {c['holdFromCigarMiddleM']} m from its middle; both places are read from the head file at build time ({c['from']}). So the cigar must keep its place and turn when the hand takes it (the contract's first way); with `atTheHold` its mouth end would jump {c['holdFromMouthEndM']} m | MEASURED |")
    w(f"| (c) the action writes `neck` and `head` every drawn frame | it cannot: the file has {a['inTheFile']['channelsOnNeckOrHead']} channels on `neck` or `head` (kit/14-FACES.md section 9 and the lead's word of 7:28); `applyBody` keeps the pose it is given | MEASURED |")
w('')
w('## 6. The checks of kit/14-FACES.md, section 9, that are about the body')
w('')
if F and F.get('actions'):
    a = F['actions']
    lay = [v for k, v in a.items() if k.startswith('layers (')][0]
    thr = [v for k, v in a.items() if k.startswith('through (')][0]
    tab = [v for k, v in a.items() if k.startswith('table (')][0]
    watched = a['layerPointsWatched']
    w('| Check | Number | Label |')
    w('| --- | --- | --- |')
    few = a['frequentActionsWithTooFew']
    w(f"| Every action of `acting.frequentActions` has at least `acting.actionVariantsMin` performances | {len(C['acting']['frequentActions']) - len(few)} of {len(C['acting']['frequentActions'])} | MEASURED |")
    w(f"| Every action of section 4 exists for Sal | see the full list above: not all | MEASURED: DOES NOT PASS |")
    w('| No hand passes through what it holds | | UNKNOWN: the held things are the table\'s and are not in this file; the hold nodes are |')
    w(f"| Bodies step at `clock.puppetStepHz` | {a['inTheFile']['samplersNotStep']} samplers not STEP, {a['inTheFile']['keysOffTheStepGrid']} keys off the grid | MEASURED |")
    w(f"| Where he looks is not baked in | {a['inTheFile']['channelsOnNeckOrHead']} channels on `neck` or `head` | MEASURED |")
    w('| The same input gives the same file | see the two hashes below | MEASURED |')
    w('')
    w('### No clothing through the body, over every step of every action (job 2)')
    w('')
    bad = sum(1 for k in lay if lay[k][0] < -0.001 or lay[k][1]) + sum(1 for k in thr if thr[k][1])
    w('Two measures, both MEASURED on the film level. ' + ('Every pair reads 0 points through and no gap under -0.001 m in every step of every performance built.' if not bad else 'Not every pair is zero, so this check DOES NOT PASS yet.'))
    w('')
    w('Measure 1, the layer gap: at rest, each point of an inner layer is paired with the point of the outer layer straight')
    w('out over it (within 3 cm, the outermost face). In every pose the gap of the pair is read; negative means the inner')
    w('point has passed the outer one.')
    w('')
    w('Measure 2, through: in every pose, a watched inner point counts when no face of the outer layer lies over it any more')
    w('(5 cm) and a face of the outer layer lies behind it (3 cm).')
    w('')
    w('| Pair | Points watched | Measure 1: worst gap (m), most points past 1 mm, where | Measure 2: deepest (m), most points, where, the point at rest |')
    w('| --- | --- | --- | --- |')
    for k in lay:
        t = thr.get(k, [0, 0, '', None])
        w(f"| {k} | {watched.get(k)} | {lay[k][0]:.4f}, {lay[k][1]}, {lay[k][2] or 'none'} | {t[0]:.4f}, {t[1]}, {t[2] or 'none'}, {t[3] or ''} |")
    w('')
    w('What these two measures do not see: a finger against a finger; the head and the neck against a hand.')
    w('There is no clay under the clothes (only the hands, the wrists and the neck are clay), so a body cannot show')
    w("through the trunk's cloth. The waistcoat and the shirt front are cut away round the sleeve's set-in top")
    w('(`trunk.bones.armholeClearM`), and the wrist bends past the cuff (`arm.wristBendFromToM`): both mends are in `body.json`.')
    w('')
    w('### A hand or a sleeve inside the trunk or a thigh (a third measure, added Dec 2)')
    w('')
    ait = [v for k, v in a.items() if k.startswith('armsInTrunk (')]
    if ait:
        ait = ait[0]
        rest = a[[k for k in a if k.startswith('armsInTrunkAtRest')][0]]
        wat = a['armsInTrunkPointsWatched']
        w('The trunk is taken as a solid from its own outline numbers (`body.json` `trunk.profile`, the outside of the jacket, hem to')
        w('top), turned with the spine bones; each thigh as a round bar from hip to knee. The shoulders\' own move is not in the solid.')
        w('The line of 0.002 m is this file\'s own (the same as the table\'s); the kit gives none. All MEASURED.')
        w('')
        w('| Points of | Watched | Deepest in the trunk (m), most points past 2 mm, where | Deepest in a thigh (m), most points, where | Deepest at rest, set in by the build (m) |')
        w('| --- | --- | --- | --- | --- |')
        names = {'hand': 'the clay hands and the ring', 'lowerSleeve': 'the cuffs and the sleeves below the elbow', 'upperSleeve': 'the sleeves above the elbow (deeper than at rest)'}
        for c, v in ait.items():
            w(f"| {names[c]} | {wat[c]} | {v['trunk'][0]:.4f}, {v['trunk'][1]}, {v['trunk'][2] or 'none'} | {v['thigh'][0]:.4f}, {v['thigh'][1]}, {v['thigh'][2] or 'none'} | {rest[c]:.4f} |")
        w('')
        w('The sleeves are set into the trunk at rest by the build (the last column): his arms hang against his sides and the')
        w('sleeve passes into the jacket there. So the lower-sleeve number is not zero even before he moves.')
    w('')
    w('### Against the table (a plain stand-in: a disc of the table\'s size with the rail; the real table is the table owner\'s)')
    w('')
    w('| Mesh | Deepest point inside (m) | Most points deeper than 2 mm | Where |')
    w('| --- | --- | --- | --- |')
    for k, v in tab.items():
        w(f"| `{k}` | {v[0]:.4f} | {v[1]} | {v[2] or 'none'} |")
    w('')
    w(f"- The ashtray: its place is `PLACES.ashtray` in `layout.ts`; at his furthest reach the hold point of his right hand stops {a[[k for k in a if k.startswith('ashtrayGapM')][0]]} m short of it (MEASURED). He taps the ash towards it, not into it.")
    w(f"- The wrist solve against Blender's own bone places: {a[[k for k in a if k.startswith('wristSolveErrorM')][0]]} m (MEASURED).")
w('')
w('## 7. The cost against budgets.rough')
w('')
bud = C['budgets']['rough']
w(f"Config `budgets.rough`: {bud['triangles']} triangles, {bud['drawCalls']} draw calls, {bud['textureMb']} MB of textures (STATED starting numbers).")
w('The kit asks two levels; both are measured. A draw call is counted as one mesh with one material slot.')
w('')
w('| File | Triangles | Draw calls | Textures | Share of the triangle budget | Share of the draw calls |')
w('| --- | --- | --- | --- | --- | --- |')
tot = {}
for lev in ('film', 'rough'):
    for what, path in (('body', os.path.join(OUT, f'sal-body.{lev}.glb')), ('head (the head builder\'s)', os.path.join(ROOT, 'out/work/look/ict_facekit', f'sal-head.{lev}.glb'))):
        g = glb(path)
        if g:
            w(f"| {what}, {lev} | {g['triangles']} | {g['draws']} | {g['images']} images, 0 MB | {g['triangles'] / bud['triangles']:.3f} | {g['draws'] / bud['drawCalls']:.2f} |")
            t = tot.setdefault(lev, [0, 0])
            t[0] += g['triangles']
            t[1] += g['draws']
for lev, t in tot.items():
    w(f"| Sal whole, {lev} | {t[0]} | {t[1]} | 0 MB | {t[0] / bud['triangles']:.3f} | {t[1] / bud['drawCalls']:.2f} |")
w('')
w('All MEASURED on the files. The files hold plain colours and no texture: the look\'s materials are put on by name in')
w('the browser, and their texture memory is not in this count (UNKNOWN here). The budget is for the whole scene: the')
w('other two men, the table and the room share it.')
w('')
hp = os.path.join(OUT, 'same.json')
if os.path.exists(hp):
    h = json.load(open(hp))
    w('## 8. The same input gives the same file')
    w('')
    w(f"MEASURED: the film file built twice from the same text: sha256 `{h['first']}` and `{h['second']}`: {'the same' if h['first'] == h['second'] else 'NOT the same'}.")
    w('')
open(os.path.join(HERE, 'RESULTS.md'), 'w').write('\n'.join(L) + '\n')
print('wrote RESULTS.md,', len(L), 'lines')
