# B6223: a scratch copy of tests/men.moneyfar.test.ts with ONE row added that prints, for B6235 (2), each drawn step after the cut against its own bar.
# No bar, pin, mark or row of the file is changed in the tree; the copy is read once and removed.
import sys
s = open("tests/men.moneyfar.test.ts").read()
seq = open("out/work/men/b6036/b6223/seq.ts.txt").read()
s += "\n" + seq + r'''
describe("B6235", () => {
  it("B6235 step 4 against its bar", async () => {
    const st = await stageOf(MEN[0], "rough");
    const name = [...st.sips.keys()].find((n) => n.endsWith("sip.2"))!;
    const row = st.sips.get(name)!;
    const sv = sipVariantOf(name, st.sips.size);
    const look = st.looks.find((l) => l.want === 0)!;
    const LAST = 41, action = "call", v = 2;
    st.lookAt(look.deg);
    // the row's fromRestOf, written again: the call begun from his rest at this look
    const fr: ({ R: number; L: number } | undefined)[] = [];
    let prev: At | null = null;
    for (let e = 0; e < 60; e++) {
      st.write({ action, variant: v, actionSince: T0, actionUntil: T0 + 60 * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
      const p = st.at(T0 + e * K);
      const now = st.now();
      if (prev && now.as === "PLAYS") {
        const was = fr[now.step];
        const d = { R: prev.R.distanceTo(p.R) * 1000, L: prev.L.distanceTo(p.L) * 1000 };
        fr[now.step] = was ? { R: Math.max(was.R, d.R), L: Math.max(was.L, d.L) } : d;
      }
      prev = p;
    }
    console.log(`B6235N from his rest | ${action}.${v} | the right wrist's own move into each step of the clip: ${fr.slice(0, 12).map((x, i) => `${i}: ${x ? x.R.toFixed(2) : "-"}`).join(", ")}`);
    const sip = { action: "sip", variant: sv, since: T0, line: null, lineSince: 0 };
    st.write({ action: "sip", variant: sv, actionSince: T0, actionUntil: T0 + row.steps * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
    let was = st.at(T0 + LAST * K);
    const since = T0 + (LAST + 1) * K;
    for (let e = 0; e < 8; e++) {
      st.write({ action, variant: v, actionSince: since, actionUntil: since + 60 * K, before: sip, befores: [sip, st.rest], cut: true, cutOf: sip });
      const at = st.at(since + e * K);
      const n = st.now();
      const mm = was.R.distanceTo(at.R) * 1000;
      const phase = n.name === name ? "way" : n.from && n.mix !== undefined && n.mix < 1 ? "mix" : "clip";
      const own = phase !== "way" && n.as === "PLAYS" ? (fr[n.step]?.R ?? 0) : 0;
      const bar = own > BAR_MM ? own + OWN_STEP_MORE_MM : BAR_MM;
      console.log(`B6235N drawn step ${e + 1} after the cut | ${n.name} step ${n.step} ${n.as} | ${phase} | R ${mm.toFixed(2)} mm | own from rest ${own.toFixed(2)} | bar ${bar.toFixed(2)} | ${mm > bar ? `OVER by ${(mm - bar).toFixed(2)}` : `under by ${(bar - mm).toFixed(2)}`}`);
      was = at;
    }
  }, 240000);
});
'''
open(sys.argv[1], "w").write(s)
print("copy made")
