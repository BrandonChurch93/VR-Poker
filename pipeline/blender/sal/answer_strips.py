"""Sal's answers: one strip of each DIFFERENT move among the rows sal.answer.*, for fresh reviewers. Plain Python with Pillow.

  python3 pipeline/blender/sal/answer_strips.py <trial folder> <out folder> [part of an id, default sal.answer]
                                                 [--names=<performance>,...  only these, by the name in the file]
                                                 [--ids=<id>,<id>,...] [--first=<number of the first strip, default 1>] [--one]

--one: one sheet for each strip (strip-NN), the row from the player's eye over the row from his right side.

--ids: only these rows (the part after sal.answer. is enough), for a heartbeat that shows the rows that changed.
It also writes CHECKS.md: the table of checks of every row drawn, a worse number first.

<trial folder> holds record.seated.film.json and stills/actions/ of a run of build_body.py with
  --only=<part of an id> --stills --strips --side --stripSize=448 --samples=12
Which rows share a move is read from the record, not judged by eye: two performances are one move when their `moveSha`
(a sha256 over the numbers of every step) is the same.
For each move it writes strip-NN-eye and strip-NN-side, each as .png (full size) and .jpg (at most 1568 pixels wide), and KEY.md:
the strip's number, its row ids and the kit's words each row rests on (`when` of script/shop_events.json, the act of its
moment's line in script/lines.json). No file name and no label says who made a picture or what anyone thinks of it.
"""
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
OPT = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
TRIAL, OUT = ARGS[0], ARGS[1]
PART = ARGS[2] if len(ARGS) > 2 else 'sal.answer'
IDS = [i for i in OPT.get('ids', '').split(',') if i]
FIRST = int(OPT.get('first', 1))
NAMES = [i for i in OPT.get('names', '').split(',') if i]      # --names=<performance>,...: only these, by the name in the file
ONE = '--one' in sys.argv                                    # --one: one sheet for each strip, the eye's row over the side's row
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
BG = (40, 40, 44)
os.makedirs(OUT, exist_ok=True)


def font(size):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


rec = json.load(open(os.path.join(TRIAL, 'record.seated.film.json')))
perfs = [p for p in rec['actions']['performances'] if PART in p['id']]
if IDS:
    perfs = [p for p in perfs if any(p['id'] == i or p['id'].endswith('.' + i) for i in IDS)]
if NAMES:
    perfs = [p for p in rec['actions']['performances'] if p['name'] in NAMES]
hz = rec['actions']['stepHz (config clock.puppetStepHz)']
st = os.path.join(TRIAL, 'stills', 'actions')
idx = json.load(open(os.path.join(st, 'index.json')))
events = json.load(open(os.path.join(ROOT, 'script', 'shop_events.json')))
lines = json.load(open(os.path.join(ROOT, 'script', 'lines.json')))
moments = json.load(open(os.path.join(ROOT, 'script', 'moments.json')))


EVT = {e['event']: e for e in events['events']}
LN = {r['id']: r for r in lines}
MO = {m['id']: m for m in moments['moments']}


def words(pid):
    """the kit's words a row rests on: the event's `when`; its moment's `when`; Sal's lines of that moment, each with its
    words, its `how` and its `detail` (the act, where the script names one)"""
    ev = EVT.get(pid[len('sal.answer.'):]) if pid.startswith('sal.answer.') else None
    if not ev:
        return None
    out = ['script/shop_events.json `when`: "%s"' % ev['when']]
    mo = MO.get(ev.get('moment') or '')
    if mo:
        out.append('moment %s, `when`: "%s"' % (mo['id'], mo['when']))
        for e in mo['entries']:
            ln = LN.get(e['id'], {})
            if e.get('speaker') == 'Sal':
                out.append('Sal\'s line %s: "%s" (how: "%s"; detail: "%s")' % (e['id'], ln.get('text', ''), ln.get('how', ''), ln.get('detail', '')))
    else:
        out.append('moment: none (script/shop_events.json `fields`: "no line answers, only what the man does")')
    return '. '.join(out)


PARTS = {r['id']: r for r in json.load(open(os.path.join(ROOT, 'parts', 'PARTS.json')))['rows']}
KIT2 = {'sal.action.ante': 'kit/02-SUBJECT.md, The game, step 2: "The ante. Sal calls for it. Each player pushes `game.anteStacks` stack past the line in front of him."',
        'sal.action.match-the-keys': 'kit/02-SUBJECT.md, Running out: "Nobody bets on this hand: each man puts `game.keysMatchStacks` stacks in the middle against the keys, then come the deal, the draw and the showdown."'}
# the thing of the table a row's hands work on that these pictures do not draw (the reviewers, D): the first that fits the id
THINGS = [('call-the-ante', 'nothing that is not drawn'), ('sal.action.ante', 'one stack of chips'), ('match-the-keys', 'his stacks of chips'), ('sal.action.sip', 'the glass (the cigar is drawn, in his mouth)'),
          ('idle-at-the-table', 'the ashtray, in the row that taps the ash; the deck, in the row that squares it'), ('shuffle', 'the deck'),
          ('deal', 'the deck and the cards'), ('push-a-bet', 'chips'), ('sal.action.raise', 'chips'), ('sal.action.call', 'chips'), ('push-the-pot', 'the pot'),
          ('grab.money', 'his money'), ('hands.cash', 'the money that was thrown, and his own'), ('grab.glass', 'the glass'),
          ('hairspray.fire', 'the ball of fire'), ('extinguisher.blast', 'the blast'), ('use.ball', 'the ball'), ('use.darts', 'the dart'),
          ('use.quarters', 'the coin'), ('peanut', 'the peanut'), ('D1.58', 'the peanuts')]


def other_words(p):
    """the kit's words a row that is no answer rests on: its line's words (an act), the kit's own sentence (the ante,
    the keys), or its row of parts/PARTS.json"""
    pid = p['id']
    if pid.startswith('sal.act.') and pid[len('sal.act.'):] in LN:
        r = LN[pid[len('sal.act.'):]]
        return 'script/lines.json %s: when "%s"; text "%s"; act "%s"; how "%s"' % (r['id'], r.get('when', ''), r.get('text', ''), r.get('detail', ''), r.get('how', ''))
    if pid in KIT2:
        return KIT2[pid]
    if pid in PARTS:
        return 'parts/PARTS.json: "%s" (from: %s)' % (PARTS[pid]['what'], PARTS[pid].get('from', ''))
    return 'no row of the kit found for this id'


KIT6 = [
    "Slaps a cheek | `hit.slap` | Light, more insult than injury. A fast closed fist is dodged or blocked and counts twice on the man's temper",
    "Pokes or pats a shoulder, chest or arm | `hit.pat` | The gentlest; often only a look",
    "Pats or rubs Sal's bald head | `hit.head_pat` | Sal only, until the tonic",
    "Pours or throws a drink in a man's face | the drink's own rows | He is wet for `shop.dryOffSeconds`",
    "Throws a thing that bounces off him | `hit.body`, `ball.head` | A man may catch it instead: `catch.palm`",
    "Takes hold of a man's own things: cigar, toothpick, chain, glass, cards, money | none | He holds on, pulls back or covers them. They cannot be taken. Cards and money are already in the script (blocks B8, B9)",
    "First he is surprised or amused. Then he warns. At the last step he answers back in his own way: Sal fines the player `shop.fineStacks` stack and takes it himself",
    "The clippers cut hair and nothing else: on skin or cloth they buzz, slide off and leave no mark. A dart never sticks in a man: he catches it (the sound `catch.palm`), or it bounces off his jacket and falls (the sound `darts.bounce`). The cigar cutter closes on the player's own cigar and on nothing else: held to a man's finger, cigar or toothpick it stays open, and he pulls back or pushes it away.",
    "Money the player throws at a man is the man's to keep. Money thrown anywhere else comes back to the player's pile.",
    "Hitting never changes the cards or the bets. The man flinches at once.",
    "The men are never hurt. They are startled, soaked, sooty, frosted, shorn, insulted or delighted. (section 2, rule 2)",
    "Seated, the player reaches the two men beside him easily and Sal by leaning (picture T: the table and the reach).",
]
moves = {}
for p in perfs:
    moves.setdefault(p['moveSha'], []).append(p)
key = ['# The different moves among the rows `%s*`' % PART, '',
       'Rows: %d. Different moves: %d (two rows are one move when every step of the one is every step of the other: `moveSha` in the record).' % (len(perfs), len(moves)),
       'Each strip shows the first step of the move and then each pose it holds, in order, left to right; under each picture its step and its time.',
       'One step is 1/%s s. `-eye` is from the player\'s eye; `-side` is from Sal\'s right side, level, with no depth. The table disc and the seat box are plain stand-ins.' % hz,
       '', 'The kit\'s words for every row (kit/13-SHOP.md, section 6, word for word):', ''] + ['- "%s"' % w for w in KIT6] + ['']
for n, (sha, ps) in enumerate(moves.items(), FIRST):
    shots = idx[ps[0]['name']]
    gap = 8
    rows_ = []
    for view in ('eye', 'side'):
        ims = [Image.open(os.path.join(st, s['file'] if view == 'eye' else s['side'])).convert('RGB') for s in shots]
        w, h = ims[0].size
        sheet = Image.new('RGB', (gap + len(ims) * (w + gap), h + 78), BG)
        d = ImageDraw.Draw(sheet)
        d.text((gap, 6), 'strip %02d, %s' % (n, "from the player's eye" if view == 'eye' else 'from his right side'), fill=(255, 255, 255), font=font(22))
        for i, (s, im) in enumerate(zip(shots, ims)):
            x = gap + i * (w + gap)
            sheet.paste(im, (x, 40))
            d.text((x, h + 46), 'step %d, %.2f s' % (s['step'], s['step'] / hz), fill=(225, 225, 225), font=font(18))
        rows_.append((view, sheet))
    if ONE:                                                # one sheet for the strip: the eye's row over the side's row
        both = Image.new('RGB', (rows_[0][1].width, sum(r.height for _, r in rows_)), BG)
        y = 0
        for _, r in rows_:
            both.paste(r, (0, y))
            y += r.height
        rows_ = [(None, both)]
    for view, sheet in rows_:
        name = os.path.join(OUT, 'strip-%02d%s' % (n, '-' + view if view else ''))
        sheet.save(name + '.png')
        j = sheet if sheet.width <= 1568 else sheet.resize((1568, round(sheet.height * 1568 / sheet.width)), Image.LANCZOS)
        j.save(name + '.jpg', quality=90)
    head = (n, n) if ONE else (n, n, n)
    key.append(('## Strip %02d (strip-%02d: the upper row from the player\'s eye, the lower from his right side): %d row%s, %d steps, %.2f s' if ONE
                else '## Strip %02d (strip-%02d-eye, strip-%02d-side): %d row%s, %d steps, %.2f s') % (head + (len(ps), '' if len(ps) == 1 else 's', ps[0]['steps'], ps[0]['seconds'])))
    for p in ps:
        w = words(p['id'])
        if w is None:                                      # not an answer: the words of its row in parts/PARTS.json, of its line, or of the kit
            w = other_words(p)
            if p.get('shows'):
                w += '. The game asks it as: %s' % ', '.join('"%s"' % x for x in p['shows'])
        w += '. Waits for: %s' % next((t for k, t in THINGS if k in p['id']), 'nothing that is not drawn')
        key.append('- `%s`: %s' % (p['name'] if p['name'] != p['id'] + '.1' or p['id'].startswith('sal.action.') else p['id'], w))
    key.append('')
open(os.path.join(OUT, 'KEY.md'), 'w').write('\n'.join(key))


def numbers(p):
    """the checks of one row, as the record holds them; the first number is the count of those that are not 0"""
    c = [('points through a layer', p['layerPointsThrough'] + p.get('throughPoints', 0)),
         ('worst gap of a layer, m', p['layersWorstM']),
         ('deepest in the table, m', p['tableWorstM']),
         ('reach short, m', p['reachShortM']),
         ('wrist moved by the trunk rule, m', p['wristMovedByTrunkRuleM']),
         ('hand points in the trunk', p['inTrunkPoints']['hand']),
         ('lower-sleeve points in the trunk', p['inTrunkPoints']['lowerSleeve']),
         ('hand or sleeve points in a thigh', sum(v for k, v in p['inThighPoints'].items())),
         ('face steps, left hand', len(p['handBeforeFaceSteps']['L'])),
         ('face steps, right hand', len(p['handBeforeFaceSteps']['R']))]
    if 'handInHeadPoints' in p:
        c.append(('hand points inside his head', sum(p['handInHeadPoints'].values())))
    return c, p['inTrunkM'].get('upperSleeve', 0.0)


rows = sorted(((sum(1 for _, v in numbers(p)[0] if v), p) for p in perfs), key=lambda t: (-t[0], -numbers(t[1])[1]))
head = [k for k, _ in numbers(perfs[0])[0]]
chk = ['# The checks of every row drawn, MEASURED by the build (a worse number first)', '',
       'Every number but the last column must be 0 (the face steps too, unless the row\'s own words ask a hand at his face).',
       'The last column is not a count of the Counts line: the upper sleeve is set into the trunk by the build (at rest %.4f m), and the number is how much deeper than at rest its deepest point stands, over all steps (the lead, B143: it stays as it is).' % rec['actions'].get('armsInTrunkAtRest (deepest, metres: what the build itself sets into the trunk before any action)', {}).get('upperSleeve', 0.0), '',
       '| row | steps | not 0 | ' + ' | '.join(head) + ' | upper sleeve deeper in the trunk than at rest, m |', '|' + ' --- |' * (len(head) + 4)]
for bad, p in rows:
    c, up = numbers(p)
    chk.append('| `%s` | %d | %d | ' % (p['name'] if p['name'] != p['id'] + '.1' or p['id'].startswith('sal.action.') else p['id'], p['steps'], bad) + ' | '.join(str(v) for _, v in c) + ' | %.4f |' % up)
open(os.path.join(OUT, 'CHECKS.md'), 'w').write('\n'.join(chk) + '\n')
print('moves', len(moves), 'rows', len(perfs), 'written', OUT)
