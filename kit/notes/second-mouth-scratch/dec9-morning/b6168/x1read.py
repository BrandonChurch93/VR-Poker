import re
L = open('/tmp/r69/x1_m525.txt').read().split('\n')
line = [l for l in L if l.startswith('MEASURED: count of tooth px of the piece in every px column')][0]
m = re.search(r'in order: ([0-9 ]+)\. Lower edge y of the piece in every px column, in the same order: ([0-9 ]+)', line)
cnt = [int(v) for v in m.group(1).split()]
low = [int(v) for v in m.group(2).split()]
print('columns', len(cnt), len(low), 'sum', sum(cnt))
n = len(cnt); t = round(n / 10)
mid0 = (n - t) // 2
def mean(a): return sum(a) / len(a)
hl, hm, hr = mean(cnt[:t]), mean(cnt[mid0:mid0 + t]), mean(cnt[-t:])
print('tenth', t, 'heights left, middle, right: %.2f %.2f %.2f; over middle %.3f %.3f' % (hl, hm, hr, hl / hm, hr / hm))
# other middle starts, to see how far the middle moves
for s in (mid0 - 1, mid0 + 1):
    print('  middle from column', s, '%.2f' % mean(cnt[s:s + t]))
up = [l - c + 1 for l, c in zip(low, cnt)]
print('lower edge mean y: %.1f %.1f %.1f' % (mean(low[:t]), mean(low[mid0:mid0 + t]), mean(low[-t:])))
print('upper edge mean y (lower less count and 1; holds only where a column has no gap): %.1f %.1f %.1f' % (mean(up[:t]), mean(up[mid0:mid0 + t]), mean(up[-t:])))
print('left end: upper %.1f px under the middle, lower %.1f over; right end: upper %.1f under, lower %.1f over' % (
    mean(up[:t]) - mean(up[mid0:mid0 + t]), mean(low[mid0:mid0 + t]) - mean(low[:t]),
    mean(up[-t:]) - mean(up[mid0:mid0 + t]), mean(low[mid0:mid0 + t]) - mean(low[-t:])))
print('end columns', cnt[0], cnt[-1])
for i, l in enumerate(L):
    if 'UNSURE' in l[:40] or l.startswith('UNSURE'):
        print(i + 1, l[:900])
print('lines', len(L)); print([ (i+1, len(l)) for i, l in enumerate(L) if i >= 15])
