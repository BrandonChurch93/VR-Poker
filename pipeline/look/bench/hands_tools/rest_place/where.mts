// where.mts: where the player's wrists stand at a tick of a night, on the tree as it stands (a read; nothing written)
const R = `${process.cwd()}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const arg = (name: string, or: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : or; };
const preset = arg("preset", "night.first"), seed = Number(arg("seed", "2")), last = Number(arg("ticks", "4597"));
const night = startNight({ preset, seed });
const w = night.engine.world as any;
const f = (v: number[]) => v.map((x) => x.toFixed(4)).join(", ");
const seen = new Map<string, number>();
for (let t = 1; t <= last; t++) {
  night.engine.step(1);
  for (const s of ["left", "right"]) { const h = w.hands?.[s] ?? w.hands?.hands?.[s]; if (!h) continue; const wr = h.wrist ?? h; const k = `${s} p ${f(wr.p)} q ${f(wr.q)} holds ${JSON.stringify(h.holds ?? null)}`; seen.set(k, (seen.get(k) ?? 0) + 1); }
}
console.log(`preset ${preset} seed ${seed} tick ${last}: keys of world.hands: ${Object.keys(w.hands ?? {}).join(" ")}`);
for (const s of ["left", "right"]) { const h = w.hands?.[s] ?? w.hands?.hands?.[s]; if (!h) { console.log(`${s}: none`); continue; } const wr = h.wrist ?? h; console.log(`AT ${last} ${s}: p ${f(wr.p)} q ${f(wr.q)} curl ${JSON.stringify(h.curl)} holds ${JSON.stringify(h.holds ?? null)} tracked ${h.tracked}`); }
const top = [...seen].sort((a, b) => b[1] - a[1]).slice(0, 6);
for (const [k, n] of top) console.log(`ticks ${n} of ${last}: ${k}`);
const th = (w.things?.list ?? []).filter((x: any) => /^(roll\.You\.0|glass\.You)$/.test(x.id ?? x.name ?? ""));
for (const x of th) console.log(`THING ${x.id ?? x.name} ${JSON.stringify(x.where ?? x.p ?? null).slice(0, 160)} size ${JSON.stringify(x.size ?? null)}`);
