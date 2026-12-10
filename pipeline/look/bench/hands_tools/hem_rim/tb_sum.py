# tb_sum.py: from hemtab.py's and lum.py's tables of parts6.mjs on both tiers (t6_rough.txt, t6_film.txt, t6l_rough.txt, t6l_film.txt; hb6.sh wrote them as tb_ and tbl_, renamed): per part,
# the rim over the cuff on each tier, the tiers' gap (rough less film) and how far the gap moved from the frame as it stands; the cuff's own luma.
import re
def rd(f, key):
    D = {}
    for l in open(f):
        n = l.split('|')[0].strip(); m = re.search(key + r' ([0-9., ]+)', l); D[n] = [float(v) for v in m.group(1).replace(';', '').split(',') if v.strip()][:4]
    return D
R, F = rd('t6_rough.txt', 'rim'), rd('t6_film.txt', 'rim'); CR, CF = rd('t6l_rough.txt', 'cuff'), rd('t6l_film.txt', 'cuff'); g0 = [a - b for a, b in zip(R['as_it_stands'], F['as_it_stands'])]
f3 = lambda v: ', '.join('%.3f' % x for x in v); f1 = lambda v: ', '.join('%.1f' % x for x in v)
print('part off | rim rough | rim film | gap | gap less the standing gap | cuff rough | cuff film')
for n in ['as_it_stands', 'ao', 'bend', 'roughmap', 'metal', 'env', 'after_all_back']:
    g = [a - b for a, b in zip(R[n], F[n])]; print('%s | %s | %s | %s | %s | %s | %s' % (n, f3(R[n]), f3(F[n]), f3(g), ', '.join('%+.3f' % (a - b) for a, b in zip(g, g0)), f1(CR[n]), f1(CF[n])))
