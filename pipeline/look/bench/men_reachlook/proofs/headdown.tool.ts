// The lead's B1581 (5): over ten nights (night.first, capture, autoplay, seeds 1..10, THE LIST READ), for Vince and
// for Donnie: the letters of their own lines said with the head more than 12 degrees down while the man is not
// acting. Numbers only.
//   npx tsx headdown.ts <tree> [seeds]
// A LETTER: each letter (a to z, any case) of a word of the row's face file (public/faces/<row>.json, `words`:
// [first frame, last frame, text]), spread evenly over the word's frames; its tick is the row's first tick + the
// frame at 60 a second. Rows with no face file or no words are counted by name and carry no letter.
// NOT ACTING: the puppet's own word (src/scenes/sal/puppet/system.ts, `acting`): his action is "idle" or the
// tick is at or past `actionUntil`.
// THE HEAD DOWN: the pitch of the head the faces' reader gives the look on that tick (lookAtTick, head.pitch,
// down is positive), read at his seat at rest (plainSeatedHead, frameOf), not drawn: the clip's own pose of the
// head, the line's nods and the listening are not in it.
import { join as pjoin } from "node:path";
import { existsSync, readFileSync } from "node:fs";
const tree = process.argv[2]!;
const seeds = (process.argv[3] ?? "1,2,3,4,5,6,7,8,9,10").split(",").map(Number);
const at = (p: string) => pjoin(tree, p);
const BAR_DEG = 12;
const main = async () => {
  const { readTheList } = await import(at("src/sound/testing/listread.ts"));
  await readTheList();
  const { startNight } = await import(at("src/capture/worldtake.ts"));
  const { config } = await import(at("src/core/config.ts"));
  const { HEAD_NUMBERS_STATED, lookAtTick } = await import(at("src/faces/index.ts"));
  const { frameOf, plainSeatedHead } = await import(at("src/scenes/sal/puppet/pose.ts"));
  const lines = JSON.parse(readFileSync(at("script/lines.json"), "utf8"));
  const rowOf = new Map<string, any>((Array.isArray(lines) ? lines : lines.lines ?? Object.values(lines)).map((r: any) => [r.id, r]));
  const DEG = 180 / Math.PI;
  const seatOf = (m: string) => ({ eyes: plainSeatedHead(m, config), forward: frameOf(m, config).f, up: [0, 1, 0] });
  const lettersOf = new Map<string, Map<number, number> | null>();
  const letters = (id: string): Map<number, number> | null => {
    if (!lettersOf.has(id)) {
      const f = at(`public/faces/${id}.json`);
      let out: Map<number, number> | null = null;
      if (existsSync(f)) {
        const j = JSON.parse(readFileSync(f, "utf8"));
        const hz = j.hz ?? 60;
        if (Array.isArray(j.words) && j.words.length) {
          out = new Map();
          for (const [f0, f1, text] of j.words as [number, number, string][]) {
            const n = (String(text).match(/[A-Za-z]/g) ?? []).length;
            for (let i = 0; i < n; i++) {
              const t = Math.round(((f0 + ((i + 0.5) / n) * (f1 - f0)) * 60) / hz);
              out.set(t, (out.get(t) ?? 0) + 1);
            }
          }
        }
      }
      lettersOf.set(id, out);
    }
    return lettersOf.get(id)!;
  };
  type Sum = { letters: number; notActing: number; down: number; byLook: Record<string, number>; byTo: Record<string, number>; byRow: Record<string, number>; bySet: Record<string, number>; byAge: Record<string, number>; byFrom: Record<string, number>; most: number; mostAt: string; sayings: number; noFile: Set<string>; downByNight: number[] };
  const sums: Record<string, Sum> = {};
  for (const m of ["Vince", "Donnie"]) sums[m] = { letters: 0, notActing: 0, down: 0, byLook: {}, byTo: {}, byRow: {}, bySet: {}, byAge: {}, byFrom: {}, most: 0, mostAt: "", sayings: 0, noFile: new Set(), downByNight: [] };
  const add = (o: Record<string, number>, key: string, n: number) => { o[key] = (o[key] ?? 0) + n; };
  for (const seed of seeds) {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const w = () => night.engine.world as any;
    const key: Record<string, string> = {};
    const lookNow: Record<string, { at: string; since: number }> = {}, lookWas: Record<string, string> = {};
    const before = { Vince: sums.Vince!.down, Donnie: sums.Donnie!.down };
    let t = 0;
    while (!w().game.over && t < 60 * 60 * 90) {
      night.engine.step(1); t++;
      const T = w().tick;
      for (const man of ["Vince", "Donnie"]) {
        const m = w().men[man];
        if (!lookNow[man] || lookNow[man]!.since !== m.lookSince || lookNow[man]!.at !== m.lookAt) { lookWas[man] = lookNow[man]?.at ?? "(none)"; lookNow[man] = { at: String(m.lookAt), since: m.lookSince }; }
        if (!m.lineId) { key[man] = ""; continue; }
        const S = sums[man]!;
        const k = `${m.lineId}@${m.lineSince}`;
        const map = letters(m.lineId);
        if (key[man] !== k) { key[man] = k; S.sayings++; if (!map) S.noFile.add(m.lineId); }
        const n = map?.get(T - m.lineSince) ?? 0;
        if (!n) continue;
        S.letters += n;
        const acting = T < m.actionUntil && m.action !== "idle";
        if (acting) continue;
        S.notActing += n;
        const pitch = lookAtTick(w(), man, T, config, seatOf(man), HEAD_NUMBERS_STATED).head.pitch * DEG;
        if (pitch > S.most) { S.most = pitch; S.mostAt = `seed ${seed} tick ${T} row ${m.lineId} look ${m.lookAt}`; }
        if (pitch <= BAR_DEG) continue;
        S.down += n;
        add(S.byLook, String(m.lookAt), n);
        add(S.byTo, String(rowOf.get(m.lineId)?.to ?? "(no row)"), n);
        add(S.byRow, m.lineId, n);
        add(S.bySet, m.lookSince >= m.lineSince ? "look begun inside the row" : "look begun before the row", n);
        const age = T - m.lookSince;
        add(S.byAge, age <= 12 ? "0 to 12" : age <= 24 ? "13 to 24" : age <= 36 ? "25 to 36" : age <= 60 ? "37 to 60" : "over 60", n);
        add(S.byFrom, lookWas[man] ?? "(none)", n);
      }
    }
    for (const man of ["Vince", "Donnie"]) sums[man]!.downByNight.push(sums[man]!.down - (before as any)[man]);
    console.log(`seed ${seed}: ended ${w().game.over} at tick ${w().tick}`);
  }
  const top = (o: Record<string, number>, n = 12) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${v}`).join(", ") || "none";
  for (const man of ["Vince", "Donnie"]) {
    const S = sums[man]!;
    console.log(`${man}: sayings of his own rows ${S.sayings}; letters ${S.letters}; said while not acting ${S.notActing}; of those with the look's head more than ${BAR_DEG} degrees down ${S.down} (${S.notActing ? ((100 * S.down) / S.notActing).toFixed(2) : "0"}% of the letters not acting)`);
    console.log(`  by night (seeds ${seeds.join(",")}): ${S.downByNight.join(", ")}`);
    console.log(`  by where the look is: ${top(S.byLook)}`);
    console.log(`  by whom the row is said to (script/lines.json, to): ${top(S.byTo)}`);
    console.log(`  by when the look began: ${top(S.bySet)}`);
    console.log(`  by the ticks since that look began: ${top(S.byAge)}`);
    console.log(`  by where the look before it was: ${top(S.byFrom)}`);
    console.log(`  by row: ${top(S.byRow, 20)}`);
    console.log(`  the furthest down the look's head stands on a letter while not acting: ${S.most.toFixed(2)} degrees (${S.mostAt})`);
    console.log(`  rows of his with no face file or no words (no letter counted): ${[...S.noFile].sort().join(", ") || "none"}`);
  }
};
main();
