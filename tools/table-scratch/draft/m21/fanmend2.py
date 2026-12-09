import sys
root=sys.argv[1]
# ---- things.ts: heldRound takes the outline of several parts ----
p=root+'/src/scenes/table/things.ts'
s=open(p).read()
i=s.index('export const heldRound = ')
j=s.index('\n};\n',i)
fn=s[i:j]
old_sig='export const heldRound = (headsSaid: HeadsSaid, was: Readonly<Vec3>, out: Vec3, half: number, radius: number, lagging: boolean, stepM: number): boolean => {'
assert fn.count(old_sig)==1
fn=fn.replace(old_sig,'export const heldRound = (headsSaid: HeadsSaid, was: Readonly<Vec3>, out: Vec3, half: number, radius: number, lagging: boolean, stepM: number, parts: readonly number[] | null = null): boolean => {')
# cut's middle heights
a='''    let ym = 0;
    if (oy - half - hd.y > 0) ym = oy - half - hd.y;
    else if (oy + half - hd.y < 0) ym = oy + half - hd.y;'''
assert fn.count(a)==1
fn=fn.replace(a,'''    let ym = 0;
    if (oy + low - half - hd.y > 0) ym = oy + low - half - hd.y;
    else if (oy + high + half - hd.y < 0) ym = oy + high + half - hd.y;''')
a='''  const n = Math.ceil((2 * far) / HELD_ROUND.stepM);
'''
assert fn.count(a)==1
fn=fn.replace(a,a+'''  // The lowest and the highest of its parts' middles, from its own, and the farthest seen from above.
  let low = 0;
  let high = 0;
  let reach = 0;
  if (parts !== null) {
    for (let k = 0; k < parts.length; k += 3) {
      if (parts[k + 1] < low) low = parts[k + 1];
      if (parts[k + 1] > high) high = parts[k + 1];
      const r = hyp2(parts[k], parts[k + 2]);
      if (r > reach) reach = r;
    }
  }
''')
import re
# headMeets(hd, X, Z, oy - half, oy + half, radius, HEAD_SLACK) -> partsMeet(hd, X, oy, Z, half, radius, parts)
pat=re.compile(r'headMeets\(hd, (.+?), oy - half, oy \+ half, radius, HEAD_SLACK\)')
def sub(m):
    xz=m.group(1)
    # split at top-level comma
    depth=0
    for k,ch in enumerate(xz):
        if ch=='(':depth+=1
        elif ch==')':depth-=1
        elif ch==',' and depth==0:
            x=xz[:k]; z=xz[k+1:].strip(); break
    return f'partsMeet(hd, {x}, oy, {z}, half, radius, parts)'
fn,nsub=pat.subn(sub,fn)
a2='''    let hi = hd.a + radius + 2 * hd.up * hyp2(hd.k1, hd.k2) + HELD_ROUND.stepM;'''
assert fn.count(a2)==1
fn=fn.replace(a2,'''    let hi = hd.a + radius + reach + 2 * hd.up * hyp2(hd.k1, hd.k2) + HELD_ROUND.stepM;''')
assert nsub==4, nsub
assert fn.count('insideASolid(out, half, radius, heads) === null')==2
fn=fn.replace('insideASolid(out, half, radius, heads) === null','partsClear(out, half, radius, heads, parts)')
helpers='''/** heldRound's: is the thing at (x, y, z) in this head, with each of its `parts` (three numbers a part, from its own middle) read as the thing's own outline there. */
const partsMeet = (hd: Readonly<HeadSolid>, x: number, y: number, z: number, half: number, radius: number, parts: readonly number[] | null): boolean => {
  if (parts === null) return headMeets(hd, x, z, y - half, y + half, radius, HEAD_SLACK);
  for (let k = 0; k < parts.length; k += 3) {
    if (headMeets(hd, x + parts[k], z + parts[k + 2], y + parts[k + 1] - half, y + parts[k + 1] + half, radius, HEAD_SLACK)) return true;
  }
  return false;
};
const PART_AT: Vec3 = [0, 0, 0];
/** heldRound's: is the thing at `p`, and each of its `parts`, in no solid. */
const partsClear = (p: Readonly<Vec3>, half: number, radius: number, heads: readonly Readonly<HeadSolid>[], parts: readonly number[] | null): boolean => {
  if (parts === null) return insideASolid(p as Vec3, half, radius, heads) === null;
  for (let k = 0; k < parts.length; k += 3) {
    PART_AT[0] = p[0] + parts[k];
    PART_AT[1] = p[1] + parts[k + 1];
    PART_AT[2] = p[2] + parts[k + 2];
    if (insideASolid(PART_AT, half, radius, heads) !== null) return false;
  }
  return true;
};
'''
doc_old=''' * written anew and true given back; else `out` is left as it is. Nothing is made here.
 */
'''
assert s.count(doc_old)==1
k=s.index('/**\n * A HELD THING GOES ROUND HIS HEAD')
pre=s[:k]; docblock=s[k:i]
docblock=docblock.replace(doc_old,''' * written anew and true given back; else `out` is left as it is. Nothing is made here.
 * With `parts` (the fan's cards: three numbers a part, from the thing's own middle), the thing is all of them,
 * each with the outline `half` and `radius`: it is in a head, or in a solid, where one of them is.
 */
''')
s=pre+helpers+docblock+fn+s[j:]
open(p,'w').write(s)
# ---- cards.ts ----
p=root+'/src/scenes/table/cards.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep('''import { type HeadsSaid, clampInRoom, groundAt, halfOf, keepOut, layAt, makeThing, pileAt, pileUnder, thingById, wake } from "./things";''',
'''import { type HeadsSaid, HELD_ROUND, clampInRoom, groundAt, halfOf, heldRound, keepOut, layAt, makeThing, pileAt, pileUnder, thingById, wake } from "./things";''')
rep('''const FAN_AT: Vec3 = [0, 0, 0];
''','''const FAN_AT: Vec3 = [0, 0, 0];
/** poseFan's going round (written in place): where the fan's middle card was on the tick before, where it is put now, and each card from the middle card. */
const FAN_WAS: Vec3 = [0, 0, 0];
const FAN_OUT: Vec3 = [0, 0, 0];
const FAN_PARTS: number[] = [];
''')
rep('''  const tries = heads === undefined ? 1 : FAN_OUT_TRIES;
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (let k = 0; k < tries; k++) {
    let most = 0;
    let mx = 0;
    let my = 0;
    let mz = 0;
    for (let i = 0; i < cards.length; i++) {
      FAN_AT[0] = FAN_SAT[3 * i] + sx;
      FAN_AT[1] = FAN_SAT[3 * i + 1] + sy;
      FAN_AT[2] = FAN_SAT[3 * i + 2] + sz;
      const out = keepOut(FAN_AT, CARD_LONG / 2, CARD_LONG / 2, heads);
      const dx = out[0] - FAN_AT[0];
      const dy = out[1] - FAN_AT[1];
      const dz = out[2] - FAN_AT[2];
      const far = hyp3(dx, dy, dz);
      if (far > most) {
        most = far;
        mx = dx;
        my = dy;
        mz = dz;
      }
      cards[i].p = out;
    }
    if (most === 0) break;
    sx += mx;
    sy += my;
    sz += mz;
  }
  return cards;
};''','''  const tries = heads === undefined ? 1 : FAN_OUT_TRIES;
  // THE FAN GOES ROUND HIS HEAD, NOT THROUGH IT (the lead's B3289 (6), Dec 8, 2026), as a held thing does
  // (queries.ts, carry; things.ts, heldRound). Put out at the nearest side of where the hand is, the fan was
  // put at the head's far side in one tick as the hand passed the head's middle (315 to 491 mm, tests/
  // table.throwman). The middle card is the one followed: where it was on the tick before, and where the fan
  // put out whole puts it now; the fan's outline is every card's, from the middle card. When heldRound sends
  // it round the head, or straight on after it, the whole fan goes by that much, and is put out of every
  // solid once more from there. (`roundX`, `roundZ` on the middle card: where it was put on its way round;
  // `roundHx`, `roundHy`, `roundHz`: where the hand had the fan then. They hold only while it is still there.)
  const mid = Math.floor(cards.length / 2);
  const lead = heads !== undefined && cards.length > 0 ? cards[mid] : undefined;
  if (lead) {
    FAN_WAS[0] = lead.p[0];
    FAN_WAS[1] = lead.p[1];
    FAN_WAS[2] = lead.p[2];
    FAN_PARTS.length = 3 * cards.length;
    for (let i = 0; i < FAN_PARTS.length; i++) FAN_PARTS[i] = FAN_SAT[i] - FAN_SAT[3 * mid + (i % 3)];
  }
  let sx = 0;
  let sy = 0;
  let sz = 0;
  let round = false;
  for (let pass = 0; pass < 2; pass++) {
    for (let k = 0; k < tries; k++) {
      let most = 0;
      let mx = 0;
      let my = 0;
      let mz = 0;
      for (let i = 0; i < cards.length; i++) {
        FAN_AT[0] = FAN_SAT[3 * i] + sx;
        FAN_AT[1] = FAN_SAT[3 * i + 1] + sy;
        FAN_AT[2] = FAN_SAT[3 * i + 2] + sz;
        const out = keepOut(FAN_AT, CARD_LONG / 2, CARD_LONG / 2, heads);
        const dx = out[0] - FAN_AT[0];
        const dy = out[1] - FAN_AT[1];
        const dz = out[2] - FAN_AT[2];
        const far = hyp3(dx, dy, dz);
        if (far > most) {
          most = far;
          mx = dx;
          my = dy;
          mz = dz;
        }
        cards[i].p = out;
      }
      if (most === 0) break;
      sx += mx;
      sy += my;
      sz += mz;
    }
    if (pass > 0 || !lead || heads === undefined) break;
    const d = lead.data;
    const lagging = d.roundX === FAN_WAS[0] && d.roundZ === FAN_WAS[2];
    const ran = lagging ? HELD_ROUND.gain * hyp3(hold.p[0] - Number(d.roundHx), hold.p[1] - Number(d.roundHy), hold.p[2] - Number(d.roundHz)) : 0;
    FAN_OUT[0] = lead.p[0];
    FAN_OUT[1] = lead.p[1];
    FAN_OUT[2] = lead.p[2];
    if (!heldRound(heads, FAN_WAS, FAN_OUT, CARD_LONG / 2, CARD_LONG / 2, lagging, ran > HELD_ROUND.stepM ? ran : HELD_ROUND.stepM, FAN_PARTS)) break;
    round = true;
    sx = FAN_OUT[0] - FAN_SAT[3 * mid];
    sy = FAN_OUT[1] - FAN_SAT[3 * mid + 1];
    sz = FAN_OUT[2] - FAN_SAT[3 * mid + 2];
  }
  if (lead) {
    const d = lead.data;
    if (round) {
      d.roundX = lead.p[0];
      d.roundZ = lead.p[2];
      d.roundHx = hold.p[0];
      d.roundHy = hold.p[1];
      d.roundHz = hold.p[2];
    } else if ("roundX" in d) {
      delete d.roundX;
      delete d.roundZ;
      delete d.roundHx;
      delete d.roundHy;
      delete d.roundHz;
    }
  }
  return cards;
};''')
open(p,'w').write(s)
