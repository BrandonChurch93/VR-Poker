# B6223: a scratch copy of tests/men.moneyfar.test.ts with ONE row added that prints the strip's numbers in Node.
# No bar, pin, mark or row of the file is changed in the tree; the copy is read once and removed.
import sys
s = open("tests/men.moneyfar.test.ts").read()
seq = open("out/work/men/b6036/b6223/seq.ts.txt").read()
s += "\n" + seq + r'''
describe("B6223", () => {
  it("B6223 strip numbers", async () => {
    const st = await stageOf(MEN[0], "rough");
    const name = [...st.sips.keys()].find((n) => n.endsWith("sip.2"))!;
    const row = st.sips.get(name)!;
    const sv = sipVariantOf(name, st.sips.size);
    const look = st.looks.find((l) => l.want === 0)!;
    console.log(`B6223N stage | ${name} | steps ${row.steps} grab ${row.grab} back ${row.back} variant ${sv} | look deg ${look.deg} yaw ${look.yaw.toFixed(3)} | T0 ${T0} K ${K}`);
    // the row's own order for this cut (no drawing of steps 39 and 40 before it)
    const LAST = 41;
    const sip = { action: "sip", variant: sv, since: T0, line: null, lineSince: 0 };
    st.lookAt(look.deg);
    st.write({ action: "sip", variant: sv, actionSince: T0, actionUntil: T0 + row.steps * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
    let was = st.at(T0 + LAST * K);
    const since = T0 + (LAST + 1) * K;
    for (let e = 0; e < 8; e++) {
      st.write({ action: "call", variant: 2, actionSince: since, actionUntil: since + 60 * K, before: sip, befores: [sip, st.rest], cut: true, cutOf: sip });
      const at = st.at(since + e * K);
      console.log(`B6223N roworder | drawn step ${e + 1} after the cut | ${st.now().name} step ${st.now().step} | R ${(was.R.distanceTo(at.R) * 1000).toFixed(2)} mm`);
      was = at;
    }
    let cur: any = null;
    const st2 = { ...st, at: (t: number) => (cur = st.at(t)) };
    const prev: Record<string, any> = {};
    b6223Seq(st2, T0, K, sv, row.steps, LAST, "call", 2, (r, tag, kept) => {
      const n = st.now();
      const p = prev[r];
      console.log(`B6223N ${r} | ${tag} | ${n.name} step ${n.step} ${n.as}${n.mix !== undefined && n.mix < 1 ? ` mix ${Number(n.mix).toFixed(2)}` : ""} | R ${p ? (p.R.distanceTo(cur.R) * 1000).toFixed(2) : "-"} mm | ${kept ? "kept" : "ref"}`);
      prev[r] = cur;
    });
  }, 240000);
});
'''
open(sys.argv[1], "w").write(s)
print("copy made")
