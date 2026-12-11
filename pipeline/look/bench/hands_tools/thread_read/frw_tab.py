# frw_tab.py TIER: one table from the prints of frw_read.sh and trg_abs.py on the stills of frw.sh (no picture opened).
import re, sys
t = sys.argv[1]; T = '/tmp/wp/thr2/'; rows = {}
key = lambda s: tuple(s.split()[1:3])   # (still, cuff)
cur = None
for l in open(T + 't_frw_rows_%s.txt' % t):
    if ': part' in l: cur = key(l.split(':')[0]); rows[cur] = {}
    elif 'control' in l: rows[cur]['ctl'], rows[cur]['t1'] = re.findall(r'(\d\.\d{3})', l)[:2]
    elif 'thread left out: the span' in l: rows[cur]['tlo'] = re.findall(r'(\d\.\d{3})', l)[0]
    elif 'thread over the cloth' in l: m = re.findall(r'(?:box|span) (\d\.\d{3})', l); rows[cur]['tb'], rows[cur]['ts'] = m
for l in open(T + 't_frw_sum_%s.txt' % t):
    k = key(l.split(':')[0])
    if 'lowest' in l: rows[k]['low'] = re.findall(r'lowest (\d\.\d\d)', l); rows[k]['wid'] = re.findall(r'\((\d\.\d{3}) W', l); rows[k]['at'] = re.findall(r'at ([+-]\d) px;', l)
    if 'hem\'s side' in l: rows[k]['hem'] = re.findall(r'hem\'s side (\d\.\d\d)', l); rows[k]['far'] = re.findall(r'far side (\d\.\d\d)', l); rows[k]['line'] = re.findall(r'on the line (\d\.\d\d)', l)
for l in open(T + 't_frw_%s_hem.txt' % t):
    k = tuple(l.split()[1:3]); m = re.search(r'cuff (\d+\.\d) \| sleeve (\d+\.\d) .*rim (\d\.\d{3}) = (\d+\.\d) \| last 3 px (\d\.\d{3}) = (\d+\.\d)', l)
    if m and k in rows: rows[k]['cuff'], rows[k]['sleeve'], rows[k]['rim'], rows[k]['rims'], rows[k]['l3'], rows[k]['l3s'] = m.groups()
name = {'as_it_stands': 'none (stands)', 'f035': '0.35', 'f050': '0.50', 'f065': '0.65'}
print('| depth | cuff | span over box, thread left out | lowest line by the first, second row | where, px off the row | under 0.95 over, W | on the row\'s line | hem\'s side, 2 and 3 px off | far side |')
print('|---|---|---|---|---|---|---|---|---|')
for s in ('as_it_stands', 'f035', 'f050', 'f065'):
    for c in ('right', 'left'):
        r = rows[(s, c)]; j = ', '.join
        print('| %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (name[s], c, r['tlo'], j(r['low']), j(r['at']), j(r['wid']), j(r['line']), j(r['hem']), j(r['far'])))
print()
print('| depth | cuff | the tool\'s span over box (thread and all) | (T1)\'s own measure by the box | thread over cloth, thread left out: box, span | the cuff\'s median, steps of 255 | rim over the cuff = steps | last 3 px over the cuff = steps |')
print('|---|---|---|---|---|---|---|---|')
for s in ('as_it_stands', 'f035', 'f050', 'f065'):
    for c in ('right', 'left'):
        r = rows[(s, c)]
        print('| %s | %s | %s | %s | %s, %s | %s | %s = %s | %s = %s |' % (name[s], c, r['ctl'], r['t1'], r['tb'], r['ts'], r['cuff'], r['rim'], r['rims'], r['l3'], r['l3s']))
