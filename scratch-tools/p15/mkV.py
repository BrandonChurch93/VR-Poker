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
s = open(L + 'vince.man.ts').read()
o = rewrite(s, [('../../../', '../src/'), ('../../', '../src/scenes/'), ('../', '../src/scenes/vince/'), ('./', '../src/scenes/vince/built/')], s.count(' from "'))
o = after(o, "            paceWas = { before: faceOf(at, wasSip ? 0 : lookOffsAt(sips, cameIn.before, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince), heldWas).shoulders.yaw, band: cameIn.band, sip: wasSip };\n", RD % ('"461"', 'at', 'paceWas.before'))
o = after(o, "        const before = faceOf(heldTick, sip || entered.step > 0 ? 0 : lookOffsAt(sips, was, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince), heldNow ?? heldWas, paceWas).shoulders.yaw;\n", RD % ('"476"', 'heldTick', 'before'))
o = after(o, "        const before = faceOf(at, 0, heldWas).shoulders.yaw;\n", RD % ('"522"', 'at', 'before'))
o = after(o, "        const before = faceOf(heldJoinTick, 0, heldWalk, walkPace).shoulders.yaw;\n", RD % ('"555"', 'heldJoinTick', 'before'))
a = "            return faceOf(walkTick, lookOffsAt(sips, d, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince), heldWalk, walkPace).shoulders.yaw;\n"
o = one(o, a, "            const __y = faceOf(walkTick, lookOffsAt(sips, d, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince), heldWalk, walkPace).shoulders.yaw;\n            " + RD % ('"624 walk known"', 'walkTick', '__y') + "\n            return __y;\n")
a = "          return faceOf(heldStartTick, lookOffsAt(sips, d, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince)).shoulders.yaw;\n"
o = one(o, a, "          const __z = faceOf(heldStartTick, lookOffsAt(sips, d, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince)).shoulders.yaw;\n          " + RD % ('"637 else"', 'heldStartTick', '__z') + "\n          return __z;\n")
o = one(o, "      order.push(\"faceAt\");\n", "      (globalThis as { __pace?: unknown[] }).__pace?.push({ tick, yaw: face.shoulders.yaw, pace });\n      order.push(\"faceAt\");\n")
assert len(o.splitlines()) == len(s.splitlines()) + 9
open(O + 'zz.vincemanP.ts', 'w').write(o)
print('ok', len(o.splitlines()))
