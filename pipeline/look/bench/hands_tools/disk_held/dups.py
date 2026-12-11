# dups.py: which stills under /tmp/wp are byte for byte the same as another (sha256), by folder. Reads files, opens no picture, removes nothing.
import os, hashlib, collections
H = collections.defaultdict(list); tot = 0
for r, d, fs in os.walk('/tmp/wp'):
    for f in fs:
        if f.endswith('.png'):
            p = os.path.join(r, f)
            if os.path.islink(p) or not os.path.isfile(p): continue
            s = os.path.getsize(p)
            if s < 1000000: continue
            tot += s; H[(s, hashlib.sha256(open(p, 'rb').read()).hexdigest())].append(p)
extra = sum(k[0] * (len(v) - 1) for k, v in H.items()); print('stills of 1 MB or more: %d files, %.0f MB; distinct by bytes: %d; bytes held more than once: %.0f MB in %d files' % (sum(len(v) for v in H.values()), tot / 1048576, len(H), extra / 1048576, sum(len(v) - 1 for v in H.values())))
for k, v in sorted(H.items(), key=lambda kv: -kv[0][0] * (len(kv[1]) - 1)):
    if len(v) > 1: print('%d x %.1f MB %s: %s' % (len(v), k[0] / 1048576, k[1][:8], ' '.join(sorted(x.replace('/tmp/wp/', '') for x in v))))
