#!/bin/bash
# film_reread_aim_and_nose_corner.sh: two of the eyes' page readings read again on this folder's FILM head file alone, the rough
# entries left as they stand (the rough head file is the one they were read on): eye_aim.py --glb --record (the gl still at 26.3)
# laid into eye_aim_on_the_page.json's tiers.film, and nose_corner_dark_px.py on the film's four gl stills laid into
# nose_corner_near_black_px_on_the_page.json's heads named.film. E: the stills, M: the marked copies' reports, O: logs.
# Says for each how many leaves differ from the entry as it stood, the sha256 and checkout leaves counted apart.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; cd $D || exit 1; E=${EDIR:-/tmp/rr/e}; M=${MDIR:-/tmp/rr/m}; O=${ODIR:-/tmp/rr/o4}; mkdir -p $O
python3 -B eye_aim.py --glb donnie-head.film.glb --record $E/n26gl.film.png.record.json --report $O/aim.film.json > $O/aim.film.log 2>&1 || { echo "eye_aim exit $?"; exit 1; }
python3 -B nose_corner_dark_px.py --stills named.film:13.3=$E/n13gl.film.png,named.film:26.3=$E/n26gl.film.png --marked named.film:13.3=$E/wb13gl.film.png,named.film:26.3=$E/wb26gl.film.png --mark-report named.film=$M/wb.film.json --out $O/nose_corner.json > $O/nose.log 2>&1 || { echo "nose corner exit $?"; exit 1; }
python3 -B - "$O" "${SAYS:-}" <<'PY'
import json, sys
O, says = sys.argv[1], sys.argv[2]
def leaves(x, p=''):
    if isinstance(x, dict): return {q: v for k in x for q, v in leaves(x[k], p + '/' + k).items()}
    if isinstance(x, list): return {q: v for i, y in enumerate(x) for q, v in leaves(y, p + '/%d' % i).items()}
    return {p: x}
def told(name, was, now):
    a, b = leaves(was), leaves(now); d = [k for k in sorted(set(a) | set(b)) if a.get(k) != b.get(k)]; names = [k for k in d if 'sha256' in k.lower() or 'checkout' in k.lower() or k.endswith('/commit') or 'parents' in k]
    print(name, 'leaves', len(b), 'differ', len(d), 'of them sha256 or checkout', len(names), 'others:', [(k, a.get(k), b.get(k)) for k in d if k not in names][:12])
p = 'eye_aim_on_the_page.json'; d = json.load(open(p)); n = json.load(open(O + '/aim.film.json')); told('eye_aim film', d['tiers']['film'], n); d['tiers']['film'] = n
d['readAgain'] = (d.get('readAgain', '') + ' ' + says).strip(); json.dump(d, open(p, 'w'), indent=1)
p = 'nose_corner_near_black_px_on_the_page.json'; d = json.load(open(p)); n = json.load(open(O + '/nose_corner.json'))['heads']['named.film']; told('nose corner film', d['heads']['named.film'], n); d['heads']['named.film'] = n
d['readAgain'] = (d.get('readAgain', '') + ' ' + says).strip(); json.dump(d, open(p, 'w'), indent=1)
PY
rm -rf __pycache__
