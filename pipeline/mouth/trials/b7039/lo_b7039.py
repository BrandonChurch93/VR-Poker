#!/usr/bin/env python3
# lo_b7039.py (B7039 (2); WORDS2_b7039.md pushed first; pushed before it runs). By file, no page: C7's pushed print alone.
import json, re, math, hashlib
P = "/home/user/workspace/VR-Poker/pipeline/mouth/trials/b7019/out/print.json"; raw = open(P, "rb").read(); d = json.loads(raw)
dr = d["w6"][0]["withRead"]["out"]["draws"][0]; U = {u["name"]: u.get("value") for u in dr["uniforms"]}
print(f"the print: sha256 {hashlib.sha256(raw).hexdigest()[:16]}; the draw: material {dr['material']['name']} ({dr['material']['type']}), defines {dr['material']['defines']}; uniforms {len(U)}")
def v3(x):
    if isinstance(x, dict): x = [x.get(k) for k in (("r", "g", "b") if "r" in x else ("x", "y", "z"))]
    return [float(t) for t in x[:3]] if isinstance(x, (list, tuple)) and len(x) >= 3 and all(isinstance(t, (int, float)) for t in x[:3]) else None
pat = re.compile(r"light|ambient|probe|env|tone|exposure|^diffuse$|emissive|aoMap|opacity|fog|HeadFelt|roughness$|metalness$|map$", re.I)
skip = re.compile(r"Matrix|shadowMap\b|morph|spotLightMap", re.I)
for k, v in U.items():
    if pat.search(k) and not skip.search(k): print(f"  {k} = {json.dumps(v)[:170]}")
lo = [0.0, 0.0, 0.0]; n = 0
for i in range(8):
    s, g = v3(U.get(f"hemisphereLights[{i}].skyColor")), v3(U.get(f"hemisphereLights[{i}].groundColor"))
    if s is None or g is None: continue
    n += 1; lo = [lo[c] + min(s[c], g[c]) for c in range(3)]; print(f"hemisphere light {i}: sky {s}, ground {g}, the lesser {[min(s[c], g[c]) for c in range(3)]}")
amb = v3(U.get("ambientLightColor")) or [0.0] * 3; em = v3(U.get("emissive")) or [0.0] * 3; probe = [v3(U.get(f"lightProbe[{i}]")) for i in range(9)]; probe0 = probe[0] or [0.0] * 3
lo = [lo[c] + amb[c] for c in range(3)]; dif = v3(U.get("diffuse")) or [1.0] * 3; col5 = [10 / 255, 2 / 255, 2 / 255]
out = [0.11 * dif[c] * col5[c] / math.pi * lo[c] + em[c] for c in range(3)]; srgb = lambda x: 12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055
lev = [255 * srgb(x) for x in out]
print(f"hemisphere lights read {n}; ambient {amb}; emissive {em}; probe terms above 0: {sum(1 for p in probe if p and any(abs(t) > 0 for t in p))} of {sum(1 for p in probe if p)} read")
print(f"the least light on a point with no lamp reaching it (shadowed or turned away), linear: [{lo[0]:.6f}, {lo[1]:.6f}, {lo[2]:.6f}]")
print(f"times part 5's colour {[round(c, 4) for c in col5]} over pi, times 0.11: linear [{out[0]:.3e}, {out[1]:.3e}, {out[2]:.3e}]; as 8-bit levels under the plain sRGB curve: [{lev[0]:.4f}, {lev[1]:.4f}, {lev[2]:.4f}]; half a level stands at linear {0.5 / 255 / 12.92:.3e}")
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
row("L1", max(lev) < 0.5, "the least by the files is under half a level of 8 bit in each channel, so [0, 0, 0] can be given", f"greatest channel {max(lev):.4f} of a level")
row("L2", not any(em) and not any(amb) and not any(p and any(abs(t) > 0 for t in p) for p in probe), "no emissive, ambient or probe term above 0 stands in the print", f"emissive {em}; ambient {amb}; probe as above")
