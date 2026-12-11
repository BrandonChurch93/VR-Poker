# link_dups.py [go]: stills of 5 MB or more (whole frames; the small colour pictures that are fed are left alone) under /tmp/wp that are byte for byte the same (sha256) as another: one copy of each is kept and
# made read-only; each other copy becomes a link to it, so every path still reads the same bytes. Without "go" it prints the plan and
# touches nothing. With "go": each path's sha256 is taken before and after; a path whose bytes would differ is left as it is.
# Kept copy by order: thr2/of_*, st_833/, thr2/op_rough_1500/before, rib/st/, st_thr/, st400/, then the first by name.
import os, sys, hashlib, collections
go = len(sys.argv) > 1 and sys.argv[1] == 'go'
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
H = collections.defaultdict(list)
for r, d, fs in os.walk('/tmp/wp'):
    for f in sorted(fs):
        p = os.path.join(r, f)
        if f.endswith('.png') and not os.path.islink(p) and os.path.isfile(p) and os.path.getsize(p) >= 5000000: H[(os.path.getsize(p), sha(p))].append(p)
pref = ['/tmp/wp/thr2/of_', '/tmp/wp/st_833/', '/tmp/wp/thr2/op_rough_1500/before', '/tmp/wp/rib/st/', '/tmp/wp/st_thr/', '/tmp/wp/st400/']
freed = 0; n = 0; bad = 0
for (size, h), v in sorted(H.items(), key=lambda kv: -kv[0][0] * (len(kv[1]) - 1)):
    if len(v) < 2: continue
    v = sorted(v); keep = next((p for pre in pref for p in v if p.startswith(pre)), v[0])
    print('KEEP %s (%s, %.1f MB), read-only; links: %d' % (keep.replace('/tmp/wp/', ''), h[:12], size / 1048576, len(v) - 1))
    if go: os.chmod(keep, 0o444)
    for p in v:
        if p == keep: continue
        if go:
            assert sha(p) == h and sha(keep) == h
            os.remove(p); os.symlink(keep, p)
            if sha(p) != h: bad += 1; print('   DIFFERS AFTER: %s' % p)
        print('   link %s' % p.replace('/tmp/wp/', '')); freed += size; n += 1
print('%s: %d paths linked to %d kept stills; %.0f MB of bytes held more than once %s; paths whose bytes differ after: %d' % ('DONE' if go else 'PLAN, nothing touched', n, sum(1 for v in H.values() if len(v) > 1), freed / 1048576, 'freed' if go else 'would be freed', bad))
