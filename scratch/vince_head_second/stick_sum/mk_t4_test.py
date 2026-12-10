#!/usr/bin/env python3
# mk_t4_test.py <game tree>: writes tests/zz_stick_t4.test.ts = the sum's copy of tests/faces.head.vince.test.ts (zz_stick_sum.diff.txt laid on it)
# with row (iv) made to SAY which part of the head's own draw hides each of the 13 places of the inner end from the seat's eye (a place can be
# hidden by more than one part; every triangle is tried, not only the first found). No bar and no count of the row is changed. Untracked, removed after.
import sys, pathlib, subprocess
g = pathlib.Path(sys.argv[1]); t = g / 'tests/zz_stick_t4.test.ts'
t.write_text((g / 'tests/faces.head.vince.test.ts').read_text())
subprocess.run(['patch', '-s', str(t)], stdin=open('/tmp/vh/stick/zz_stick_sum.diff.txt'), check=True)
s = t.read_text()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b)
rep('''          let hidden = false;
          for (let t = 0; t < tris.length && !hidden; t += 3) hidden = rayMeets(o, towards, P, tris[t]!, tris[t + 1]!, tris[t + 2]!);
          if (!hidden) count++;''', '''          let hidden = false;
          const by = new Set<string>();
          for (let t = 0; t < tris.length; t += 3) {
            if (!rayMeets(o, towards, P, tris[t]!, tris[t + 1]!, tris[t + 2]!)) continue;
            hidden = true;
            const ps = new Set([tris[t]!, tris[t + 1]!, tris[t + 2]!].map((i) => partName[seat.prim.partOfPoint![i]!] ?? "part " + seat.prim.partOfPoint![i]!));
            by.add([...ps].sort().join("+"));
          }
          if (!hidden) count++;
          for (const b of by) byKind[b] = (byKind[b] ?? 0) + 1;''')
rep('''        let count = 0;
        for (const o of places) {
          const towards = toTheSeat(o);''', '''        let count = 0;
        const byKind: Record<string, number> = {};
        const partName: Record<number, string> = Object.fromEntries(Object.entries(seat.glb.parts.get("head")!.extras.partNumbers as Numbers).map(([nm, v]) => [v, nm]));
        for (const o of places) {
          const towards = toTheSeat(o);''')
rep('''        said.push(`${(k / 10).toFixed(1)}: ${count} of 13 (the end at (${stick.inner.map(mm).join(", ")}) mm)`);''',
    '''        said.push(`${(k / 10).toFixed(1)}: ${count} of 13 (the end at (${stick.inner.map(mm).join(", ")}) mm); T4WHO ${(k / 10).toFixed(1)} open ${count} hidden by ${JSON.stringify(byKind)}`);''')
t.write_text(s); print('written', len(s))
