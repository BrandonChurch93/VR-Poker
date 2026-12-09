p='tests/livesound.played.test.ts'; s=open(p).read()
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a,s.count(a)); return s.replace(a,b)
s=rep(s,'B234, the file: all 69 entries are RULED, 68 by B234 and peanut.head by B267','B234, the file: all 68 entries are RULED, 67 by B234 and peanut.head by B267')
s=rep(s,'    expect(plan.entries.length).toBe(69);\n','    // 69 until the table played money.drop (src/scenes/table/moneydrop.ts, the lead\'s B3724 (3)): its entry left the plan.\n    expect(plan.entries.length).toBe(68);\n')
s=rep(s,'toMatchObject({ entries: 69, ruled: 69, proposed: 0, unknown: 0 })','toMatchObject({ entries: 68, ruled: 68, proposed: 0, unknown: 0 })')
s=rep(s,'[string, number]) => a + n, 0)).toBe(69);','[string, number]) => a + n, 0)).toBe(68);')
s=rep(s,'Rows planned: 69.`','Rows planned: 68.`')
open(p,'w').write(s)
p='tests/livesound.loader.test.ts'; s=open(p).read()
s=rep(s,'the last of them is asked for 162,857 ','the last of them is asked for 174,286 ')
s=rep(s,'    expect([beds, ahead.length]).toEqual([8, 44]);\n','    // 44 until the table played money.drop (four files; src/scenes/table/moneydrop.ts, the lead\'s B3724 (3)).\n    expect([beds, ahead.length]).toEqual([8, 48]);\n')
s=rep(s,'''    // five of A1), the 44 played files, then every other line: the last played file is the 61st, nine
    // files and 25,714 ms later than it was, and the first line is the 9th file.
    expect(Math.round(askedMs.get(last) as number)).toBe(162857);
    expect(place(last)).toBe(61);
''','''    // five of A1), the 44 played files, then every other line: the last played file is the 61st, nine
    // files and 25,714 ms later than it was, and the first line is the 9th file.
    //   expect(Math.round(askedMs.get(last) as number)).toBe(162857); expect(place(last)).toBe(61);
    //   and the first line that is not of the opening was the 62nd.
    // WITH money.drop PLAYED (four files more ahead of the lines): the last played file is the 65th, asked
    // for 174,286 ms after the first file, 11,429 ms later; every line but the nine waits those four files.
    expect(Math.round(askedMs.get(last) as number)).toBe(174286);
    expect(place(last)).toBe(65);
''')
s=rep(s,'!opening.includes(f)) as string)).toBe(62);','!opening.includes(f)) as string)).toBe(66);')
open(p,'w').write(s)
