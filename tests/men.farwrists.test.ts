// DONNIE'S RIGHT WRIST BEFORE THE GRAB, WITH HIS SHOULDERS TURNED FAR (the lead's ruling B2853, Dec 7, 2026: "the
// share laid by the clip's own step goes onto a commit on your branch, rows first ... Donnie's right wrist, 0 steps
// over 60 mm at every yaw of the 13 looks on both tiers ... The room of 0.5 mm is said in the title; the bar stays
// 60").
//
// What it reads. (1) src/scenes/men/sipyaw.rows.json: the tool's reading (src/scenes/men/sipyaw.tool.ts) of every
// sip of his whole and cut by his rest after each step, at 15 asked turns of the look's shoulders (9 different yaws
// of his: see BETWEEN THE LOOKS below), on both tiers, with a
// wrist's step its way from one drawn step to the next. The file is made by `npx tsx src/scenes/men/sipyaw.tool.ts
// --write` and held to the tree by `--check`; this row reads the file and walks nothing. The bar is the file's own,
// 60 mm (B843 (2)): said here, not tuned toward. (2) The share of the look's turn taken off on each step of his
// three sips before the grab, as his scene asks for it (`lookOffAt` with SIP_RELEASE.Donnie; the clips' rows from
// src/scenes/donnie/built/seconds.json).
//
// NOT what it reads: the nights (tests/men.wrists60.test.ts reads them tick by tick), a sip cut by another action,
// the head, and Vince (tests/men.sipcuthome.test.ts holds his two wrists and Donnie's left).
//
// MEASURED as it stood (agent/whole-game-inhand 5b720bc2, the same on rough and film; the file's rows): 13 steps over
// 60 mm at the shoulders' yaw at rest 12.1 degrees (62.3 mm), 41 at 15.9 (67.2 mm) and 41 at 20.0 (73.0 mm), every
// one before the grab; 0 up to 8.9 (58.2 mm).
// BY PARTS (a scratch copy of the tool on 115cd66b, whose src/scenes/men and src/scenes/donnie are 5b720bc2's; the
// same on both tiers), at 20.0 degrees, sip.2 whole, the clip's step 2: the common share goes 0.104 -> 0.352 in that
// one step, so the shoulders turn 4.96 degrees; the wrist stands 331 mm from the upright through spine_1, so the
// turn alone carries it 28.6 mm; the clip's own step is 46.9 mm; the two point nearly the same way (cosine +0.85);
// together 72.9 mm. Turning the drawn body back by the yaw's step left the clip's own step to within 0.1 mm on
// every step read: no third part. On the clip's steps 1 and 2 the turn adds to the clip's own step; on step 3 the
// cosine is -0.24, from step 4 on -0.9 (the turn works against the clip). Of the 41 steps, 3 are the clip's step 2
// of his three sips whole and 38 are ways home after a cut passing the clip's step 1.
// THE MEND (the next commit): the same whole share laid by the clip's own step, little on steps 1 and 2 and most on
// steps 3 and 4 (SIP_RELEASE.Donnie in src/scenes/men/sip.ts).
//
// BETWEEN THE LOOKS (the lead's B2973 (2) and B2979 (2), Dec 7, 2026). The file's 13 asked looks stood at 8 different
// yaws a man: a look asked beyond a man's span stands at its end (Donnie's shoulders' yaw at rest goes from -2.0 to
// 20.0 degrees, Vince's from -20.0 to 2.2). MEASURED on agent/whole-game-inhand a5ba310d with the tool's row of
// turns asked at every whole degree from -20 to 20 (a tool run; no file of it landed), rough and film alike:
//   Donnie, 23 different yaws: 0 steps of his right wrist over 60 mm; the longest 59.5 mm at 20.0, the end of his
//     span (51.5 mm up to 7.8, then never falling: 53.8 at 12.1, 56.2 at 15.9, 57.5 at 18.0, 57.9 at 19.0); the
//     room 0.5 mm. His left wrist 33.9 mm at the most. Hand and forearm: 0 of 43,392 reads a tier inside the glass.
//   Vince, 24 different yaws: 0 steps of a wrist over 60 mm; the longest 58.6 mm at -16.8 (his right; the file as
//     it stood read 58.4 at -16.1); the room 1.4 mm. Hand and forearm: 0 of 44,520 reads a tier inside the glass.
// So the tool's row of turns got Vince's -17 and Donnie's 19: 15 asked looks, 9 different yaws a man, and this row's
// titles say both numbers. Between two whole degrees nothing is read. No bar's number changed; 60 mm stands.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lookOffAt, SIP_RELEASE, type SipRow } from "../src/scenes/men/sip";

interface Over { stepsOver: number; longestMm: number }
type Wrist = Over & { beforeGrab: Over; between: Over; afterBack: Over; rest: Over };
interface Part { reads: number; readsInWall: number; readsInHollow: number }
interface YawRow { man: string; tier: string; lookDegrees: number; yawAtRest: number; R: Wrist; L: Wrist; hand: Part; forearmAndCuff: Part }

describe("Donnie's right wrist at every turn of the look, whole sips and sips cut after each step (src/scenes/men/sipyaw.rows.json)", () => {
  const file = JSON.parse(readFileSync(new URL("../src/scenes/men/sipyaw.rows.json", import.meta.url), "utf8")) as { barMm: number; insideMm: number; rows: YawRow[] };
  const his = file.rows.filter((r) => r.man === "Donnie");

  it("no step of his right wrist is over 60 mm at any of the 15 asked looks, which stand at 9 different yaws of his shoulders, on either tier (the room is 0.5 mm: the longest is 59.5 mm at 20.0 degrees; the bar stays 60)", () => {
    expect(file.barMm).toBe(60);
    expect(his.length).toBe(30);
    for (const tier of ["rough", "film"]) {
      const rows = his.filter((r) => r.tier === tier);
      expect(rows.length, `${tier}: asked looks`).toBe(15);
      expect(new Set(rows.map((r) => r.yawAtRest)).size, `${tier}: different yaws at rest`).toBe(9);
    }
    const over: string[] = [];
    const longest: Record<string, { mm: number; yaw: number }> = {};
    for (const r of his) {
      const w = r.R;
      if (!longest[r.tier] || w.longestMm > longest[r.tier]!.mm) longest[r.tier] = { mm: w.longestMm, yaw: r.yawAtRest };
      expect(w.beforeGrab.stepsOver + w.between.stepsOver + w.afterBack.stepsOver + w.rest.stepsOver, `${r.tier} ${r.yawAtRest}: the four places hold every step over the bar`).toBe(w.stepsOver);
      if (w.stepsOver > 0 || w.longestMm > file.barMm) {
        over.push(`${r.tier}, look ${r.lookDegrees}, the shoulders' yaw at rest ${r.yawAtRest}: ${w.stepsOver} steps over ${file.barMm} mm (before the grab ${w.beforeGrab.stepsOver}, between ${w.between.stepsOver}, after back ${w.afterBack.stepsOver}, at rest ${w.rest.stepsOver}), the longest ${w.longestMm} mm`);
      }
    }
    console.log(`MEASURED src/scenes/men/sipyaw.rows.json, Donnie's right wrist over his 15 asked looks (9 different yaws): ${Object.entries(longest).map(([tier, v]) => `${tier} the longest step ${v.mm} mm at ${v.yaw} degrees, ${Math.abs(file.barMm - v.mm).toFixed(1)} mm ${v.mm <= file.barMm ? "under" : "over"} the bar`).join("; ")}; rows with a step over the bar ${over.length} of ${his.length}${over.length ? `: ${over.join(" | ")}` : ""}`);
    expect(over).toEqual([]);
  });

  it("at the same 15 asked looks (9 different yaws) his hand and his forearm and cuff have 0 points more than 2 mm inside his standing glass, its wall and its hollow apart (B1161)", () => {
    expect(file.insideMm).toBe(2);
    const inside: string[] = [];
    let reads = 0;
    for (const r of his) for (const [name, p] of [["hand", r.hand], ["forearm and cuff", r.forearmAndCuff]] as const) {
      reads += p.reads;
      expect(p.reads, `${r.tier} ${r.yawAtRest} ${name}: reads`).toBeGreaterThan(0);
      if (p.readsInWall > 0 || p.readsInHollow > 0) inside.push(`${r.tier} ${r.yawAtRest} ${name}: ${p.readsInWall} reads in the wall, ${p.readsInHollow} in the hollow`);
    }
    console.log(`MEASURED src/scenes/men/sipyaw.rows.json, Donnie's hand and forearm against his standing glass: ${reads} reads over ${his.length} rows, with a point more than ${file.insideMm} mm inside ${inside.length}${inside.length ? `: ${inside.join(" | ")}` : ""}`);
    expect(inside).toEqual([]);
  });
});

describe("the share of the look's turn taken off before the grab of Donnie's sips, by the clip's own step", () => {
  const sips = Object.entries((JSON.parse(readFileSync(new URL("../src/scenes/donnie/built/seconds.json", import.meta.url), "utf8")) as { sips: Record<string, SipRow> }).sips);
  const rows = new Map<string, SipRow>(sips);
  const shareAt = (name: string, step: number): number => lookOffAt(rows, { as: "PLAYS", name, step } as never, SIP_RELEASE.Donnie);

  it("his three sips grab at steps 6, 5 and 6", () => {
    expect(sips.map(([name, row]) => `${name} ${row.grab}`)).toEqual(["donnie.action.sip.1 6", "donnie.action.sip.2 5", "donnie.action.sip.3 6"]);
  });

  // The clip's steps 1 and 2 are the two on which the turn adds to the clip's own 46.9 mm (cosine +0.92 and +0.85);
  // by the cosines' law a turn's part of 14.8 mm (2.56 degrees at 331 mm, 0.128 of 20.0 degrees) is what step 2
  // has room for under 60 mm. The largest step of the common share is 0.296 (sip.2, five steps): none is larger here.
  it("on the clip's steps 1 and 2 at most 0.12 of the turn comes off in one step, on no step more than 0.28, and all of it is off by step 5 and stays off to the grab", () => {
    const said: string[] = [];
    for (const [name, row] of sips) {
      const share = Array.from({ length: row.grab + 1 }, (_, s) => shareAt(name, s));
      const steps = share.slice(1).map((v, i) => v - share[i]!);
      said.push(`${name.replace("donnie.action.", "")} (grab ${row.grab}): ${share.map((v) => v.toFixed(3)).join(" ")}`);
      expect(share[0], `${name} step 0`).toBe(0);
      expect(steps[0], `${name}: the share's step on the clip's step 1`).toBeLessThanOrEqual(0.12 + 1e-9);
      expect(steps[1], `${name}: the share's step on the clip's step 2`).toBeLessThanOrEqual(0.12 + 1e-9);
      for (let s = 0; s < steps.length; s++) {
        expect(steps[s], `${name}: the share never falls before the grab (step ${s + 1})`).toBeGreaterThanOrEqual(0);
        expect(steps[s], `${name}: the share's step on the clip's step ${s + 1}`).toBeLessThanOrEqual(0.28 + 1e-9);
      }
      for (let s = 5; s <= row.grab; s++) expect(share[s], `${name} step ${s}`).toBe(1);
      // From the grab to `back` nothing is changed: the look's turn is all off.
      for (let s = row.grab; s <= row.back; s++) expect(shareAt(name, s), `${name} step ${s}`).toBe(1);
    }
    console.log(`MEASURED the share taken off on the clip's steps 0 to the grab: ${said.join("; ")}`);
  });
});
