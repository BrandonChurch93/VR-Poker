#!/usr/bin/env python3
# c215.py  -- B6965 (4), by file, no start: what the hold's two rows read on each of the three draws of Road H, side by
# side. READ ONLY: my three draw logs (page_c213b, page_c213t, page_c213c .film.log), the three prints of c213.sh and
# the log of the one draw of B6954 (page_c208c.film.log, the copy's hold after rows 1 to 14). Writes nothing. Meets nothing.
import re
D = '/tmp/l99/'; H = [('base 1b847a62', 'c213b'), ('trial 6a754a5a', 'c213t'), ('copy 561730da', 'c213c')]
def hold(path):
    L = [s.strip() for s in open(path, errors='replace').read().split('\n') if s.strip().startswith('[mouthhold]')]
    out = {}
    for s in L:
        t = s.split('the hold, ', 1)[1]
        if t.startswith('the corner at'):
            side = 'right' if "picture's right" in t else 'left'
            g = lambda rx: (re.search(rx, t).group(1) if re.search(rx, t) else 'NO WORD')
            out[side] = dict(at=g(r'at px ([\d., ]+?), box'), box=g(r'box (x \d+ to \d+, y \d+ to \d+)'), parts=g(r"parts' picture: ([^;]+);"), under=g(r'under Lum 40: ([^;]+);'), dark=g(r"dark px of the mouth's piece (\d+)"), mean=g(r'\(mean Lum ([\d.]+)\)'), least=g(r"least Lum ([\d.]+)"))
        elif t.startswith('the line above'):
            g = lambda rx: (re.search(rx, t).group(1) if re.search(rx, t) else 'NO WORD')
            out['line'] = dict(box=g(r'box (x \d+ to \d+, y \d+ to \d+)'), cols=g(r"(\d+) columns with a tooth's top"), withline=g(r'(\d+) with a line'), px=g(r'with a line, (\d+) px'), parts=g(r"parts' picture: ([^;]+);"), piece=g(r"of the mouth's piece (\d+)"))
    rows = re.findall(r'(✓|×) .*? > film, the hold: (no px|the line).* (\d+) ?ms', open(path, errors='replace').read())
    out['rows'] = {('15' if r[1] == 'no px' else '16'): ('cross' if r[0] == '×' else 'tick') + ' ' + r[2] + ' ms' for r in rows}
    return out
R = {n: hold(D + 'page_%s.film.log' % lab) for n, lab in H}; R['copy, after rows 1 to 14 (c208c)'] = hold(D + 'page_c208c.film.log')
names = [n for n, _ in H] + ['copy, after rows 1 to 14 (c208c)']
print('THE HOLD, ROAD H, the three heads side by side; the last line of each set is the copy in the one draw of B6954.')
print('ROW 15, the corners. The row asks 0 dark px of the mouth\'s piece in each box.')
for side in ('right', 'left'):
    print(' the corner at the picture\'s %s:' % side)
    for n in names:
        c = R[n].get(side)
        print('   %-33s %s' % (n + ':', 'NO LINE' if not c else 'point at px %s; box %s; in the box: %s; under Lum 40: %s; DARK PX OF THE PIECE %s (mean Lum %s); least Lum %s' % (c['at'], c['box'], c['parts'], c['under'], c['dark'], c['mean'], c['least'])))
print(' the mark of row 15:')
for n in names: print('   %-33s %s' % (n + ':', R[n]['rows'].get('15', 'NO LINE')))
print('ROW 16, the line above the tooth tops. The row asks 0 px of the mouth\'s piece in the line.')
for n in names:
    c = R[n].get('line')
    print('   %-33s %s' % (n + ':', 'NO LINE' if not c else 'box %s; %s columns with a tooth\'s top, %s with a line, %s px; by the parts: %s; OF THE PIECE %s; mark: %s' % (c['box'], c['cols'], c['withline'], c['px'], c['parts'], c['piece'], R[n]['rows'].get('16', 'NO LINE'))))
print('THE DRAWS THEMSELVES, from the prints of c213.sh:')
for n, lab in H:
    T = open(D + 'c213.%s.full.txt' % lab, errors='replace').read()
    g = lambda rx: (re.search(rx, T).group(1) if re.search(rx, T) else 'NO WORD')
    print('   %-15s start %s, end %s, rc and s: %s; npm\'s logs %s; names gone %s; run tree %s; processes left %s; lowest disk %s, lowest memory %s, /dev/shm %s' % (n + ':', g(r'THE CHAIN STARTS at ([\d:]+ [AP]M)'), g(r'THE CHAIN ENDED at ([\d:]+ [AP]M)'), g(r'THE CHAIN ENDED at [^:]+:[^:]+:[^:]+: (rc \d+, \d+ s)'), g(r"NPM'S LOGS: (\d+ names before, \d+ after)"), g(r'NAMES GONE: (\d+)'), g(r'THE RUN TREE: (HEAD \w+; status lines \d+)'), g(r"PROCESSES LEFT of the draw's kind: (\d+)"), g(r'THE WATCHER: lowest free disk (\d+ MB)'), g(r'lowest free memory (\d+ MB)'), g(r'highest use of /dev/shm (\d+ MB)')))
