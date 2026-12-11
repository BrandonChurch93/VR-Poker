# frw5_tab.py TIER: frw3_tab.py for the prints of frw5_read.sh (the thread narrower; rough at depth 0.65 share 0, film at 0.80 share 0.15, bell 0.0044; no picture opened).
import re, sys
t = sys.argv[1]; T = '/tmp/wp/thr2/'; rows = {}
key = lambda s: tuple(s.split()[1:3])   # (still, cuff)
cur = None
for l in open(T + 't_frw5_rows_%s.txt' % t):
    if ': part' in l: cur = key(l.split(':')[0]); rows[cur] = {}
    elif 'control' in l: rows[cur]['ctl'], rows[cur]['t1'] = re.findall(r'(\d\.\d{3})', l)[:2]
    elif 'thread left out: the span' in l: rows[cur]['tlo'] = re.findall(r'(\d\.\d{3})', l)[0]
    elif 'thread over the cloth' in l: m = re.findall(r'(?:box|span) (\d\.\d{3})', l); rows[cur]['tb'], rows[cur]['ts'] = m
for l in open(T + 't_frw5_sum_%s.txt' % t):
    k = key(l.split(':')[0])
    if 'lowest' in l: rows[k]['low'] = re.findall(r'lowest (\d\.\d\d)', l); rows[k]['wid'] = re.findall(r'\((\d\.\d{3}) W', l); rows[k]['at'] = re.findall(r'at ([+-]\d) px;', l)
    if 'hem\'s side' in l: rows[k]['hem'] = re.findall(r'hem\'s side (\d\.\d\d)', l); rows[k]['far'] = re.findall(r'far side (\d\.\d\d)', l); rows[k]['line'] = re.findall(r'on the line (\d\.\d\d)', l)
for l in open(T + 't_frw5_%s_hem.txt' % t):
    k = tuple(l.split()[1:3]); m = re.search(r'cuff (\d+\.\d) \| sleeve (\d+\.\d) .*rim (\d\.\d{3}) = (\d+\.\d) \| last 3 px (\d\.\d{3}) = (\d+\.\d)', l)
    if m and k in rows: rows[k]['cuff'], rows[k]['sleeve'], rows[k]['rim'], rows[k]['rims'], rows[k]['l3'], rows[k]['l3s'] = m.groups()
for l in open(T + 't_frw5_t2_%s.txt' % t):
    k = tuple(l.split(':')[0].split()[1:3]); m = re.search(r'T1 (\d\.\d{3}) .*r/g (\d\.\d{3}) .*outside: (.*)$', l)
    if m and k in rows: rows[k]['bar'] = '%s, %s, %s' % m.groups()
name = {'as_it_stands': 'no dark (stands, this run)', 'h232': 'dark, half 0.00232', 'h212': 'dark, half 0.00212', 'h202': 'dark, half 0.00202'}
print('| the thread | cuff | span over box, thread left out | lowest line by the first, second row | where, px off the row | under 0.95 over, W | on the row\'s line | hem\'s side, 2 and 3 px off | far side |')
print('|---|---|---|---|---|---|---|---|---|')
for s in ('as_it_stands', 'h232', 'h212', 'h202'):
    for c in ('right', 'left'):
        r = rows[(s, c)]; j = ', '.join
        print('| %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (name[s], c, r['tlo'], j(r['low']), j(r['at']), j(r['wid']), j(r['line']), j(r['hem']), j(r['far'])))
print()
print('| the thread | cuff | the tool\'s span over box (thread and all) | the band tool\'s control by the box (NOT the bar\'s tool) | (T1) and r/g by the bar\'s own tool, and what it calls outside | thread over cloth, thread left out: box, span | the cuff\'s median, steps of 255 | rim over the cuff = steps | last 3 px over the cuff = steps |')
print('|---|---|---|---|---|---|---|---|---|')
for s in ('as_it_stands', 'h232', 'h212', 'h202'):
    for c in ('right', 'left'):
        r = rows[(s, c)]
        print('| %s | %s | %s | %s | %s | %s, %s | %s | %s = %s | %s = %s |' % (name[s], c, r['ctl'], r['t1'], r['bar'], r['tb'], r['ts'], r['cuff'], r['rim'], r['rims'], r['l3'], r['l3s']))
