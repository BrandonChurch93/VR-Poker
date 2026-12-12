# B6619 (4): three's own programs (cacheKey, usedTimes, living or not) at the press (the lobby) and at the end of turns 0 to 6, and the lights of each scene.
# The key's fields are named from three's own file (WebGLPrograms.js getProgramCacheKey: shaderID, the defines by pairs, then getProgramCacheKeyParameters
# in order, then two bit masks, the output colour space, the custom key). The names are STATED by that reading; the values are MEASURED.
import json,re,sys
tag=sys.argv[1]; d=json.load(open(f'/dev/shm/b6547/a13_{tag}.keys.json')); keys=d['keys']; S=d['snaps']
src=open('/home/user/workspace/VR-Poker/node_modules/three/src/renderers/webgl/WebGLPrograms.js').read()
body=src[src.index('function getProgramCacheKeyParameters'):src.index('function getProgramCacheKeyBooleans')]
names=re.findall(r'array\.push\( parameters\.(\w+) \)',body)
def fname(k,i,n):
    tail=['mask1','mask2','rendererOutputColorSpace','customProgramCacheKey']
    if i==0: return 'shaderID'
    if i>=n-4: return tail[i-(n-4)]
    nd=n-1-len(names)-4  # fields of defines (pairs)
    if i<=nd: return f'define[{i-1}]'
    return names[i-1-nd]
print(f"hook error: {d['err']}; three programs caught {len(keys)}; scenes caught {d['scenes']}; snapshots: {' '.join(S.keys())}; key parameters named from the file: {len(names)}")
order=['press']+[f'turn{i}' for i in range(7) if f'turn{i}' in S]
for s in order:
    P=S[s]['progs']; al=[p for p in P if p['alive']]
    print(f"{s:6} at {S[s]['t']:,.1f} ms (page clock), turn {S[s]['turn']}: programs caught {len(P)}, living {len(al)}, dead {len(P)-len(al)}; sum of usedTimes of the living {sum(p['used'] for p in al)}; named MeshDepthMaterial {sum(1 for p in P if p['name']=='MeshDepthMaterial')} (living {sum(1 for p in al if p['name']=='MeshDepthMaterial')})")
n0=len(S['press']['progs']); last=S[order[-1]]['progs']
print(f"PROGRAMS MADE AFTER THE PRESS: {len(last)-n0}")
for j in range(n0,len(last)):
    p=last[j]; first=next(s for s in order if len(S[s]['progs'])>j)
    print(f"  three id {p['id']} name {p['name']} first seen in snapshot {first}; text key {p['textKey']} marks [{p['marks']}]; three key {len(keys[j])} chars, {len(keys[j].split(','))} fields")
    same=[i for i in range(n0) if S['press']['progs'][i]['textKey']==p['textKey'] and p['textKey']]
    cand=same or [i for i in range(n0) if S['press']['progs'][i]['name']==p['name']]
    kb=keys[j].split(',')
    for i in cand:
        ka=keys[i].split(','); q=S['press']['progs'][i]; q1=S[first]['progs'][i]; ql=last[i]
        if len(ka)!=len(kb): print(f"    against id {q['id']} ({'same text key' if i in same else 'same name'}): {len(ka)} fields against {len(kb)}"); continue
        df=[(x,ka[x],kb[x]) for x in range(len(ka)) if ka[x]!=kb[x]]
        print(f"    against id {q['id']} ({'SAME TEXT KEY' if i in same else 'same name, other text'}; marks [{q['marks']}]): at the press living {q['alive']} usedTimes {q['used']}; in {first} living {q1['alive']} usedTimes {q1['used']}; at the last snapshot living {ql['alive']} usedTimes {ql['used']}; this new one usedTimes {p['used']}")
        print(f"      fields that differ: {len(df)} of {len(ka)}: "+'; '.join(f"{fname(keys[j],x,len(ka))} [{x}] {a} -> {b}" for x,a,b in df[:14]))
print("THE COUNTS IN THE KEYS (the fields num*Lights*, num*Shadows*, shadowMapType), every program by when it was made:")
import collections
def val(f,nm):
    # anchored on the first parameter of the list (precision, 'highp' or 'mediump' or 'lowp'): defines before it and a custom key after it do not shift it
    for i,x in enumerate(f[:12]):
        if x in ('highp','mediump','lowp'): return f[i+names.index(nm)]
    return '?'
for nm in ['numDirLights','numPointLights','numSpotLights','numHemiLights','numDirLightShadows','numPointLightShadows','numSpotLightShadows','shadowMapType']:
    b=collections.Counter(); a=collections.Counter()
    for j,k in enumerate(keys): (b if j<n0 else a)[val(k.split(','),nm)]+=1
    print(f"  {nm:22} programs made before the press {dict(b)}   after {dict(a)}")
print("PROGRAMS KEYED WITH NO LIGHT AT ALL (numPointLights, numSpotLights, numHemiLights all 0), by three id, with the frame each was made on:")
for j,k in enumerate(keys):
    f=k.split(',')
    if [val(f,n) for n in ('numPointLights','numSpotLights','numHemiLights')]==['0','0','0']:
        q=last[j]; print(f"  id {q['id']} made on frame {d['made'][j]['frame']} at {d['made'][j]['at']:,.1f} ms; shaderID/first field {f[0][:22]}; text key {q['textKey']} [{q['marks']}]; usedTimes {q['used']}")
dp=[j for j in range(len(last)) if last[j]['marks'] and 'USE_SHADOWMAP OPAQUE' in last[j]['marks'] and keys[j].split(',')[0]=='depth']
print("EVERY PROGRAM WHOSE THREE KEY BEGINS 'depth': "+'; '.join(f"id {last[j]['id']} frame {d['made'][j]['frame']} [{last[j]['marks']}] point/spot/hemi/spotShadows {'/'.join(val(keys[j].split(','),n) for n in ('numPointLights','numSpotLights','numHemiLights','numSpotLightShadows'))}" for j in [j for j in range(len(last)) if keys[j].split(',')[0]=='depth']))
print(f"frames: the press was on frame {d['framesAtPress']}")
print("THE LIGHTS OF EACH SCENE (walked as three walks them; a light under a hidden parent is 'hidden'):")
for s in order:
    for n,c in enumerate(S[s]['lights']):
        if c['all']+c['hidden']==0: continue
        kinds={k:v for k,v in c.items() if k not in ('all','cast','lit','hidden','list','children')}
        print(f"  {s:6} scene {n} ({c['children']} children): lights counted {c['all']}, with castShadow {c['cast']}, with strength over 0 {c['lit']}, hidden {c['hidden']}; {kinds}")
for s in ['press','turn1']:
    if s in S:
        for n,c in enumerate(S[s]['lights']):
            if c['all']+c['hidden']: print(f"  LIST {s} scene {n} (kind, name, strength, castShadow, counted): "+' '.join(f"({k},{nm or '-'},{st:.3g},{'cast' if cs else 'no'},{'y' if v else 'hid'})" for k,nm,st,cs,v in c['list'][:40]))
