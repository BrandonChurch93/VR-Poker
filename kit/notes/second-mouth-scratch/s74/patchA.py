import re,sys
p='tests/world.donnie.mouthpage.test.ts'; t=open(p).read(); n=0
def rep(a,b,count=1):
    global t,n
    c=t.count(a)
    if c!=count: print('MISS',c,'for',a[:90]); sys.exit(1)
    t=t.replace(a,b); n+=1
# header
rep("""// A trial head can be laid under the page without touching the tree: DONNIE_MOUTHPAGE_ROUGH=/path/head.glb and""",
"""// (10) THE EYE (B3429 (2), lead, Dec 8, 2026: "If the place holds from the face's front, the turn's knob is dropped and
//     the rows whose bars were read off the copy are read from the face's front, with the seat's number printed
//     beside"; B3495 (2), lead, Dec 8, 2026, 3:25 AM MT: "The committed rows read from the face's front on both tiers;
//     the seat's numbers printed beside on rough; on film only by the env knob in a second run by hand, not in the
//     gate. No limit lengthened."). The copy of F3 holds him from his face's front; the seat sees him turned by what
//     his headShare leaves. So since this commit every row of this file is read from his face's front: the seat's eye
//     turned about the aim, at the seat's own distance and height, onto his head's forward line (the +z column of his
//     head draw's world matrix at the page's own still; 16.7 degrees at headShare 0.6, 8.9 at 0.8). His look stays on
//     the seat's eye, the box and the angle stay. No bar is moved by this. On rough the same counts from the seat's eye
//     are printed beside each row with no bar (a second set of pictures, about 20 s). On film they are not drawn in the
//     same run: a film run draws for 274 to 359 s before its first row answers and a row's limit is 480 s.
//     DONNIE_MOUTHPAGE_EYE=seat reads this whole file from the seat's eye as it was read up to 769825d7, by hand.
//
// (11) THE OUTLINE'S PX OUTSIDE HIS HEAD (B3495 (3), lead: "first the outline picture from the face's front at 0.6 to
//     name the px at x 0 to 14; then the row red first on the commit it fails on; then the mend that takes only px
//     hanging together with the row."). The outline picture blackens the draws of his head only, and a px counts as
//     tooth when that picture is over Lum 127 there. From his face's front at headShare 0.6 the box's left edge holds
//     the room's wall beside his hair (about 161, 122, 92: Lum 128), and the outline takes it: x 0 to 14 on rough,
//     x 0 to 13 on film (their builder's read, Dec 8, 2026, 3:30 AM MT). The row counts the px the outline takes that no
//     draw of his head can be: the same colour (each channel within 8) in the outline picture and in the parts'
//     picture, where every draw of his head is flat black in the first and flat in a colour of its own in the second
//     (his upper teeth white, then yellow). Red on this commit; the mend is the next.
//
// A trial head can be laid under the page without touching the tree: DONNIE_MOUTHPAGE_ROUGH=/path/head.glb and""")
rep("""// B3074 (3), B3108: the page's own counts on Donnie's upper teeth at his laugh's peak, close from the seat's eye
// (1600 x 900 at 26.3 degrees, as the readers' sheets m110 and m122 hold him), on both tiers.""",
"""// B3074 (3), B3108: the page's own counts on Donnie's upper teeth at his laugh's peak, close (1600 x 900 at 26.3
// degrees, as the readers' sheets m110 and m122 hold him), on both tiers. Up to 769825d7 from the seat's eye; since
// B3429 (2) and B3495 (2) from his face's front, the seat's numbers beside: see (10) below.""")
# consts
rep("""/** (6), B3292 (2): a low point no wider than this many columns, inside the row, is a tip drawn as a point. */
const POINT_COLUMNS = 4;
""","""/** (6), B3292 (2): a low point no wider than this many columns, inside the row, is a tip drawn as a point. */
const POINT_COLUMNS = 4;
/** (10), B3429 (2), B3495 (2): the eye the rows are read from: his face's front, or with DONNIE_MOUTHPAGE_EYE=seat the seat's eye, a run by hand. */
const EYE: "front" | "seat" = process.env.DONNIE_MOUTHPAGE_EYE === "seat" ? "seat" : "front";
/** (11), B3495 (3): px of the outline that are the same in the outline picture and the parts' picture (each channel within this) are no draw of his head. */
const STRAY_WITHIN = 8;
const STRAY_BAR = 0;
""")
# Read
rep("""  meshesSwapped: number;
  shapesSet: number;
}
""","""  meshesSwapped: number;
  shapesSet: number;
  /** (10): the eye the pictures were drawn from, and how far it stands turned about the aim from the seat's eye. */
  eye: number[];
  turnDegrees: number;
  /** (11): px the outline takes that no draw of his head can be. */
  stray: { px: number; columns: number; first: number; last: number };
}
""")
rep("""async function readTier(tier: "rough" | "film"): Promise<{ read: Read; head: string }> {""","""async function readTier(tier: "rough" | "film"): Promise<{ read: Read; seat: Read | null; head: string }> {""")
rep("""      const read = await page.evaluate(async (a: { eye: number[]; aim: number[]; fov: number;""","""      const shoot = (front: boolean): Promise<Read> => page.evaluate(async (a: { front: boolean; stray: number; eye: number[]; aim: number[]; fov: number;""")
rep("""        const mount = root.getObjectByName("donnie_head_mount");
        if (!mount) throw new Error("no donnie_head_mount");
""","""        const mount = root.getObjectByName("donnie_head_mount");
        if (!mount) throw new Error("no donnie_head_mount");
        // (10) from his face's front: the eye turned about the aim, at the seat's distance and height, onto his head's own forward line
        // (the +z column of his head draw's world matrix at the still just drawn); his look stays on the seat's eye
        let eyeUsed: number[] = a.eye, turnDegrees = 0;
        if (a.front) {
          const hd = mount.getObjectByName("head");
          if (!hd) throw new Error("no head draw under donnie_head_mount");
          hd.updateWorldMatrix(true, false);
          const el = hd.matrixWorld.elements as number[];
          const fx = el[8]!, fz = el[10]!, fl = Math.hypot(fx, fz);
          const sx = a.eye[0]! - a.aim[0]!, sz = a.eye[2]! - a.aim[2]!, dist = Math.hypot(sx, sz);
          if (!(fl > 1e-6)) throw new Error("his head's forward line stands upright");
          eyeUsed = [a.aim[0]! + (dist * fx) / fl, a.eye[1]!, a.aim[2]! + (dist * fz) / fl];
          turnDegrees = (Math.acos(Math.max(-1, Math.min(1, (sx * fx + sz * fz) / (dist * fl)))) * 180) / Math.PI;
          api.setCamera(eyeUsed, a.aim, a.fov);
        }
        const eyeSaid = eyeUsed.map((v) => +v.toFixed(4)), turnSaid = +turnDegrees.toFixed(1);
""")
rep("""fall: { leftOuterLight: 0, leftInnerLight: 0, rightOuterLight: 0, rightInnerLight: 0, leftOuterTall: 0, leftInnerTall: 0, rightOuterTall: 0, rightInnerTall: 0 }, meshesSwapped, shapesSet };""",
"""fall: { leftOuterLight: 0, leftInnerLight: 0, rightOuterLight: 0, rightInnerLight: 0, leftOuterTall: 0, leftInnerTall: 0, rightOuterTall: 0, rightInnerTall: 0 }, meshesSwapped, shapesSet, eye: eyeSaid, turnDegrees: turnSaid, stray: { px: 0, columns: 0, first: 0, last: 0 } };
        // (11) the px the outline takes that no draw of his head can be: the same colour in the outline picture and in the parts' picture
        const stray = { px: 0, columns: 0, first: 0, last: 0 };
        for (const c of cols) {
          let n = 0;
          for (let y = c.top; y <= c.end; y++) {
            const i = (y * WW + c.x) * 4;
            if (Math.abs(mask[i]! - partsPic[i]!) <= a.stray && Math.abs(mask[i + 1]! - partsPic[i + 1]!) <= a.stray && Math.abs(mask[i + 2]! - partsPic[i + 2]!) <= a.stray) n++;
          }
          if (n) { if (!stray.px) stray.first = c.x; stray.last = c.x; stray.px += n; stray.columns++; }
        }""")
rep("""          slits: inside.filter((c) => c.light < a.share * median).map((c) => c.x), slitsUnder07: inside.filter((c) => c.light < 0.7 * median).length, meshesSwapped, shapesSet,
        };""","""          slits: inside.filter((c) => c.light < a.share * median).map((c) => c.x), slitsUnder07: inside.filter((c) => c.light < 0.7 * median).length, meshesSwapped, shapesSet,
          eye: eyeSaid, turnDegrees: turnSaid, stray,
        };""")
rep("""      }, { eye: [...SEAT_EYE], aim: [...AIM], fov: FOV,""","""      }, { front, stray: STRAY_WITHIN, eye: [...SEAT_EYE], aim: [...AIM], fov: FOV,""")
rep("""      return { read, head: trial ? `the trial head ${trial}` : "the tree's own head" };""","""      const read = await shoot(EYE === "front");
      // (10) the seat's numbers beside, with no bar: on rough in the same run; on film not drawn here (a film run draws for 274 to 359 s of a row's 480 s)
      const seat = EYE === "front" && tier === "rough" ? await shoot(false) : null;
      return { read, seat, head: trial ? `the trial head ${trial}` : "the tree's own head" };""")
# helpers before describe
rep("""describe("the page's own counts on Donnie's upper teeth at his laugh's peak, close from the seat's eye (1600 x 900 at 26.3 degrees; B3074 (3), B3108)", () => {
  const reads = new Map<string, Promise<{ read: Read; head: string }>>();
  const of = (tier: "rough" | "film"): Promise<{ read: Read; head: string }> => {""","""const ratio = (p: number, q: number): number => +(p / Math.max(1, q)).toFixed(3);

/** (6), B3292 (2): the steps and the hanging points inside the row, the outermost 8 in 100 of its columns at each end left out. */
function stepsAndPoints(r: Read): { outer: number; steps: { x: number; by: number }[]; points: { from: number; to: number; y: number }[] } {
  const outer = Math.max(1, Math.round(r.columns * 0.08));
  return {
    outer,
    points: r.edge.lows.filter((l) => l.to - l.from + 1 <= POINT_COLUMNS && l.from >= r.first + outer && l.to <= r.last - outer),
    steps: r.edge.steps.filter((t) => Math.abs(t.by) >= STEP_PX && t.x - 1 >= r.first + outer && t.x <= r.last - outer),
  };
}

/** (7): the dark at the corners and the row's width, as shares of the mouth's width. */
function cornersOf(r: Read): { rowWide: number; mouth: number; left: number; right: number; row: number } {
  const c = r.corner, rowWide = c.rowLast - c.rowFirst + 1, mouth = rowWide + c.leftGap + c.rightGap;
  return { rowWide, mouth, left: ratio(c.leftGap, mouth), right: ratio(c.rightGap, mouth), row: ratio(rowWide, mouth) };
}

/** (10): the seat's number beside a row's own, with no bar. Nothing is printed where the seat was not drawn (film; the run by hand). */
function beside(tier: string, seat: Read | null, text: (s: Read) => string): void {
  if (seat) console.log(`[mouthpage] ${tier} beside, from the seat's eye, no bar: ${text(seat)}`);
}

describe(`the page's own counts on Donnie's upper teeth at his laugh's peak, close ${EYE === "front" ? "from his face's front, the seat's numbers beside on rough (the seat's eye turned about the aim onto his head's forward line; B3429 (2), B3495 (2))" : "from the seat's eye (DONNIE_MOUTHPAGE_EYE=seat, a run by hand)"} (1600 x 900 at 26.3 degrees; B3074 (3), B3108)`, () => {
  const reads = new Map<string, Promise<{ read: Read; seat: Read | null; head: string }>>();
  const of = (tier: "rough" | "film"): Promise<{ read: Read; seat: Read | null; head: string }> => {""")
# rows: destructure seat everywhere
c=t.count("      const { read: r, head } = await of(tier);\n"); assert c==12,c
t=t.replace("      const { read: r, head } = await of(tier);\n","      const { read: r, seat, head } = await of(tier);\n")
lines=t.split('\n'); out=[]; row=0
keys=[
 "(s) => `the dark over the tooth tops ${s.darkOverTops} px in ${s.darkColumns} of ${s.columns} columns, the tallest run ${s.darkTallest} px`",
 "(s) => `${s.slits.length} columns of ${s.columns} lit under ${SLIT_SHARE} of the row's median (${runsOf(s.slits.map((x) => x - BOX.x0))})`",
 "(s) => `the ends' light ${ratio(s.ends.leftLight, s.ends.middleLight)} and ${ratio(s.ends.rightLight, s.ends.middleLight)} of the middle's`",
 "(s) => `the longest level run ${s.edge.levelRun} px; the rows' own: ${said(s)}`",
 "(s) => `the ends' height ${ratio(s.ends.leftTall, s.ends.middleTall)} and ${ratio(s.ends.rightTall, s.ends.middleTall)} of the middle's`",
 "(s) => `the fall into the corners ${ratio(s.fall.leftOuterLight, s.fall.leftInnerLight)} and ${ratio(s.fall.rightOuterLight, s.fall.rightInnerLight)}`",
 "(s) => `the row's light as lit a mean Lum of ${(s.rowLight * 255).toFixed(1)} over ${s.outlinePx} px`",
 "(s) => `the outer 8 in 100 ${ratio(s.ends.leftOuterTall, s.ends.middleTall)} and ${ratio(s.ends.rightOuterTall, s.ends.middleTall)} of the middle's height`",
 "(s) => `${s.edge.lows.length} low points (${s.edge.lows.map(where).join(\"; \")}; the row stands on x ${s.first - BOX.x0} to ${s.last - BOX.x0})`",
 "(s) => { const q = stepsAndPoints(s); return `${q.steps.length} steps of ${STEP_PX} px or more, ${q.points.length} low points of ${POINT_COLUMNS} columns or fewer${q.points.length ? ` (${q.points.map(where).join(\"; \")})` : \"\"}`; }",
 "(s) => `the taper ${ratio(s.corner.tenth.left, s.corner.tenth.middle)} and ${ratio(s.corner.tenth.right, s.corner.tenth.middle)}, the row as lit on x ${s.corner.rowFirst - BOX.x0} to ${s.corner.rowLast - BOX.x0}`",
 "(s) => { const q = cornersOf(s); return `the dark at the corners ${q.left} and ${q.right} of a mouth of ${q.mouth} px, the row ${q.row} of it`; }",
]
i=0
while i<len(lines):
    L=lines[i]; out.append(L)
    if L=="      const { read: r, seat, head } = await of(tier);":
        # find the first expect( line after; insert beside before it
        j=i+1
        while not lines[j].lstrip().startswith("expect("): out.append(lines[j]); j+=1
        out.append("      beside(tier, seat, %s);"%keys[row]); row+=1; i=j; continue
    i+=1
assert row==12,row
t='\n'.join(out)
# row 1: the eye's own line
a="""      const { read: r, seat, head } = await of(tier);
      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: upper row ${r.columns} columns,"""
assert t.count(a)==1
t=t.replace(a,"""      const { read: r, seat, head } = await of(tier);
      console.log(`[mouthpage] ${tier} eye: ${EYE === "front" ? `his face's front, ${r.eye.join(", ")}: the seat's eye turned ${r.turnDegrees} degrees about the aim onto his head's forward line, his look left on the seat's eye` : `the seat's eye, ${r.eye.join(", ")} (DONNIE_MOUTHPAGE_EYE=seat, a run by hand)`}; the seat's numbers beside: ${seat ? "printed with each row, no bar" : EYE === "front" ? "not drawn in this run (film draws for 274 to 359 s of a row's 480 s; DONNIE_MOUTHPAGE_EYE=seat reads the file from the seat, by hand)" : "these are the seat's"}`);
      console.log(`Donnie ${tier}, the page's still (${head}), laugh's peak, close: upper row ${r.columns} columns,""")
# steps row: use the helper
a="""      const outer = Math.max(1, Math.round(r.columns * 0.08));
      const points = r.edge.lows.filter((l) => l.to - l.from + 1 <= POINT_COLUMNS && l.from >= r.first + outer && l.to <= r.last - outer);
      const steps = r.edge.steps.filter((t) => Math.abs(t.by) >= STEP_PX && t.x - 1 >= r.first + outer && t.x <= r.last - outer);
"""
assert t.count(a)==1; t=t.replace(a,"      const { outer, points, steps } = stepsAndPoints(r);\n")
a="""      const c = r.corner, rowWide = c.rowLast - c.rowFirst + 1, mouth = rowWide + c.leftGap + c.rightGap;
      const left = +(c.leftGap / Math.max(1, mouth)).toFixed(3), right = +(c.rightGap / Math.max(1, mouth)).toFixed(3), row = +(rowWide / Math.max(1, mouth)).toFixed(3);
"""
assert t.count(a)==1; t=t.replace(a,"      const c = r.corner, { rowWide, mouth, left, right, row } = cornersOf(r);\n")
# the new row, last in the loop
a="""`the dark at the corners stands ${left} (left) and ${right} (right) of the mouth's width, the row ${row} of it`).toEqual({ left: true, right: true, row: true });
    }, 480_000);
  }
});"""
assert t.count(a)==1
t=t.replace(a,"""`the dark at the corners stands ${left} (left) and ${right} (right) of the mouth's width, the row ${row} of it`).toEqual({ left: true, right: true, row: true });
    }, 480_000);
    it(`${tier}: no px the outline of his upper row takes stands outside his head's draws (a px the same in the outline picture and in the parts' picture is the room's or his body's, not a tooth; B3495 (3))`, async () => {
      const { read: r, seat, head } = await of(tier);
      console.log(`[mouthpage] ${tier} outline's px outside his head on ${head}: ${r.stray.px} px in ${r.stray.columns} columns${r.stray.px ? ` (x ${r.stray.first - BOX.x0} to ${r.stray.last - BOX.x0})` : ""}, of an outline of ${r.outlinePx} px in ${r.columns} columns on x ${r.first - BOX.x0} to ${r.last - BOX.x0} (bar ${STRAY_BAR}; each channel within ${STRAY_WITHIN} between the outline picture and the parts' picture)`);
      beside(tier, seat, (s) => `the outline's px outside his head ${s.stray.px} px in ${s.stray.columns} columns, of ${s.outlinePx} px in ${s.columns} columns on x ${s.first - BOX.x0} to ${s.last - BOX.x0}`);
      expect(r.columns, "the picture holds his upper row").toBeGreaterThan(60);
      expect(r.stray.px, `px of the outline outside his head's draws, in ${r.stray.columns} columns${r.stray.px ? `, x ${r.stray.first - BOX.x0} to ${r.stray.last - BOX.x0}` : ""}`).toBeLessThanOrEqual(STRAY_BAR);
    }, 480_000);
  }
});""")
open(p,'w').write(t); print('ok',n)
