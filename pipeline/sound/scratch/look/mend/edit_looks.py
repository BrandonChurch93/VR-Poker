p='pipeline/sound/looks.mjs'
s=open(p).read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:60])
    s=s.replace(old,new)
rep('''// A count, not a judgement: which actions "take the hands and not the head" is the list below, the lead's three.
''','''// A count, not a judgement: which actions "take the hands and not the head" is the list below, the lead's three.
//
// "The body's laugh" (the lead's B1651 (4)): where the tree holds the men's own function laughWholeAt
// (src/scenes/men/laughs.ts), every tick of a saying is read by it: true while the man's action is "laugh" or the
// laugh is laid over his action at its whole size (its falling end is not counted). The saying then carries
// `whole`: { from, to, ticks } (first true tick, the tick after the last, how many were true) or null, and (a), the
// watch line, the three line rows and the rows outside the list are counted by it. On a tree without the function,
// and for sayings saved before it, the runs of the action "laugh" are read as before. The first line of the counts
// says which reading it was. The function reads the men's rule, not the drawn body (STATED by the men's builder).
''')
rep('''/** Where a look is:''','''/** The span of a saying's ticks on which the men's laughWholeAt was true: `flags` one a tick from the saying's first tick `firstTick`. Null: never. */
export const wholeSpan = (flags, firstTick) => {
  const first = flags.indexOf(true);
  if (first < 0) return null;
  return { from: firstTick + first, to: firstTick + flags.lastIndexOf(true) + 1, ticks: flags.filter(Boolean).length };
};

/** By which reading the sayings hold the body's laugh: "laughWholeAt" (every saying carries `whole`), "action" (none does) or "mixed". */
export const readingOf = (sayings) => {
  const n = sayings.filter((s) => s.whole !== undefined).length;
  return n === 0 ? "action" : n === sayings.length ? "laughWholeAt" : "mixed";
};

/** Where a look is:''')
rep('''  for (const [, action, n] of s.runs) { if (action === "laugh") { from ??= at; to = at + n; } at += n; }
''','''  for (const [, action, n] of s.runs) { if (action === "laugh") { from ??= at; to = at + n; } at += n; }
  // The men's own function was read on every tick of this saying (B1651 (4)): it stands, the runs of the action do not.
  if (s.whole !== undefined) { from = s.whole ? s.whole.from : null; to = s.whole ? s.whole.to : null; }
''')
rep('''  const { startNight } = await import(at("src/capture/worldtake.ts"));
''','''  const { startNight } = await import(at("src/capture/worldtake.ts"));
  // The men's own reading of the body's laugh, where the tree holds it (B1651 (4)); k: the puppet's step in ticks.
  let laughWholeAt = null, k = 4;
  if (existsSync(join(root, "src/scenes/men/laughs.ts"))) {
    const laughs = await import(at("src/scenes/men/laughs.ts"));
    if (typeof laughs.laughWholeAt === "function") {
      laughWholeAt = laughs.laughWholeAt;
      const { config } = await import(at("src/core/config.ts"));
      k = config.clock.tickHz / config.clock.puppetStepHz;
    }
  }
''')
rep('''    const shut = (man) => { if (open[man]) { done.push(open[man]); delete open[man]; } };''','''    const shut = (man) => { if (open[man]) { const s = open[man]; if (laughWholeAt) s.whole = wholeSpan(s.flags, s.firstTick); delete s.flags; done.push(s); delete open[man]; } };''')
rep('''rowTicks: m.lineUntil - m.lineSince, runs: [] }; }''','''rowTicks: m.lineUntil - m.lineSince, runs: [], flags: [] }; }''')
rep('''        if (last && last[0] === look && last[1] === m.action) last[2]++; else runs.push([look, m.action, 1]);
''','''        if (last && last[0] === look && last[1] === m.action) last[2]++; else runs.push([look, m.action, 1]);
        if (laughWholeAt) open[man].flags.push(laughWholeAt(m, w().tick, k) === true);
''')
rep('''import { mkdirSync, readFileSync, writeFileSync } from "node:fs";''','''import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";''')
# the first line of the counts says the reading
old='''  const lines = [`sayings ${sayings.length}, rows'''
assert s.count(old)==1
i=s.index(old); j=s.index('\n',i)
line=s[i:j]
assert line.endswith('`];'), line[-40:]
new=line[:-3]+'''; the body's laugh read by ${{ laughWholeAt: "the men's laughWholeAt on every tick", action: 'the runs of the action "laugh"', mixed: "BOTH (some sayings by laughWholeAt, some by the action): not one count" }[readingOf(sayings)]}`];'''
s=s[:i]+new+s[j:]
open(p,'w').write(s)
