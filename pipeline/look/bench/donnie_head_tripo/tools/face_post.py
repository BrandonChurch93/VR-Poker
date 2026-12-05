"""face_post.py: the page's stills of a face the game's player drove (dlaugh.mjs) made into this folder's proofs.

    python3 face_post.py --dir /tmp/w/pm/laugh --tag laugh --panel F3_laugh --word laugh --sha <sha8> --out /tmp/fit/pairs

From the front: each tier's still (960 px over 520 mm, from 1.2 m in front of his face along his head's own forward)
is enlarged 1040/960 to the sheet's 2 px a millimetre and cut to the front view's frame (840 x 1040, his eyes' middle
at row 440, column 420), then set beside the sheet's panel by stack_views.py. From the seat: the two tiers side by side
by seat_pair.py. Nothing is written into a picture. The records carry the row, the tick and every shape the player wrote.
"""
import argparse, hashlib, json, os, subprocess, sys
from PIL import Image
ap = argparse.ArgumentParser()
for k in ('dir', 'tag', 'panel', 'word', 'sha', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--scan', default=''); ap.add_argument('--repo', default='/home/user/workspace/VR-Poker'); ap.add_argument('--page', default='/tmp/w/j2')
a = ap.parse_args()
D = os.path.join(a.repo, 'pipeline/heads/donnie'); git = lambda *c: subprocess.check_output(('git', '-C', a.repo) + c).decode().strip()
changes = len([l for l in git('status', '--porcelain', '--untracked-files=no').splitlines() if l.strip()]); commit = git('rev-parse', 'HEAD')
assert commit.startswith(a.sha), (commit, a.sha)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
facts = json.load(open(os.path.join(D, 'tripo/seat_facts.json'))); dirs = []; recs = {}
for tier in ('film', 'rough'):
    r = json.load(open(os.path.join(a.dir, f'{tier}.{a.tag}.json'))); recs[tier] = r
    if not r['playedAtEachTickRead'] and a.scan:
        sc = json.load(open(a.scan)); assert sc['peakTick'] == r['peakTick'] and sc['line'] == r['line']
        r['playedAtEachTickRead'] = sc['playedAtEachTickRead']; r['peakChosenBy'] = sc['peakChosenBy'] + '; read once, on the rough tier (the player writes the same shapes on both), and this still drawn at that tick'
    head = os.path.join(D, f'tripo/donnie-head.{tier}.glb'); assert sha(head) == sha(os.path.join(a.page, f'public/assets/men/donnie-head.{tier}.glb')), 'the page drew another file'
    im = Image.open(os.path.join(a.dir, f'{tier}.{a.tag}.front.game.png')).convert('RGB'); assert im.size == (960, 960)
    im = im.resize((1040, 1040), Image.LANCZOS).crop((100, 0, 940, 1040))
    d = os.path.join('/tmp/fit/p', f'{a.tag}_{tier}'); os.makedirs(d, exist_ok=True); im.save(os.path.join(d, 'front.png')); dirs.append(d)
    json.dump(dict(view='front', file='front.png', commit=commit + ('' if not changes else '+%dchanges' % changes), changes=changes, head=f'pipeline/heads/donnie/tripo/donnie-head.{tier}.glb', headSha256=sha(head),
                   engine="the game's page, WebGL2 in software; the game's own finished picture", pxPerMm=2.0, eyeRow=440.0, midColumn=420.0,
                   madeFrom='960 px over 520 mm from %.1f m, enlarged 1040/960 and cut to 840 x 1040; a near camera, so the sides of the head fall away more than on the sheet' % r['front']['metresFromTheAim'],
                   drivenBy="the game's own player (src/scenes/donnie/built/man.ts calls src/faces/face.ts faceAt); no shape was set by hand", row=r['line'], rowAccents=r['lineAccents'], takePreset=r['takePreset'], takeSeed=r['takeSeed'], takeSha256=r['takeSha256'],
                   tick=r['peakTick'], frameOfTheRow=r['peakFrameOfTheLine'], tickChosenBy=r['peakChosenBy'], actionsOfDonnie=r['actionsOfDonnieWhileItIsSaid'], shapes=r['shapesThePlayerWroteAtThePeak'], playedAtEachTickRead=r['playedAtEachTickRead'],
                   camera=r['front'], light=facts['light'], whatWasDrawn=facts['whatWasDrawn'], tool='dlaugh.mjs, kept outside the branch; a copy is beside these proofs'), open(os.path.join(d, 'front.json'), 'w'), indent=1)
os.makedirs(a.out, exist_ok=True)
subprocess.check_call([sys.executable, os.path.join(D, 'stack_views.py'), '--view', 'front', '--from', ','.join(dirs), '--shots', os.path.join(D, 'shots.json'), '--panel', a.panel, '--beside', '1',
                       '--name', f'front_{a.word}_played_by_the_games_player_sheet_left_film_middle_rough_right__{a.sha}', '--out', a.out])
f2 = dict(facts); r = recs['film']; f2.pop('still', None)
f2.update(tool='dlaugh.mjs, kept outside the branch; a copy is beside these proofs', drivenBy="the game's own player (src/scenes/donnie/built/man.ts calls src/faces/face.ts faceAt); no shape was set by hand", row=r['line'], rowAccents=r['lineAccents'],
          takePreset=r['takePreset'], takeSeed=r['takeSeed'], tick=r['peakTick'], frameOfTheRow=r['peakFrameOfTheLine'], tickChosenBy=r['peakChosenBy'], actionsOfDonnie=r['actionsOfDonnieWhileItIsSaid'],
          cameraM=dict(film=recs['film']['seat'], rough=recs['rough']['seat']), shapesThePlayerWroteOnRough=recs['rough']['shapesThePlayerWroteAtThePeak'])
json.dump(f2, open('/tmp/fit/face_facts.json', 'w'))
subprocess.check_call([sys.executable, os.path.join(D, 'tripo/seat_pair.py'), '--film', os.path.join(a.dir, f'film.{a.tag}.seat3x.game.png'), '--rough', os.path.join(a.dir, f'rough.{a.tag}.seat3x.game.png'),
                       '--out', os.path.join(a.out, f'seat_at_3x_games_light_lamp_on_{a.word}_played_by_the_games_player_film_left_rough_right__{a.sha}.png'), '--shapes', json.dumps(recs['film']['shapesThePlayerWroteAtThePeak']), '--facts', '/tmp/fit/face_facts.json'])
