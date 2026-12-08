p='/tmp/wt/src/scenes/table/letgo.ts'
s=open(p).read()
i=s.index("/**\n * Where every thing but `t` is, how it is turned and how high it reaches, `t`'s own place and its home, as one\n * word.")
j=s.index("/** The way home over the felt for a thing that is not flat, standing up as it will go")
new='''/**
 * Where every thing but `t` is, how it is turned and how high it reaches, `t`'s own place and its home, as one
 * word: every number itself, bit for bit (the lead's B2029, 3: "take the exact reading"), not sums of them.
 * The numbers are written into one kept row of doubles and the row's own bytes are the word, four letters a
 * number; two changes that cancel in a sum do not cancel here (tests/table.refusedkeys.test.ts).
 */
const STAMP_PER = 9;
let stampN = new Float64Array(0);
let stampW = new Uint16Array(stampN.buffer);
const stampOf = (list: readonly Thing[], t: Thing, home: Home): string => {
  const need = (list.length + 3) * STAMP_PER;
  if (stampN.length < need) {
    stampN = new Float64Array(need * 2);
    stampW = new Uint16Array(stampN.buffer);
  }
  const n = stampN;
  let k = 0;
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    if (!g || g === t || !hasKind(g.kind)) continue;
    n[k] = g.p[0]; n[k + 1] = g.p[1]; n[k + 2] = g.p[2];
    n[k + 3] = g.q[0]; n[k + 4] = g.q[1]; n[k + 5] = g.q[2]; n[k + 6] = g.q[3];
    n[k + 7] = halfOf(g);
    n[k + 8] = i * 32 + (g.where === "table" ? 1 : 0) + (g.heldBy === null ? 2 : 0) + (g.data?.path ? 4 : 0) + (typeof g.data?.takeSince === "number" ? 8 : 0) + (g.data?.tip === true ? 16 : 0);
    k += STAMP_PER;
  }
  n[k] = t.p[0]; n[k + 1] = t.p[1]; n[k + 2] = t.p[2];
  n[k + 3] = t.q[0]; n[k + 4] = t.q[1]; n[k + 5] = t.q[2]; n[k + 6] = t.q[3];
  n[k + 7] = t.data?.tip === true ? 1 : 0;
  n[k + 8] = home ? 1 : 0;
  k += STAMP_PER;
  if (home) {
    n[k] = home.at[0]; n[k + 1] = home.at[1];
    n[k + 2] = home.q[0]; n[k + 3] = home.q[1]; n[k + 4] = home.q[2]; n[k + 5] = home.q[3];
    k += 6;
  }
  let word = "";
  const words = k * 4;
  for (let o = 0; o < words; o += 4096) word += String.fromCharCode.apply(null, stampW.subarray(o, Math.min(words, o + 4096)) as unknown as number[]);
  return word;
};
'''
old=s[i:j]
open('/tmp/draft/m7/stamp.old.txt','w').write(old)
s=s[:i]+new+s[j:]
open(p,'w').write(s)
