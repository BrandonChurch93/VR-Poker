import sys
root='/home/user/workspace/VR-Poker/'
phase=sys.argv[1]
if phase=='test':
    p=root+'tests/sound.rest.test.ts'
    s=open(p).read()
    a='B626, shipOrStay, secondWhy, SECOND_WHY9 } from "../pipeline/sound/lib/rest.mjs";'
    assert s.count(a)==1
    s=s.replace(a,'B626, shipOrStay, secondWhy, SECOND_WHY9, OWN_GATE, ownGateDue } from "../pipeline/sound/lib/rest.mjs";')
    s=s.rstrip('\n')+'''

describe("the loop's gate: my own test files before each push, and a unit that does not fit is skipped (the lead's mail B1082 (3) and (4))", () => {
  const src = readFileSync(join(root, "pipeline/sound/restbuyer.mjs"), "utf8");

  it("the files are every tests/sound.*.test.ts; they took 247 s, over 60 s, so they run every third unit with no push between", () => {
    expect(OWN_GATE.measuredSeconds).toBe(247);
    expect(OWN_GATE.measuredSeconds).toBeGreaterThan(OWN_GATE.overSeconds);
    expect(OWN_GATE.overSeconds).toBe(60);
    expect(OWN_GATE.every).toBe(3);
    expect(OWN_GATE.files.test("sound.retime.test.ts")).toBe(true);
    expect(OWN_GATE.files.test("sound.listenfirst.test.ts")).toBe(true);
    expect(OWN_GATE.files.test("talk.siren.test.ts")).toBe(false);
    expect(ownGateDue({ unpushed: 0 })).toBe(false);
    expect(ownGateDue({ unpushed: 1 })).toBe(false);
    expect(ownGateDue({ unpushed: 2 })).toBe(false);
    expect(ownGateDue({ unpushed: 3 })).toBe(true);
    // When the run stops, what is committed and not pushed is tested and pushed; nothing to push, nothing run.
    expect(ownGateDue({ unpushed: 1, stopping: true })).toBe(true);
    expect(ownGateDue({ unpushed: 0, stopping: true })).toBe(false);
  });

  it("the loop pushes in one place only, after the files read 0 failed; a failed file stops the run with nothing pushed", () => {
    expect(src.split('git("push"').length - 1).toBe(1);
    const fn = src.indexOf("const ownGateAndPush = ");
    const run = src.indexOf('sh("npx", ["vitest", "run", ...files])', fn);
    const failed = src.indexOf("if (t.status !== 0)", run);
    const push = src.indexOf('git("push"', fn);
    expect(fn).toBeGreaterThan(0);
    expect(run).toBeGreaterThan(fn);
    expect(failed).toBeGreaterThan(run);
    expect(push).toBeGreaterThan(failed);
    expect(src.slice(failed, push)).toContain(", 28)");
    expect(src).toContain("if (ownGateDue({ unpushed })) ownGateAndPush();");
    expect(src).toContain("ownGateDue({ unpushed, stopping: true })");
  });

  it("a unit that does not fit is skipped for the next that fits: the run no longer stops there", () => {
    expect(src).not.toContain("no smaller unit after it is bought in its place");
    expect(src).toContain("is skipped for the next that fits");
    // The order's walk is what picks it, as before: one that does not fit is passed over.
    const unit = (key: string, credits: number) => ({ key, credits, held: [], spoken: true, ids: [key] });
    const w = restWalk([unit("a", 30), unit("b", 50), unit("c", 10)] as never, 45, 0);
    expect(w.buy.map((x: { key: string }) => x.key)).toEqual(["a", "c"]);
    expect(w.over.map((x: { key: string }) => x.key)).toEqual(["b"]);
  });
});
'''
    open(p,'w').write(s)
else:
    p=root+'pipeline/sound/lib/rest.mjs'
    s=open(p).read()
    a='/** The parts of the script whose rows are the shop\'s: none of them is bought unless its id is on the lead\'s list. */'
    assert s.count(a)==1
    s=s.replace(a,'''/**
 * The lead's mail B1082 (3), Dec 5, 2026, 2:58 PM MT: "from here it runs every test file of yours that reads what a
 * unit writes (tests/sound.retime.test.ts among them) before each push, beside the two pinned tests. Say the seconds
 * this adds a unit; if it is over 60 s, say so and run it every third unit instead, with no push between."
 * The files: every tests/sound.*.test.ts (48 files, 616 tests). MEASURED Dec 5, 2026, 3:03 to 3:07 PM MT: 247 s,
 * over 60 s; so every third unit, and once more when the run stops with a commit not pushed. Why: the loop ran only
 * the two pinned tests, and pushed 15 tips on which tests/sound.retime.test.ts read failed (C6.04, this owner's fault).
 */
export const OWN_GATE = { rule: "the lead's mail B1082 (3), Dec 5, 2026", files: /^sound\\..+\\.test\\.ts$/, measuredSeconds: 247, overSeconds: 60, every: 3 };
/** Are the files run and the branch pushed now? `unpushed`: the units committed since the last push. Pure. */
export const ownGateDue = ({ unpushed, stopping = false, every = OWN_GATE.every }) => unpushed > 0 && (stopping || unpushed >= every);

'''+a)
    open(p,'w').write(s)
    p=root+'pipeline/sound/restbuyer.mjs'
    s=open(p).read()
    a='firstShips, kitRemakeOf, secondWhyKitNow, tagWordsHeard } from "./lib/rest.mjs";'
    assert s.count(a)==1
    s=s.replace(a,'firstShips, kitRemakeOf, secondWhyKitNow, tagWordsHeard, OWN_GATE, ownGateDue } from "./lib/rest.mjs";')
    a='''let calls = 0;
const stop = (why, code = 0) => {
'''
    assert s.count(a)==1
    s=s.replace(a,'''let calls = 0;
// B1082 (3): the units committed since the last push. A run that starts with commits not pushed counts them as one.
let unpushed = !dryDir && git("rev-parse", "HEAD").stdout.trim() !== git("rev-parse", `origin/${branch}`).stdout.trim() ? 1 : 0;
let gating = false;
const stop = (why, code = 0) => {
  // What is committed and not pushed is tested and pushed before the run ends (never over a tree that is not clean).
  if (!dryDir && !gating && ownGateDue({ unpushed, stopping: true })) {
    if (git("status", "--short").stdout.trim()) console.log(`NOT PUSHED: ${unpushed} unit${unpushed === 1 ? "" : "s"} committed on this machine only; the work tree is not clean, so my test files were not run (${OWN_GATE.rule}).`);
    else ownGateAndPush();
  }
''')
    a='''const PINNED_TESTS = ["tests/talk.wordtimes.test.ts", "tests/livesound.listread.test.ts"];
'''
    assert s.count(a)==1
    s=s.replace(a,a+'''// The lead's mail B1082 (3): my own test files that read what a unit writes, then the push; a failed file pushes nothing.
const ownGateAndPush = () => {
  gating = true;
  const files = fs.readdirSync(path.join(root, "tests")).filter((n) => OWN_GATE.files.test(n)).sort().map((n) => `tests/${n}`);
  const from = Date.now();
  const t = sh("npx", ["vitest", "run", ...files]);
  log(`---- ${mt()} my own test files that read what a unit writes: ${files.length} files, exit ${t.status}, ${Math.round((Date.now() - from) / 1000)} s, over ${unpushed} unit${unpushed === 1 ? "" : "s"} not pushed (${OWN_GATE.rule})\\n${String(t.stdout || "").split("\\n").filter((l) => /Test Files|Tests |Duration|FAIL|×/.test(l)).join("\\n")}`);
  if (t.status !== 0) stop(`my own test files do not read 0 failed (exit ${t.status}): NOTHING IS PUSHED; ${unpushed} unit${unpushed === 1 ? "" : "s"} committed on this machine only; the lead is told at once (${OWN_GATE.rule})`, 28);
  const p = git("push", "-q", "origin", branch);
  if (p.status !== 0) stop(`the push failed: ${(p.stderr || "").slice(0, 300)}`, 15);
  log(`---- ${mt()} pushed ${git("rev-parse", "HEAD").stdout.trim()}`);
  unpushed = 0;
  gating = false;
};
''')
    a='''    const p = git("push", "-q", "origin", branch);
    if (p.status !== 0) stop(`the push failed: ${(p.stderr || "").slice(0, 300)}`, 15);
  }
'''
    assert s.count(a)==1
    s=s.replace(a,'''    unpushed += 1;
    if (ownGateDue({ unpushed })) ownGateAndPush();
    else log(`---- ${mt()} committed, not pushed yet: ${unpushed} of ${OWN_GATE.every} units since the last push (${OWN_GATE.rule})`);
  }
''')
    i=s.index('  // B827 (2): "Stop when the next unit does not fit"')
    j=s.index('  // B827 (2): "THE LEDGER NEVER OVER 23,000 BY JOB 3".')
    old=s[i:j]
    assert 'no smaller unit after it is bought in its place' in old
    s=s[:i]+'''  // B1082 (4), Dec 5, 2026: "a unit that does not fit skipped for the next that fits" (until then B827 (2) stopped
  // the run at the first unit of the order that did not fit).
  const firstOver = walk.over[0] ?? null;
  if (unit && unit === walk.buy[0] && firstOver && now.units.indexOf(firstOver) < now.units.indexOf(unit)) log(`---- ${mt()} ${firstOver.key} is planned at ${firstOver.credits} credits and ${REST9.ceiling - charged} are left of the ceiling of ${REST9.ceiling}: it does not fit and is skipped for the next that fits, ${unit.key} at ${unit.credits} (the lead's mail B1082 (4), Dec 5, 2026)`);
'''+s[j:]
    open(p,'w').write(s)
print('ok',phase)
