# B6295 (4), second print: where the 1.0 mm of the 22 steps comes from. A throwaway copy of
# tests/men.moneyfar.test.ts with ONE row added; nothing of the file is changed in the tree; removed after one run.
import sys
s = open("tests/men.moneyfar.test.ts").read()
s += r'''
describe("B6295", () => {
  it("B6295 where the mm comes from", async () => {
    const who = MEN[0]!;
    const st = await stageOf(who, "rough");
    type W = { breathM?: number; sipOff?: number; reached?: unknown; face?: { shoulders?: { yaw?: number } } | null; breathAct?: number };
    const whole = (): W => (st as unknown as { whole(): W }).whole();
    const look = st.looks.find((l) => l.want === 0)!;
    st.lookAt(look.deg);
    const action = "raise", v = 2;
    const tell = (): string => { const w = whole(); return `breathM ${((w.breathM ?? 0) * 1000).toFixed(3)} mm, breathAct ${w.breathAct ?? 0}, sipOff ${(w.sipOff ?? 0).toFixed(3)}, yaw ${((((w.face?.shoulders?.yaw) ?? NaN) * 180) / Math.PI).toFixed(3)}, reached ${w.reached ? JSON.stringify(w.reached).slice(0, 160) : "null"}`; };
    const step = (a: At, b: At): string => `R ${(a.R.distanceTo(b.R) * 1000).toFixed(2)} mm (up ${((b.R.y - a.R.y) * 1000).toFixed(2)}, flat ${(Math.hypot(b.R.x - a.R.x, b.R.z - a.R.z) * 1000).toFixed(2)})`;
    // (a), (b): from his rest, begun on several ticks
    for (const begin of [0, 11, 22, 33, 43, 44, 54, 65]) {
      const since = T0 + begin * K;
      const rest = { action: "idle", variant: 0, since: since - 400, line: null, lineSince: 0 };
      let prev: At | null = null;
      for (let e = 0; e < 5; e++) {
        st.write({ action, variant: v, actionSince: since, actionUntil: since + 60 * K, before: rest, befores: [rest], cut: false, cutOf: null });
        const p = st.at(since + e * K);
        const n = st.now();
        console.log(`B6295W from rest, begun ${begin} drawn steps after T0 (tick ${since}) | drawing ${e} tick ${since + e * K} | ${lastTwo(n.name)} step ${n.step} ${n.as} | ${prev ? step(prev, p) : "-"} | ${tell()}`);
        prev = p;
      }
    }
    // (c): after the cut of sip.1
    const name = who.sips.find((x) => x.endsWith("sip.1"))!;
    const row = st.sips.get(name)!;
    const sip = { action: "sip", variant: sipVariantOf(name, st.sips.size), since: T0, line: null, lineSince: 0 };
    for (const last of [35, 39, 40, 41]) {
      st.write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
      let was = st.at(T0 + last * K);
      console.log(`B6295W cut after step ${last} | the sip's step ${last} tick ${T0 + last * K} | ${tell()}`);
      const since = T0 + (last + 1) * K;
      for (let e = 0; e < 14; e++) {
        st.write({ action, variant: v, actionSince: since, actionUntil: since + 60 * K, before: sip, befores: [sip, st.rest], cut: true, cutOf: sip });
        const at = st.at(since + e * K);
        const n = st.now();
        console.log(`B6295W cut after step ${last} | drawn step ${e + 1} tick ${since + e * K} | ${lastTwo(n.name)} step ${n.step} ${n.as} | ${step(was, at)} | ${tell()}`);
        was = at;
      }
    }
  }, 600000);
});
'''
assert s.count("now: () => shown.now,") == 1
s = s.replace("now: () => shown.now,", "now: () => shown.now, whole: () => shown,")
open(sys.argv[1], "w").write(s)
print("copy made")
