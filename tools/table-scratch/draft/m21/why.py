p='/tmp/wt2/src/scenes/table/things.ts'
s=open(p).read()
i=s.index('export const heldRound = ')
head=s[:i]; body=s[i:]
j=body.index('\n};\n')
fn=body[:j]; rest=body[j:]
def r(a,b):
    global fn
    assert fn.count(a)==1,a
    fn=fn.replace(a,b)
r('if (!(far > stepM)) return false;','if (!(far > stepM)) { WHY.push("near"); return false; }')
r('''parts)) continue;
    // And the straight way''','''parts)) { WHY.push("notAtSkin"); continue; }
    // And the straight way''')
r('if (!through) continue;','if (!through) { WHY.push("notThrough"); continue; }')
r('if (partsClear(out, half, radius, heads, parts)) return true;\n    out[0] = ox;\n    out[2] = oz;','if (partsClear(out, half, radius, heads, parts)) { WHY.push("round"); return true; }\n    WHY.push("roundInSolid");\n    out[0] = ox;\n    out[2] = oz;')
r('if (!lagging) return false;','if (!level) WHY.push("notLevel");\n  if (!lagging) { WHY.push("notLagging"); return false; }')
r('''  if (partsClear(out, half, radius, heads, parts)) return true;
  out[0] = ox;
  out[1] = oy;''','''  if (partsClear(out, half, radius, heads, parts)) { WHY.push("straight"); return true; }
  WHY.push("straightInSolid");
  out[0] = ox;
  out[1] = oy;''')
s=head+'export const WHY: string[] = [];\n'+fn+rest
open(p,'w').write(s)
