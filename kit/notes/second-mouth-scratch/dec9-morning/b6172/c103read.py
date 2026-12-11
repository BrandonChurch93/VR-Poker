# reads c103's kept print (when there is one) at rest: for each px of the hold's line and of the corner boxes that the test's code
# reads as skin, the splits of 16 samples among the eight flat colours whose graded sum stands nearest the parts' three channels; and
# sets c103's two-cut line beside the base print. Makes nothing, draws nothing, changes no file. Usage: c103read.py <log>
import re, sys
src = open('/tmp/l99/c102shares2.py').read().split('white = grade')[0]
exec(src)
NAMES = ('skin', 'tongue', 'gums', 'hollow', 'upper', 'lower', 'other', 'none')
COL = ((1, 1, 1), (1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 1, 0), (0, 1, 1), (1, 0, 1), (0, 0, 0))
PIECE = (1, 2, 3, 4, 5)   # tongue, gums, hollow, upper and lower teeth: the test's "mouth's piece" (its codes 4, 2, 1, 6, 3)
N = 16
white = grade((1, 1, 1))
ok = all(abs(white[i] - (239, 219, 219)[i]) <= 1.0 for i in range(3))
print('CHECK, seen first: flat white through the grade prints %.1f %.1f %.1f; CHECK %s.' % (white + ('HOLDS' if ok else 'FAILS',)))
if not ok:
    print('The check fails: nothing is printed.'); sys.exit(0)
keys = {}
def walk(i, left, comp):
    if i == 7:
        c = comp + (left,)
        k = tuple(sum(c[j] * COL[j][ch] for j in range(8)) for ch in range(3))
        piece = sum(c[j] for j in PIECE)
        e = keys.get(k)
        if e is None: keys[k] = [1, c[0], c[0], piece, piece, c]
        else:
            e[0] += 1; e[1] = min(e[1], c[0]); e[2] = max(e[2], c[0]); e[3] = min(e[3], piece); e[4] = max(e[4], piece)
        return
    for n in range(left + 1): walk(i + 1, left - n, comp + (n,))
walk(0, N, ())
graded = {k: grade((k[0] / N, k[1] / N, k[2] / N)) for k in keys}
log = open(sys.argv[1]).read().split('\n')
hold = [x for x in log if x.startswith('[mouthhold SCRATCH c103] film')]
cuts = [x for x in log if x.startswith('[mouthpage SCRATCH c103] film')]
if not hold or not cuts:
    print('no c103 print in this log: hold lines %d, cut lines %d' % (len(hold), len(cuts))); sys.exit(0)
print(cuts[0])
parts_of_line = hold[0].split(' || '); line_part = parts_of_line[0]; box_part = parts_of_line[1] if len(parts_of_line) > 1 else ''
def read(part, name):
    px = re.findall(r'(?:(right|left) )?(\d+),(\d+): parts (\d+) (\d+) (\d+); lit (\d+)', part)
    print('%s: %d px. x,y | parts | lit | the nearest sum\'s miss; splits that give it; skin samples least to most; samples of the mouth\'s piece least to most; one such split | the next nearest sum\'s miss' % (name, len(px)))
    whole = some = 0
    for side, x, y, r, g, b, lit in px:
        r, g, b = int(r), int(g), int(b)
        best = sorted((max(abs(p[0] - r), abs(p[1] - g), abs(p[2] - b)), k) for k, p in graded.items())[:2]
        e = keys[best[0][1]]
        if e[1] == N: whole += 1
        if e[3] > 0: some += 1
        print('%s%s,%s | %d %d %d | %s | miss %.1f; %d; skin %d to %d; piece %d to %d; %s | next %.1f' % (
            (side + ' ') if side else '', x, y, r, g, b, lit, best[0][0], e[0], e[1], e[2], e[3], e[4],
            ', '.join('%s %d' % (NAMES[j], e[5][j]) for j in range(8) if e[5][j]), best[1][0]))
    print('%s: skin 16 of 16 at %d of %d px; at least one sample of the mouth\'s piece in every split at %d' % (name, whole, len(px), some))
read(line_part, "the hold's line")
if box_part: read(box_part, "the corner boxes' px read as skin")
else: print("the corner boxes' px are not in this print (B6188 (3) names the line's px only)")
