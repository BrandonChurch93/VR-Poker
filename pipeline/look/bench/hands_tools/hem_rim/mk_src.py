# mk_src.py: the standing build_hands.py with two switches by env, for reads only (null: byte-same pictures)
s = open('/home/user/workspace/VR-Poker/pipeline/blender/hands/build_hands.py').read()
a = "    fray_mask = np.clip(fray_mask * 0.44, 0.0, 0.48)[..., None]\n    denim_lin = denim_lin * (1.0 - fray_mask) + fray_col[None, None, :] * fray_mask\n"
assert s.count(a) == 1
b = a + ('    _hl = os.environ.get("HANDS_HEM_LIP", "")   # reads only: "v:mix,v:mix,..." a pale lip, straight lines between the knots, nothing outside them\n'
         '    if _hl:\n'
         '        _kv = [float(p.split(":")[0]) for p in _hl.split(",")]; _km = [float(p.split(":")[1]) for p in _hl.split(",")]\n'
         '        hem_lip = np.interp(vv, _kv, _km, left=0.0, right=0.0)[..., None]\n'
         '        denim_lin = denim_lin * (1.0 - hem_lip) + fray_col[None, None, :] * hem_lip\n')
s = s.replace(a, b)
c = "        + np.exp(-((vv - 0.189) / 0.0036) ** 2) * HEM_RIM_EVEN\n"
assert s.count(c) == 1
s = s.replace(c, '        + np.exp(-((vv - float(os.environ.get("HANDS_HEM_RIM_V", "0.189"))) / float(os.environ.get("HANDS_HEM_RIM_W", "0.0036"))) ** 2) * float(os.environ.get("HANDS_HEM_RIM", HEM_RIM_EVEN))\n')
open('/tmp/wp/hemr/hem_build.py', 'w').write(s)
for nm, val in (('HEM_SHADE_W', '0.0045'), ('HEM_SHADE_MIX', '0.90'), ('HEM_SHADE_OF', '0.60'), ('HEM_SHADE_V', '0.1968'), ('HEM_SHADE_W_UP', '0.0012')):
    import re
    pat = re.compile(r'^%s = %s( +#.*)?$' % (nm, re.escape(val)), re.M); assert len(pat.findall(s)) == 1, nm
    s = pat.sub(lambda m: '%s = float(os.environ.get("HANDS_%s", "%s"))%s' % (nm, nm, val, m.group(1) or ''), s)
open('/tmp/wp/hemr/hem_build.py', 'w').write(s)
