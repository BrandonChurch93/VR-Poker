# B3783 (3)(a): the 96 MB is not raised. The third row pins that the decoded lines stay inside the room on each night.
p='/home/user/workspace/VR-Poker/tests/livesound.heldlines.test.ts'; s=open(p).read()
old='type Run = { factor: number; held: Held[];'
assert s.count(old)==1
s=s.replace(old,'type Run = { factor: number; mostMb: number; held: Held[];')
old='''          expect(later.length, `seed ${seed}, decode x${r.factor}: ${later.length} later lines of a row are held; the first: ${JSON.stringify(later.slice(0, 3))}`).toBe(0);
'''
assert s.count(old)==1
s=s.replace(old,old+'''          // The room is not raised for it (the lead's B3783 (3)(a)): the most decoded lines alive, read after every
          // decode that lands, stay inside the loader's room.
          expect(r.mostMb, `seed ${seed}, decode x${r.factor}: the most MB of decoded lines alive`).toBeLessThanOrEqual(TUNING.decodedLinesMb);
''')
old='''// held at x1 on the trial;'''
i=s.index('// What is real and what is made up in the nights:')
s=s[:i]+'''// The room for decoded lines (96 MB) is not raised for it (the lead's B3783 (3)(a)): on each night the most
// decoded lines alive stay inside it.
//
'''+s[i:]
open(p,'w').write(s)
