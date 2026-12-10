import sys
p=sys.argv[1] if len(sys.argv)>1 else 'tests/men.sip.test.ts'; s=open(p).read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n, (s.count(old), old[:80])
    s=s.replace(old,new)
rep('import { lookEased, lookOffsAt,', 'import { BREATH_ACT_CHEST_M } from "../src/scenes/men/breathact";\nimport { lookEased, lookOffsAt,')
rep('interface Shown { now: { name: string; step: number; as: string; from?: unknown }; breathM: number; sipOff: number }',
    'interface Shown { now: { name: string; step: number; as: string; from?: unknown }; breathM: number; sipOff: number; breathAct?: number }')
rep('breathEaseMm: number; breathEaseAt: string; wayHomeMost: number;',
    'breathEaseMm: number; breathEaseAt: string; riseEaseMm: number; riseEaseAt: string; actEaseMm: number; actOverMm: number; actEaseAt: string; chestMm: number; chestAt: string; wayHomeMost: number;')
rep('breathEaseMm: 0, breathEaseAt: "", wayHomeMost: 0 };',
    'breathEaseMm: 0, breathEaseAt: "", riseEaseMm: 0, riseEaseAt: "", actEaseMm: 0, actOverMm: 0, actEaseAt: "", chestMm: 0, chestAt: "", wayHomeMost: 0 };')
rep('let was: { carried: boolean; hold: Pose; name: string; glass: Pose; breathM: number; off: number; cut: boolean } | null = null;',
    'let was: { carried: boolean; hold: Pose; name: string; glass: Pose; breathM: number; actM: number; off: number; cut: boolean } | null = null;')
rep('''          const now = shown.now;
          const row = now.as === "PLAYS" && !now.from ? man.sips.get(now.name) : undefined;''',
'''          const now = shown.now;
          // The breath act's part of the chest's rise as drawn, metres (the drawer has taken the sip's share off it);
          // what is left of `breathM` is the breath's own rise. Donnie's drawer has no breath act: 0.
          const actM = BREATH_ACT_CHEST_M * (shown.breathAct ?? 0);
          const row = now.as === "PLAYS" && !now.from ? man.sips.get(now.name) : undefined;''')
rep('''            if (shown.sipOff > 0 || was.off > 0) { if (step > r.breathEaseMm) { r.breathEaseMm = step; r.breathEaseAt = `tick ${w.tick} ${now.name}@${now.step}`; } }
            else r.breathOwnMm = Math.max(r.breathOwnMm, step);''',
'''            const at = `tick ${w.tick} ${now.name}@${now.step}`;
            if (step > r.chestMm) { r.chestMm = step; r.chestAt = at; }
            if (shown.sipOff > 0 || was.off > 0) {
              if (step > r.breathEaseMm) { r.breathEaseMm = step; r.breathEaseAt = at; }
              // B5809 (2): the two parts of that step apart. The rise's own, and the breath act's against 2.00 mm
              // less the share (the smaller of the step's two shares: the act is drawn less the share of its tick).
              const riseStep = Math.abs(shown.breathM - actM - (was.breathM - was.actM)) * 1000;
              if (riseStep > r.riseEaseMm) { r.riseEaseMm = riseStep; r.riseEaseAt = at; }
              const actStep = Math.abs(actM - was.actM) * 1000;
              const over = actStep - ACT_STEP_MM * (1 - Math.min(1, Math.min(shown.sipOff, was.off)));
              if (actStep > r.actEaseMm) { r.actEaseMm = actStep; r.actEaseAt = at; }
              r.actOverMm = Math.max(r.actOverMm, over);
            } else r.breathOwnMm = Math.max(r.breathOwnMm, step);''')
rep('was = { carried, hold, name: now.name, glass, breathM: shown.breathM, off: shown.sipOff, cut };',
    'was = { carried, hold, name: now.name, glass, breathM: shown.breathM, actM, off: shown.sipOff, cut };')
rep('''mm, through the eases ${r.breathEaseMm.toFixed(2)} mm (${r.breathEaseAt})`,''',
'''mm, through the eases ${r.breathEaseMm.toFixed(2)} mm (${r.breathEaseAt}); ` +
            `B5809 (2), the two parts apart through the eases: the rise's own ${r.riseEaseMm.toFixed(3)} mm (${r.riseEaseAt}; bar ${BREATH[m]}), the breath act's ${r.actEaseMm.toFixed(3)} mm (${r.actEaseAt}; bar ${ACT_STEP_MM.toFixed(2)} less the share, over it by ${Math.max(0, r.actOverMm).toFixed(3)}); ` +
            `the chest's whole step on any drawn step ${r.chestMm.toFixed(3)} mm (${r.chestAt}${CHEST_STEP[m] === undefined ? "" : `; bar ${CHEST_STEP[m]}`})`,''')
rep('''        expect(r.breathEaseMm, `seed ${seed} ${m}: the chest's largest step through the eases, mm (${r.breathEaseAt})`).toBeLessThanOrEqual(BREATH[m]);''',
'''        expect(r.riseEaseMm, `seed ${seed} ${m}: the rise's own part of the chest's largest step through the eases, mm (${r.riseEaseAt})`).toBeLessThanOrEqual(BREATH[m]);
        expect(r.actOverMm, `seed ${seed} ${m}: the breath act's part of a step through the eases, mm over ${ACT_STEP_MM.toFixed(2)} less the share (${r.actEaseAt})`).toBeLessThanOrEqual(1e-9);
        if (CHEST_STEP[m] !== undefined) expect(r.chestMm, `seed ${seed} ${m}: the chest's whole step on any drawn step, mm (${r.chestAt})`).toBeLessThanOrEqual(CHEST_STEP[m]!);''')
rep('''const BREATH: Record<Man, number> = { Vince: 1.5, Donnie: 3 };''',
'''const BREATH: Record<Man, number> = { Vince: 1.5, Donnie: 3 };
/**
 * HOW THE CHEST'S ROW READS (the lead's ruling B5809 (2), Dec 10, 2026). This is a change of the row's reading by
 * the lead's word; it is not a bar met by any clip. Until it the row filed the chest's whole step under "through
 * the eases" wherever a sip's share was over 0 on either side of the step. Vince's breath act (B4063, B4069 (4);
 * src/scenes/men/breathact.ts) sinks his chest 2.00 mm on its first step by its own shape, and where a breath row
 * falls on a step with a share that step was read as the ease's (seed 2, ticks 38,880 to 38,884: 1.78 mm, of
 * which 2.000 mm is the act's and 0.221 mm the rise's). As ruled, the two parts are read apart:
 *   the rise's own part through the eases: at most BREATH, as before (1.5 mm for Vince, 3.0 for Donnie);
 *   the breath act's part on such a step: at most 2.00 mm less the share;
 *   the chest's whole step on every drawn step, with or without a share: at most 2.4 mm (Vince; Donnie's breath
 *   deepens in steps and has no bar of this kind);
 *   tests/men.breathact as it stands.
 * The whole step through the eases is still printed, as before.
 */
const ACT_STEP_MM = 2.0;
const CHEST_STEP: Partial<Record<Man, number>> = { Vince: 2.4 };''')
open(p,'w').write(s)
print('patched',p)
