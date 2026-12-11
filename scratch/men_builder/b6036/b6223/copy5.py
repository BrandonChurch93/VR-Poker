# B6223: a scratch copy of tests/men.moneyfar.test.ts with ONE row added that prints, for B6235 (2), each drawn step after the cut against its own bar.
# No bar, pin, mark or row of the file is changed in the tree; the copy is read once and removed.
import sys
s = open("tests/men.moneyfar.test.ts").read()
seq = open("out/work/men/b6036/b6223/seq.ts.txt").read()
s += "\n" + seq + r'''
describe("B6235", () => {
  it("B6235 where the wrist stands", async () => {
    const st = await stageOf(MEN[0], "rough");
    const name = [...st.sips.keys()].find((n) => n.endsWith("sip.2"))!;
    const row = st.sips.get(name)!;
    const sv = sipVariantOf(name, st.sips.size);
    const look = st.looks.find((l) => l.want === 0)!;
    const LAST = 41, action = "call", v = 2;
    st.lookAt(look.deg);
    const say = (n: Now): string => `${n.name.split(".").slice(-2).join(".")} step ${n.step} ${n.as}${n.from ? " from" : ""}${n.mix !== undefined ? ` mix ${Number(n.mix).toFixed(2)}` : ""}`;
    const P: Record<string, THREE.Vector3> = {};
    const N: Record<string, string> = {};
    const keep = (k: string, at: At): void => { P[k] = at.R.clone(); const w = (st as unknown as { whole(): Record<string, unknown> }).whole(); N[k] = say(st.now()) + " || " + JSON.stringify({ breathAct: w.breathAct, breathM: w.breathM, sipOff: w.sipOff, reached: w.reached, drawn: w.drawn, yaw: (w.face as { shoulders?: { yaw?: number } } | null)?.shoulders?.yaw, order: w.order }); };
    // his rest
    st.write({ action: "idle", variant: 0, actionSince: T0 - 400, actionUntil: T0 - 400 + 4 * K, before: null, befores: [], cut: false, cutOf: null });
    keep("rest", st.at(T0));
    // the call from his rest
    for (let e = 0; e < 5; e++) {
      st.write({ action, variant: v, actionSince: T0, actionUntil: T0 + 60 * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
      keep(`fromrest${e}`, st.at(T0 + e * K));
    }
    // the sip with no cut
    const sip = { action: "sip", variant: sv, since: T0, line: null, lineSince: 0 };
    const whole = (): void => st.write({ action: "sip", variant: sv, actionSince: T0, actionUntil: T0 + row.steps * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
    for (const x of [40, 41, 42, 43]) { whole(); keep(`uncut${x}`, st.at(T0 + x * K)); }
    // the cut, the row's order
    whole(); keep("cut0", st.at(T0 + LAST * K));
    const since = T0 + (LAST + 1) * K;
    for (let e = 0; e < 5; e++) {
      st.write({ action, variant: v, actionSince: since, actionUntil: since + 60 * K, before: sip, befores: [sip, st.rest], cut: true, cutOf: sip });
      keep(`cut${e + 1}`, st.at(since + e * K));
    }
    for (const k of Object.keys(P)) console.log(`B6235W ${k} | ${N[k]} | from his rest ${(P[k]!.distanceTo(P.rest!) * 1000).toFixed(2)} mm | at ${P[k]!.x.toFixed(4)} ${P[k]!.y.toFixed(4)} ${P[k]!.z.toFixed(4)}`);
    const d = (a: string, b2: string): string => `${a} to ${b2}: ${(P[a]!.distanceTo(P[b2]!) * 1000).toFixed(2)} mm`;
    console.log(`B6235W apart | ${[d("cut0", "uncut41"), d("cut1", "uncut42"), d("uncut42", "rest"), d("uncut43", "rest"), d("cut1", "rest"), d("cut2", "fromrest0"), d("cut3", "fromrest1"), d("cut4", "fromrest2"), d("cut5", "fromrest3"), d("fromrest0", "rest")].join("; ")}`);
    console.log(`B6235W steps | from rest: ${[1, 2, 3, 4].map((e) => (P[`fromrest${e}`]!.distanceTo(P[`fromrest${e - 1}`]!) * 1000).toFixed(2)).join(", ")} | the cut: ${[1, 2, 3, 4, 5].map((e) => (P[`cut${e}`]!.distanceTo(P[`cut${e - 1}`]!) * 1000).toFixed(2)).join(", ")}`);
  }, 240000);
});
'''
assert s.count("now: () => shown.now,")==1
s = s.replace("now: () => shown.now,", "now: () => shown.now, whole: () => shown,")
open(sys.argv[1], "w").write(s)
print("copy made")
