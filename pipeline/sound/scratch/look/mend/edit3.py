p='tests/sound.looks.test.ts'
s=open(p).read()
old='checksOf, lookKind, readingOf, wholeSpan } from'
assert s.count(old)==1
s=s.replace(old,'checksOf, lookKind, readingOf, report, wholeSpan } from')
old='''    expect(readingOf([])).toBe("action");
  });
'''
assert s.count(old)==1
s=s.replace(old,old+'''  it("the first line of the counts names the reading", () => {
    expect(report([], root).text.split("\\n")[0]).toContain('the body\\'s laugh read by the runs of the action "laugh"');
    expect(report([saying([["You", "idle", 10]], { whole: null })], root).text.split("\\n")[0]).toContain("the body's laugh read by the men's laughWholeAt on every tick");
    expect(report([saying([["You", "idle", 10]], { whole: null }), saying([["You", "idle", 10]])], root).text.split("\\n")[0]).toContain("BOTH");
  });
''')
open(p,'w').write(s)
