# row_own_tab.py: a table from row_own.py's print (no picture opened). For each row read at its own top: luma at the top over the cuff, red
# less blue at the top, the same less the cloth's over the cuff's luma (so a dim and a bright picture can be set side by side), the lesser of
# its two sides and how far off it lies; the ranges for the copies' eight rows, for ours' eight on the hem's walk and for ours' eight on
# their own line.
import re, sys
rows = {'copies, at the top': [], "ours on the hem's walk, at the top": [], 'ours on the own line, as laid': [], 'ours on the own line, slid': []}; cuff = None; name = ''
for l in open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/wp/thr2/t_row_own.txt'):
    m = re.match(r'(\S.*), middle \(cuff luma ([\d.]+)', l)
    if m: name, cuff = m.group(1), float(m.group(2)); continue
    m = re.search(r'(\d+) px \| top ([\d.]+), red less blue\s+([+-]?\d+) \| hem side least ([\d.]+) at ([\d.]+) W off \| far side least ([\d.]+) at ([\d.]+) W off \| by columns:\s*([+-]?\d+),\s*([+-]?\d+),\s*([+-]?\d+); the cloth\s+([+-]?\d+)', l)
    if not m or 'control at' in l: continue
    px, top, rb, hs, ho, fs, fo, c10, c50, c90, cl = [float(x) for x in m.groups()]
    k = ('copies, at the top' if not name.startswith('ours') else "ours on the hem's walk, at the top") if 'the same at' in l else ('ours on the own line, as laid' if 'as laid' in l else 'ours on the own line, slid')
    rows[k].append(dict(px=px, top=top, rb=rb, rel=(rb - cl) / cuff, side=min(hs, fs), off=ho if hs <= fs else fo, c10=c10 - cl, c50=c50 - cl, c90=c90 - cl, relc=(c50 - cl) / cuff, name=name))
rg = lambda v, f: (f + ' to ' + f) % (min(v), max(v))
for k, R in rows.items():
    g = lambda key: [r[key] for r in R]
    print('%-36s %d rows | top %s | red less blue %s | the same less the cloth, over the cuff %s | lesser side %s, %s W off | by columns less the cloth: 10th %s, 50th %s, 90th %s; the 50th over the cuff %s' % (k, len(R), rg(g('top'), '%.2f'), rg(g('rb'), '%+.0f'), rg(g('rel'), '%.2f'), rg(g('side'), '%.2f'), rg(g('off'), '%.3f'), rg(g('c10'), '%+.0f'), rg(g('c50'), '%+.0f'), rg(g('c90'), '%+.0f'), rg(g('relc'), '%.2f')))
    print('     lesser side, row by row: ' + ', '.join('%.2f' % r['side'] for r in R) + ' | top: ' + ', '.join('%.2f' % r['top'] for r in R) + ' | px: ' + ', '.join('%d' % r['px'] for r in R))
