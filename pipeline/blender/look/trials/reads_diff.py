"""What moved between two reads files (the same script, two heads): every line that differs, by read. A work file.
   python3 pipeline/blender/look/trials/reads_diff.py <reads A> <reads B>"""
import sys, json
A, B = [open(p).read().split('\n') for p in sys.argv[1:3]]
print('lines: %d and %d' % (len(A), len(B)))
if len(A) != len(B): print('THE FILES DIFFER IN LENGTH: compare by hand'); sys.exit(1)
read = ''; n = 0; per = {}
for a, b in zip(A, B):
    if a.startswith('== ') or a.startswith('-- '): read = a
    if a == b: continue
    n += 1; per[read] = per.get(read, 0) + 1
    if a.startswith('{'):
        ja, jb = json.loads(a), json.loads(b); nm = ja.get('shape') or ja.get('name') or ja.get('mix') or ''
        d = {k: (ja[k], jb.get(k)) for k in ja if ja[k] != jb.get(k)}
        print('%s | %s | %s' % (read, nm, '; '.join('%s %s -> %s' % (k, v[0], v[1]) for k, v in d.items())))
    else:
        print('%s\n   A: %s\n   B: %s' % (read, a[:230], b[:230]))
print('lines that differ: %d' % n, per)
