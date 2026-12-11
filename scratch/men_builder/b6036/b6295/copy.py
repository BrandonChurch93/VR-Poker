# B6295 (4): a throwaway copy of tests/men.moneyfar.test.ts with ONE row added that prints the cuts left over
# and every step over its bar. No bar, pin, mark or row of the file is changed in the tree; the copy is read
# once and removed.
import sys
s = open("tests/men.moneyfar.test.ts").read()
s += r'''
describe("B6295", () => {
  it("B6295 the cuts left", async () => {
    const who = MEN[0]!;
    for (const tier of TIERS) {
      const st = await stageOf(who, tier);
      const yawOf = (): number => (((st as unknown as { whole(): Shown }).whole().face?.shoulders?.yaw ?? NaN) * 180) / Math.PI;
      const look = st.looks.find((l) => l.want === 0)!;
      st.lookAt(look.deg);
      console.log(`B6295 ${tier} | stage: seed 2's night (night.first) stepped once; every cut laid by hand at tick ${T0}, ${K} ticks a drawn step; the look's point ${look.deg} degrees round, the shoulders' yaw at rest ${look.yaw.toFixed(2)}`);
      let cuts = 0, cutsOver = 0;
      const sums: Record<string, number> = {};
      for (const name of who.sips) {
        const row = st.sips.get(name)!;
        const sip = { action: "sip", variant: sipVariantOf(name, st.sips.size), since: T0, line: null, lineSince: 0 };
        const whole = (): void => st.write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
        for (const action of MONEY) for (let v = 0; v < variantsOf(action); v++) {
          // the money move from his rest: each wrist's move into each step of its clip, as the file's reader reads it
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
          for (let last = 0; last < row.steps - 1; last++) {
            if (last > row.grab && last < row.back) continue;
            const since = T0 + (last + 1) * K;
            whole();
            let was = st.at(T0 + last * K);
            let yawWas = yawOf();
            const lines: string[] = [];
            let clip = "";
            const walk: string[] = [];
            for (let e = 0; e < CUT_STEPS; e++) {
              st.write({ action, variant: v, actionSince: since, actionUntil: since + 60 * K, before: sip, befores: [sip, st.rest], cut: true, cutOf: sip });
              const at = st.at(since + e * K);
              const n = st.now();
              const yaw = yawOf();
              const phase = n.name === name ? "way" : n.from && n.mix !== undefined && n.mix < 1 ? "mix" : "clip";
              if (n.name !== name && !clip) clip = lastTwo(n.name);
              walk.push(`${e + 1}:${phase}${phase === "way" ? "" : n.step}`);
              for (const side of ["R", "L"] as const) {
                const mm = was[side].distanceTo(at[side]) * 1000;
                const own = phase !== "way" && n.as === "PLAYS" ? (fr[n.step]?.[side] ?? 0) : 0;
                const bar = own > BAR_MM ? own + OWN_STEP_MORE_MM : BAR_MM;
                if (mm > bar) {
                  const where = phase === "way" ? "the sip's own steps" : phase === "mix" ? "the going-over" : "the clip itself";
                  sums[`${side} ${where}`] = (sums[`${side} ${where}`] ?? 0) + 1;
                  lines.push(`B6295 ${tier} |   STEP OVER | wrist ${side} | drawn step ${e + 1} after the cut | ${lastTwo(n.name)} step ${n.step}${phase === "mix" ? ` mix ${Number(n.mix).toFixed(2)}` : ""} | in ${where} | ${mm.toFixed(2)} mm | the clip's own from rest ${own.toFixed(2)} | bar ${bar.toFixed(2)} | over by ${(mm - bar).toFixed(2)} | more than its own by ${(mm - own).toFixed(2)} | shoulders' yaw ${yawWas.toFixed(3)} -> ${yaw.toFixed(3)} degrees, a step of ${(yaw - yawWas).toFixed(3)}`);
                }
              }
              was = at;
              yawWas = yaw;
            }
            cuts += 1;
            if (lines.length) {
              cutsOver += 1;
              console.log(`B6295 ${tier} | CUT ${cutsOver} | ${lastTwo(name)} (${row.steps} steps, grab ${row.grab}, back ${row.back}) cut after step ${last} by "${action}" variant ${v} | the clip it starts ${clip} | steps over ${lines.length} | the 24 drawn steps: ${walk.join(" ")}`);
              for (const l of lines) console.log(l);
            }
          }
        }
      }
      console.log(`B6295 ${tier} | SUMS | cuts ${cuts}, cuts with a step over ${cutsOver} | steps over by wrist and place: ${JSON.stringify(sums)}`);
    }
  }, 600000);
});
'''
assert s.count("now: () => shown.now,") == 1
s = s.replace("now: () => shown.now,", "now: () => shown.now, whole: () => shown,")
open(sys.argv[1], "w").write(s)
print("copy made")
