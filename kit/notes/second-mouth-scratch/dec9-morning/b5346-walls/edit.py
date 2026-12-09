# the tool's change (the knob) and the fit's one block; both asserted to apply once
import json,re
s=open('/tmp/s98/fit_mouth.base.py').read()
a='''        report["oneLight"] = {"toward": [round(float(x), 3) for x in to], "parts": ol.get("parts", {"5": 1.0}), "pointsTurned": turned}\n'''
assert s.count(a)==1
add=a+'''        # walls (B5346 (4), a trial's knob; absent, nothing changes): {"<part>": {"from": a, "to": b, "share": s}}. A point of the
        # named part whose OWN normal (before any turning) lies `a` or more across the head (|x| of the unit normal, the
        # head's frame at rest) is turned further toward the one light: from the part's own share at `a` to `s` at `b`
        # and beyond. Every other point keeps what the parts' shares gave it. Positions are not touched.
        walls_said = {}
        for prt, w in (ol.get("walls") or {}).items():
            sel = np.nonzero(pp == int(prt))[0]
            base_share = float(ol.get("parts", {"5": 1.0}).get(prt, 0.0))
            own = pn_own[sel] / np.maximum(np.linalg.norm(pn_own[sel], axis=1), 1e-12)[:, None]
            ramp = np.clip((np.abs(own[:, 0]) - float(w["from"])) / max(float(w["to"]) - float(w["from"]), 1e-9), 0.0, 1.0)
            hit = ramp > 0
            shr = (base_share + (float(w["share"]) - base_share) * ramp[hit])[:, None]
            v = (1 - shr) * pn_own[sel[hit]] + shr * to
            pn[sel[hit]] = v / np.maximum(np.linalg.norm(v, axis=1), 1e-12)[:, None]
            walls_said[prt] = {"from": float(w["from"]), "to": float(w["to"]), "share": float(w["share"]), "pointsOfPart": int(len(sel)), "pointsTurnedFurther": int(hit.sum()), "pointsAtFullShare": int((ramp >= 1).sum())}
        if walls_said:
            report["oneLight"]["walls"] = walls_said
'''
open('/tmp/s99/fit_mouth.py','w').write(s.replace(a,add))
f=open('/tmp/s98/fit.base.json').read(); d=json.loads(f)
i=f.index('"oneLight"'); j=f.index('"rough"', i); m=re.compile(r'"1":\s*0\.25\n   \}\n').search(f, j); assert m and m.start()-j<400
ins='   },\n   "walls": {\n    "1": {\n     "from": 0.6,\n     "to": 0.9,\n     "share": 0.75\n    }\n   }\n'
t=f[:m.start()]+m.group(0).replace('\n   }\n','\n')+ins+f[m.end():]; e=json.loads(t)
assert e['oneLight']['rough']['walls']=={"1":{"from":0.6,"to":0.9,"share":0.75}}; del e['oneLight']['rough']['walls']; assert e==d
open('/tmp/s99/fit.after.json','w').write(t)
print('edits made')
