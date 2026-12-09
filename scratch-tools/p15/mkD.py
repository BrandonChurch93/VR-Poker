import re
L = '/tmp/scratch/p15/'
O = '/tmp/scratch/p15/'
RD = "(globalThis as { __rd?: unknown[] }).__rd?.push({ site: %s, tick, at: %s, answer: %s });"
def rewrite(src, sub, n):
    def rw(m):
        p = m.group(1)
        for a, b in sub:
            if p == a or (a.endswith('/') and p.startswith(a)):
                return ' from "%s"' % (b + p[len(a):] if a.endswith('/') else b)
        return ' from "%s"' % p
    out, k = re.subn(r' from "([^"]+)"', rw, src)
    assert k == n, (k, n)
    assert ' from "../../' not in out and ' from "./' not in out.replace(' from "./zz.', ''), out[:0]
    return out
def after(out, line, add):
    assert out.count(line) == 1, line[:60]
    ind = line[:len(line) - len(line.lstrip())]
    return out.replace(line, line + ind + add + "\n")
def one(out, a, b):
    assert out.count(a) == 1, a[:60]
    return out.replace(a, b)
s = open(L + 'donnie.man.ts').read()
o = rewrite(s, [('../../../', '../src/'), ('../../', '../src/scenes/'), ('../', '../src/scenes/donnie/'), ('./', '../src/scenes/donnie/built/')], 19)
o = after(o, "          paceWas = { before: faceOf(at, wasSip ? 0 : lookOffAt(sips, cameIn.before, SIP_RELEASE.Donnie)).shoulders.yaw, band: cameIn.band, sip: wasSip };\n", RD % ('"417"', 'at', 'paceWas.before'))
o = after(o, "      const before = faceOf(heldTick, sip || entered.step > 0 ? 0 : lookOffAt(sips, was, SIP_RELEASE.Donnie), paceWas).shoulders.yaw;\n", RD % ('"434"', 'heldTick', 'before'))
o = after(o, "      const before = faceOf(at, 0).shoulders.yaw;\n", RD % ('"472"', 'at', 'before'))
o = after(o, "      const before = faceOf(heldJoinTick, 0, walkPace).shoulders.yaw;\n", RD % ('"514"', 'heldJoinTick', 'before'))
o = after(o, "                yaw = known ? faceOf(walkTick, lookOffAt(sips, d, SIP_RELEASE.Donnie), walkPace).shoulders.yaw : faceOf(heldStartTick, lookOffAt(sips, d, SIP_RELEASE.Donnie)).shoulders.yaw;\n", RD % ('known ? "645 walk known" : "645 else"', 'known ? walkTick : heldStartTick', 'yaw'))
o = one(o, "    order.push(\"faceAt\");\n", "    (globalThis as { __pace?: unknown[] }).__pace?.push({ tick, yaw: face.shoulders.yaw, pace });\n    order.push(\"faceAt\");\n")
assert len(o.splitlines()) == len(s.splitlines()) + 6
open(O + 'zz.donniemanP.ts', 'w').write(o)
print('ok', len(o.splitlines()))
