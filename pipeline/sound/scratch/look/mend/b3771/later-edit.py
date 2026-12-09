# B3771 (2), row red first: the count of "later lines of a row" moves from the tool into the model, and the test reads it.
import re
root='/home/user/workspace/VR-Poker/'
p=root+'pipeline/sound/lib/heldnight.mjs'; s=open(p).read()
anchor='/** The game\'s parts for `heldNight`, under tsx (a tool). A test imports them itself. */'
assert s.count(anchor)==1
fn='''/**
 * The held lines of one run that are a LATER LINE OF A ROW of the talk: the same momentId as a line before them,
 * the lines of one saying of the row, each no more than 20 s of ticks after the one before it. A row of play "who"
 * said by one man and then by another inside 20 s counts as one saying here.
 */
export const laterLines = (r, tickHz) => {
  const lines = r.lines;
  const under = [];
  for (const h of r.held) {
    if (!h.momentId) continue;
    const i = lines.findIndex((x) => x.readAt === h.readAt && x.id === h.id);
    let first = null;
    let last = h;
    for (let k = i - 1; k >= 0; k--) {
      const x = lines[k];
      if (x.momentId !== h.momentId) continue;
      if (last.tick - x.tick > 20 * tickHz) break;
      first = x;
      last = x;
    }
    if (first) under.push({ id: h.id, tick: h.tick, momentId: h.momentId, heldTicks: h.heldTicks, ticksAfterFirst: h.tick - first.tick, decodeMs: h.decodeMs, noticeTicks: h.noticeTicks ?? 0 });
  }
  return under;
};

'''
s=s.replace(anchor, fn+anchor); open(p,'w').write(s)

p=root+'pipeline/sound/heldlines.mjs'; s=open(p).read()
a=s.index('      const lines = r.lines;\n      const under = [];\n      let noMoment = 0;')
b=s.index('      const firsts = held.filter(')
new='''      const under = laterLines(r, tickHz);
      const noMoment = held.filter((h) => !h.momentId).length;
'''
s=s[:a]+new+s[b:]
m=re.search(r'import \{([^}]*)\} from "\./lib/heldnight\.mjs";', s); assert m, 'import'
names=[x.strip() for x in m.group(1).split(',') if x.strip()]
if 'laterLines' not in names: names.append('laterLines')
s=s[:m.start()]+'import { '+', '.join(names)+' } from "./lib/heldnight.mjs";'+s[m.end():]
open(p,'w').write(s)

p=root+'tests/livesound.heldlines.test.ts'; s=open(p).read()
old='import { heldNight } from "../pipeline/sound/lib/heldnight.mjs";'
assert s.count(old)==1
s=s.replace(old,'import { heldNight, laterLines } from "../pipeline/sound/lib/heldnight.mjs";')
old='''// What is real and what is made up in the nights: pipeline/sound/lib/heldnight.mjs.'''
assert s.count(old)==1
s=s.replace(old,'''// THE THIRD ROW (the lead's B3771 (2)): a row of the talk (a moment, momentId) says several lines, and its first
// line tells which come after. Of the LATER lines of a row (the same momentId as a line no more than 20 s of
// ticks before them), 0 are held, at x1, x4 and x10: a row's later lines are asked for at the row's start.
// Before: 56, 27 and 51 of the three nights at x1. The first line of a row is not in this count (54, 24, 39
// held at x1): the talk tells of it on the tick it starts.
//
'''+old)
old='''    it(
      `seed ${seed}: at decode times x1, x4 and x10 the same man's next line cuts'''
assert s.count(old)==1
new='''    it(
      `seed ${seed}: at decode times x1, x4 and x10 no later line of a row of the talk is held (B3771 (2))`,
      async () => {
        const runs = await nightOf(seed);
        for (const r of runs) {
          const later = laterLines(r, clock.tickHz) as { id: string; tick: number; momentId: string; heldTicks: number; ticksAfterFirst: number }[];
          expect(later.length, `seed ${seed}, decode x${r.factor}: ${later.length} later lines of a row are held; the first: ${JSON.stringify(later.slice(0, 3))}`).toBe(0);
        }
      },
      240_000,
    );
'''
s=s.replace(old,new+old)
open(p,'w').write(s)
