s=open('/tmp/wg/tests/hands.mouse-reach.test.ts').read()
a='''const STROKE_PLACES: [string, number, number][] = [
  ["stack", -0.05, 0.08],
  ["stack", 0.1, -0.05],
  ["stack", -0.2, -0.2],
  ["keys", 0.0, 0.06],
  ["keys", 0.15, -0.1],
];'''
assert a in s
s=s.replace(a,'''const STROKE_PLACES: [string, number, number][] = [
  ["stack", -0.05, 0.08],
];''')
a='''  it(
    "the last stroke (B1319, 2 c and d): a stack'''
assert a in s
s=s.replace(a,'''  it.only(
    "the last stroke (B1319, 2 c and d): a stack''')
a='''          for (let i = 0; i < commitTicks + 2 && still < 3; i++) {
            b.step(1);
            const now = lies();'''
assert a in s
s=s.replace(a,'''          for (let i = 0; i < commitTicks + 2 && still < 3; i++) {
            b.step(1);
            const now = lies();
            {
              const th = b.world.things.list.find((t) => t.id === id)!;
              const d = th.data as Record<string, unknown>;
              const yaw = (2 * Math.atan2(th.q[1], th.q[3]) * 180) / Math.PI;
              console.log(`DBG ${side} k${b.world.tick - upAt} held ${th.heldBy} where ${th.where} asleep ${th.asleep} p ${th.p.map((v) => v.toFixed(4)).join(" ")} yaw ${yaw.toFixed(2)} v ${th.v.map((v) => v.toFixed(3)).join(" ")} path ${d.path} goN ${d.goN} toX ${d.toX} toZ ${d.toZ} landX ${d.landX} landZ ${d.landZ} offX ${d.offX} offZ ${d.offZ} offCardM ${d.offCardM} keys ${Object.keys(d).join(",")}`);
            }''')
open('/tmp/wg/tests/zz.dbg.test.ts','w').write(s)
