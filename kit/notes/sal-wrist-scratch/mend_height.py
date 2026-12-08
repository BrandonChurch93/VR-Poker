# The mend named in Report 167 (B3926, "pull in the pot"): in sip.ts's measurePen of clearRightStandingProps a
# point's height is placed first; outside the boxes' union by height, the point is left and its x and z are
# not placed. COUNT=1 also lays the count read by the row (heightLeft in posedcheck.ts must exist).
import os
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
i0=s.index('      const measurePen = (anyIn = false): number => {\n'); i1=s.index('      const initPen = measurePen();\n')
body=s[i0:i1]
old_head='            let wx = 0, wy = 0, wz = 0;\n'
blocks=''
for i in range(4):
    off='' if i==0 else ' + %d'%i
    blocks+='''            const w%d = wts[k4%s]!;
            if (w%d > 0) {
              const o = jOff[k4%s]!;
              wx += w%d * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wy += w%d * (wm[o + 1]! * px + wm[o + 5]! * py + wm[o + 9]! * pz + wm[o + 13]!);
              wz += w%d * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
'''%(i,off,i,off,i,i,i)
old=old_head+blocks+'            if (wx < minX || wx > maxX || wy < minY || wy > maxY || wz < minZ || wz > maxZ) continue;\n'
assert body.count(old)==1
count = os.environ.get('COUNT')=='1'
new='''            // His height first (the lead's B3926; the print of Report 167: on the ticks of "pull in the pot" in
            // seed 2's dearest 1,000, film, 57,805 points a draw were placed whole and 64.9% of them were outside
            // the boxes by their height alone). The same sums in the same order as before, so every number read
            // below is the number it was; a point outside by its height is left with its x and z not placed.
            let wy = 0;
'''
for i in range(4):
    off='' if i==0 else ' + %d'%i
    new+='''            const w%d = wts[k4%s]!;
            if (w%d > 0) wy += w%d * (wm[jOff[k4%s]! + 1]! * px + wm[jOff[k4%s]! + 5]! * py + wm[jOff[k4%s]! + 9]! * pz + wm[jOff[k4%s]! + 13]!);
'''%(i,off,i,i,off,off,off,off)
new+='            if (wy < minY || wy > maxY) {\n' + ('              if (heightLeft.on) heightLeft.points++;\n' if count else '') + '              continue;\n            }\n'
new+='            let wx = 0, wz = 0;\n'
for i in range(4):
    off='' if i==0 else ' + %d'%i
    new+='''            if (w%d > 0) {
              const o = jOff[k4%s]!;
              wx += w%d * (wm[o]! * px + wm[o + 4]! * py + wm[o + 8]! * pz + wm[o + 12]!);
              wz += w%d * (wm[o + 2]! * px + wm[o + 6]! * py + wm[o + 10]! * pz + wm[o + 14]!);
            }
'''%(i,off,i,i)
new+='            if (wx < minX || wx > maxX || wz < minZ || wz > maxZ) continue;\n'
body=body.replace(old,new)
s=s[:i0]+body+s[i1:]
if count:
    a='import { SALS_PLACE } from "./moneyway";\n'
    assert s.count(a)==1
    s=s.replace(a, a+'import { heightLeft } from "./posedcheck";\n')
open(p,'w').write(s)
print('height mend laid', 'with the count' if count else '')
