#!/usr/bin/env python3
"""find6_b7511.py (B7511 (6); WORDS2_b7511.md pushed with it; pushed before it runs; run ONCE; by file; no page; changes nothing). (A) the head's program on rough (b7493's pushed print)
beside film (b7511's pushed print), field by field. (B) the pair's files under src by git grep / git show in the scratch clone: the words of tier, tone, shadow. It names no cause."""
import json, os, re, subprocess, time
t0 = time.time(); HERE = os.path.dirname(os.path.abspath(__file__)); C = '/dev/shm/c79'; P = '0743e0b4e5e8990add0835022de9bcdd1b7c9ec5'
env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
def git(*a):
    r = subprocess.run(['git', '-C', C] + list(a), capture_output=True, text=True, env=env); return r.returncode, r.stdout.split('\n')[:-1] if r.stdout else []
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
print("==== (A) THE HEAD'S PROGRAM, ROUGH BESIDE FILM (my two pushed prints)")
R = json.load(open(os.path.join(HERE, '..', 'b7493', 'out', 'print_rough.json'))); F = json.load(open(os.path.join(HERE, 'out', 'print_film.json')))
rc, fc = R['cells'][0], F['cells'][0]; rm, fm = rc['program']['materials'][0], fc['program']['materials'][0]
print(f"cells read: rough '{rc['key']}' (still {rc['sha256'][:16]}), film '{fc['key']}' (still {fc['sha256'][:16]})")
for k in ['headFeltTagMs', 'rendererHanded', 'materialsOfTheHead']: print(f"  {k}: rough {rc['program'].get(k)} | film {fc['program'].get(k)}")
for k in ['name', 'type', 'version', 'ownKey', 'keyLetters', 'keyNamesHeadSkinV3Vince', 'ownCompile']: print(f"  material.{k}: rough {rm.get(k)} | film {fm.get(k)}")
rp, fp = rm['program'], fm['program']
if isinstance(rp, dict) and isinstance(fp, dict):
    for k in sorted(set(rp) | set(fp)): print(f"  program.{k}: rough {rp.get(k)} | film {fp.get(k)}{'' if rp.get(k) == fp.get(k) else '   <- differs'}")
else: print(f"  program: rough {rp} | film {fp}")
for k in ['mesh', 'headMeshesUnderTheMount', 'skinned', 'shapes', 'points', 'material']: print(f"  head.{k}: rough {R['head'].get(k)} | film {F['head'].get(k)}")
print(f"  rows a part: rough {R['setup']['rowsAPart']} | film {F['setup']['rowsAPart']}")
print(f"  triangles of the head: rough {R['setup'].get('trianglesOfTheHead')} | film {F['setup'].get('trianglesOfTheHead')}; aim: rough {R['setup']['aim']} | film {F['setup']['aim']}")
print(f"  at the frame: rough tier {R['at']['tier']}, sceneTier {R['at']['sceneTier']}, assets {R['at']['assets']} | film tier {F['at']['tier']}, sceneTier {F['at']['sceneTier']}, assets {F['at']['assets']}")
print(f"  weights that differ: {sorted(k for k in set(rc['weights']) | set(fc['weights']) if rc['weights'].get(k) != fc['weights'].get(k))} (of {len(rc['weights'])} rough, {len(fc['weights'])} film)")
print(f"  seconds of the page: rough {R['seconds']} | film {F['seconds']}")
g1 = isinstance(rp, dict) and isinstance(fp, dict) and rp.get('fragmentLetters') != fp.get('fragmentLetters')
print("==== (B) THE PAIR'S FILES UNDER src (git grep on the pair in the scratch clone)")
e, head = git('rev-parse', '--short=8', 'HEAD'); print(f"the clone's work tree: HEAD {head[0] if head else '?'} (not the pair; the pair is read by number {P[:8]})")
def grep(label, pat, cap=40, cut=230, keep=None, flags=()):
    e, out = git('grep', '-n', '-E', *flags, pat, P, '--', 'src'); out = [l[len(P) + 1:] for l in out]; allc = len(out)
    if keep: out = [l for l in out if re.search(keep, l)]
    files = sorted(set(l.split(':')[0] for l in out))
    print(f"-- {label}: {allc} lines under src" + (f"; {len(out)} of them also hold /{keep}/" if keep else '') + f"; files {len(files)}: {', '.join(files[:14])}{' ...' if len(files) > 14 else ''}")
    for l in out[:cap]: print('     ' + l[:cut])
    if len(out) > cap: print(f"     ... {len(out) - cap} more, not printed")
    return allc, out
n3, _ = grep('a test of equal or not equal to film or rough', r'''[!=]==? ?["'`](film|rough)["'`]''', cap=70)
n4, _ = grep('toneMapping', r'toneMapping', cap=30)
grep('exposure, colour space', r'toneMappingExposure|outputColorSpace|ColorManagement|exposure', cap=25)
grep('shadow words that also hold a tier word', r'shadowMap|castShadow|receiveShadow|shadow\.', cap=30, keep=r'(?i)film|rough|tier')
grep('env, samples, passes that also hold a tier word', r'envMapIntensity|environment|PMREM|samples|antialias|Composer|Pass\(|bloom|pixelRatio|accumulat', cap=30, keep=r'(?i)film|rough|tier')
e, L = git('show', f'{P}:src/world/lights.ts'); hit = [(i + 1, l) for i, l in enumerate(L) if re.search(r'(?i)film|rough|tier', l)]
print(f"-- src/world/lights.ts on the pair: {len(L)} lines; lines that hold film, rough or tier: {len(hit)}; of them in 1300 to 1510 (the head's block): {sum(1 for n, _ in hit if 1300 <= n <= 1510)}")
for n, l in hit[:90]: print(f"     {n}: {l.strip()[:200]}")
if len(hit) > 90: print(f"     ... {len(hit) - 90} more, not printed")
print("-- src/world/lights.ts 1484 to 1504 on the pair (the multiply and what follows it in the block):")
for n in range(1484, 1505): print(f"     {n}: {L[n - 1][:260]}")
print("==== THE ROWS OF THE FORECAST")
row('G1', g1, "the fragment's letters differ between the tiers", f"rough {rp.get('fragmentLetters') if isinstance(rp, dict) else rp} | film {fp.get('fragmentLetters') if isinstance(fp, dict) else fp}")
row('G2', 5 <= len(hit) <= 150, 'lines of lights.ts that hold film, rough or tier: 40 (5 to 150)', len(hit))
row('G3', 5 <= n3 <= 120, 'lines under src with a test of film or rough: 30 (5 to 120)', n3)
row('G4', 1 <= n4 <= 30, 'lines under src that hold toneMapping: 6 (1 to 30)', n4)
print(f"seconds {time.time() - t0:.1f}")
