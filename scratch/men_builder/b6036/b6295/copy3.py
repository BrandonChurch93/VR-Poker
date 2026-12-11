# B6307 (5): which money cut the trial turns furthest from where feff06f0 has the shoulders. A throwaway copy of
# tests/men.moneyfar.test.ts with ONE row added that prints, for every one of the 468 cuts (rough), the shoulders'
# yaw and the right wrist's step on each of the 24 drawn steps after the cut. Read once on each tree, removed after.
import sys
s = open("tests/men.moneyfar.test.ts").read()
s += r'''
describe("B6307", () => {
  it("B6307 the yaw of every cut", async () => {
    const who = MEN[0]!;
    const st = await stageOf(who, "rough");
    const yawOf = (): number => (((st as unknown as { whole(): Shown }).whole().face?.shoulders?.yaw ?? NaN) * 180) / Math.PI;
    const look = st.looks.find((l) => l.want === 0)!;
    st.lookAt(look.deg);
    for (const name of who.sips) {
      const row = st.sips.get(name)!;
      const sip = { action: "sip", variant: sipVariantOf(name, st.sips.size), since: T0, line: null, lineSince: 0 };
      const whole = (): void => st.write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
      for (const action of MONEY) for (let v = 0; v < variantsOf(action); v++) {
        for (let last = 0; last < row.steps - 1; last++) {
          if (last > row.grab && last < row.back) continue;
          const since = T0 + (last + 1) * K;
          whole();
          let was = st.at(T0 + last * K);
          const yaws: string[] = [yawOf().toFixed(3)], mms: string[] = [], walk: string[] = [];
          for (let e = 0; e < CUT_STEPS; e++) {
            st.write({ action, variant: v, actionSince: since, actionUntil: since + 60 * K, before: sip, befores: [sip, st.rest], cut: true, cutOf: sip });
            const at = st.at(since + e * K);
            const n = st.now();
            yaws.push(yawOf().toFixed(3));
            mms.push((was.R.distanceTo(at.R) * 1000).toFixed(2));
            walk.push(n.name === name ? `way${n.step}` : `${lastTwo(n.name)}:${n.step}`);
            was = at;
          }
          console.log(`B6307Y | ${lastTwo(name)} | after ${last} | ${action} v${v} | yaw ${yaws.join(" ")} | R ${mms.join(" ")} | ${walk.join(" ")}`);
        }
      }
    }
  }, 600000);
});
'''
assert s.count("now: () => shown.now,") == 1
s = s.replace("now: () => shown.now,", "now: () => shown.now, whole: () => shown,")
open(sys.argv[1], "w").write(s)
print("copy made")
