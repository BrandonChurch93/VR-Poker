s = open("/tmp/zz/zz.foldstrip.test.ts").read()
a = s.index("      const out = await page.evaluate(")
b = s.index("      // The same state in Node, through the seat's camera.")
page = '''      const plan = (process.env.PLAN ?? "today:4,5,6,7,8,9,10,11;least:4,5,6,7,8,9,10,11;rise:4,5,6,7,8,9,10,11").split(";").map((p) => { const [way, st] = p.split(":"); return { way: way!, steps: st!.split(",").map(Number) }; });
      const LEAST = [0, 0, 0, 0.0625, 0.0465, 0.0425, 0.0455];
      const out = await page.evaluate(async ([variant, plan, least]: [number, { way: string; steps: number[] }[], number[]]) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const api = (window as any).vrPoker;
        await api.ready;
        const w = api.state();
        const k = 4;
        const t0 = w.tick;
        const since = t0 + 100 * k;
        const idleB = { action: "idle", variant: 0, since: t0, line: null, lineSince: -1 };
        const m = w.men.Sal;
        const was = { action: m.action, variant: m.variant, actionSince: m.actionSince, tick: t0 };
        Object.assign(m, { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: idleB, befores: [idleB], homing: null });
        const glass = w.things.list.filter((t: any) => t.id === "glass.Sal").map((t: any) => `${t.where} on ${t.data.on} (${t.p[0].toFixed(3)},${t.p[1].toFixed(3)},${t.p[2].toFixed(3)})`);
        const stills: { step: number; way: string; tick: number; url: string }[] = [];
        const W = window as any;
        for (const p of plan) for (const step of p.steps) {
          // today: the table off (the guard alone, as the tree stands at fc77bcca); least: the least lift of
          // steps 8 to 11; rise: the table baked in man.ts.
          W.__zzFoldOff = p.way === "today";
          if (p.way === "least") W.__zzFoldLift = least; else delete W.__zzFoldLift;
          W.__zzFoldRedo = true;
          w.tick = since + step * k;
          stills.push({ step, way: p.way, tick: w.tick, url: api.still("eyes") });
        }
        W.__zzFoldOff = false;
        delete W.__zzFoldLift;
        W.__zzFoldRedo = true;
        return { was, t0, since, glass, head: w.hands.head, stills, info: api.info ? { tier: api.info().tier, sceneTier: api.info().sceneTier, samples: api.info().samples, format: api.info().format } : null };
      }, [variant, plan, LEAST] as [number, { way: string; steps: number[] }[], number[]]);
      console.log(`STRIP ${tier} ${W}x${H}; page was ${JSON.stringify(out.was)}; fold variant ${variant} since ${out.since}; info ${JSON.stringify(out.info)}`);
      console.log(`STRIP glass: ${out.glass.join("; ")}; head ${JSON.stringify(out.head)}`);
      for (const s of out.stills) {
        const file = `/tmp/zz/strip3/${tier}.step${s.step}.${s.way}.png`;
        writeFileSync(file, Buffer.from(s.url.split(",")[1]!, "base64"));
        console.log(`STRIP wrote ${file} (tick ${s.tick})`);
      }
'''
c = s.index("      man.dispose();")
node_a = s.index("      const G = globalThis as unknown as { __zzGuardOff?: boolean };")
node = '''      const G = globalThis as unknown as { __zzFoldOff?: boolean; __zzFoldLift?: number[]; __zzFoldRedo?: boolean };
      const names = ["hand_L", "forearm_L"] as const;
      const objs = names.map((n) => man.root.getObjectByName(n)!);
      const idleB: Before = { action: "idle", variant: 0, since: out.t0, line: null, lineSince: -1 };
      const at = (step: number, way: string): THREE.Vector3[] => {
        G.__zzFoldOff = way === "today";
        if (way === "least") G.__zzFoldLift = LEAST; else delete G.__zzFoldLift;
        G.__zzFoldRedo = true;
        const tick = out.since + step * k;
        world.tick = tick;
        Object.assign(world.men.Sal as unknown as Record<string, unknown>, { action: "fold", variant, actionSince: out.since, actionUntil: out.since + 12 * k, cut: false, cutOf: null, before: idleB, befores: [idleB], homing: null });
        man.drawAt(world, tick, {});
        man.root.updateMatrixWorld(true);
        G.__zzFoldOff = false;
        delete G.__zzFoldLift;
        return objs.map((o) => o.getWorldPosition(new THREE.Vector3()));
      };
      const gl = world.things.list.find((t) => t.id === "glass.Sal")!;
      const gTop = px(new THREE.Vector3(gl.p[0], config.seat.tableHeightM + 0.085, gl.p[2])), gFoot = px(new THREE.Vector3(gl.p[0], config.seat.tableHeightM, gl.p[2]));
      console.log(`STRIPPX ${tier} glass.Sal's axis in the picture: top (${gTop[0].toFixed(1)}, ${gTop[1].toFixed(1)}) px, foot (${gFoot[0].toFixed(1)}, ${gFoot[1].toFixed(1)}) px; its 85 mm stand ${Math.hypot(gTop[0] - gFoot[0], gTop[1] - gFoot[1]).toFixed(1)} px tall`);
      for (const way of ["least", "rise"]) for (const step of [4, 5, 6, 7, 8, 9, 10, 11]) {
        const on = at(step, way), off = at(step, "today");
        for (let j = 0; j < names.length; j++) {
          const a = px(on[j]!), b = px(off[j]!);
          const d = on[j]!.clone().sub(off[j]!);
          console.log(`STRIPPX ${tier} ${way.padEnd(5)} step ${String(step).padStart(2)} ${names[j]!.padEnd(9)} | ${way} (${a[0].toFixed(1)}, ${a[1].toFixed(1)}) px | today (${b[0].toFixed(1)}, ${b[1].toFixed(1)}) px | ${way} less today ${(a[0] - b[0]).toFixed(1)} px across, ${(b[1] - a[1]).toFixed(1)} px up, ${Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(1)} px | in the room ${(d.length() * 1000).toFixed(1)} mm, lift ${(d.y * 1000).toFixed(1)} mm`);
        }
      }
'''
s = s[:a] + page + s[b:node_a] + node + s[c:]
h1 = s.index("import { mkdirSync")
s = '''// SCRATCH, never committed (the lead's B4757 (3); needs mend_foldlift.py STAGE=trial FIRST=5 with (1)'s table baked
// in man.ts): stills from the seat of the fold's steps drawn alone, three ways: today (the table off: the guard
// alone), least (the least lift of steps 8 to 11), rise (the baked table, begun on step 5); and where his left
// wrist and forearm stand in the picture each way against today (the same state drawn in Node).
// Env TIER (rough), W, H (1280, 720), VARIANT (1), PLAN ("today:4,5,...;least:...;rise:...").
''' + s[h1:]
old = 'mkdirSync("/tmp/zz/strip", { recursive: true });'
assert s.count(old) == 1
s = s.replace(old, 'mkdirSync("/tmp/zz/strip3", { recursive: true });')
old = '    const steps = (process.env.STEPS ?? "8,9,10,11").split(",").map(Number);\n'
assert s.count(old) == 1
s = s.replace(old, '')
open("/tmp/zz/zz.foldstrip3.test.ts", "w").write(s)
print("written")
