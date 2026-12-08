import subprocess, sys
s = subprocess.run(['git','show','HEAD:tests/world.donnie.fardots.test.ts'],capture_output=True,text=True,check=True).stdout
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
def out(n): open(f'/tmp/st/{n}.ts','w').write(s)
# ---- A: clause (b) at 1 px (B3934 (1), B3961 (2))
rep('''// its middle, within 2 px of the lips' line. THE LIPS' LINE:''','''// its middle, within 1 px of the lips' line (B3934 (1), lead, Dec 8, 11:59 AM MT: "clause (b) at 1 px in place of 2 (your
// corner px lie 0.1 to 0.7 px from it)"; each row's title says how many px clause (b) took when the row was read on
// the heads named in TOOK_ON, and each row's line prints the live count). THE LIPS' LINE:''')
rep('''            // B3880 (1): every other piece that holds a teeth colour, or lies whole within 2 px of the lips' line, is the opening too''','''            // B3880 (1), B3934 (1): every other piece that holds a teeth colour, or lies whole within LINE_PX of the lips' line, is the opening too''')
rep('''else if (far[id]! <= 2) byLine.push(sizes[id]!);''','''else if (far[id]! <= u.linePx) byLine.push(sizes[id]!);''')
rep('''async (u: { a: string; b: string; W: number; H: number; rim: number[] })''','''async (u: { a: string; b: string; W: number; H: number; rim: number[]; linePx: number })''')
rep('''}, { a: a.url, b: b.url, W, H, rim: a.rim });''','''}, { a: a.url, b: b.url, W, H, rim: a.rim, linePx: LINE_PX });''')
rep('''and by the lips' line ${d.byLine.reduce((a, b) => a + b, 0)} px in ${d.byLine.length} pieces`;''','''and by clause (b), within ${LINE_PX} px of the lips' line, ${d.byLine.reduce((a, b) => a + b, 0)} px in ${d.byLine.length} pieces`;''')
rep('''by the two flat-colour stills; beside it with no bar, the same with the samples off)`''','''by the two flat-colour stills; clause (b) took ${TOOK[tier][tick]} px on ${TOOK_ON[tier]}; beside it with no bar, the same with the samples off)`''')
rep('''const DOTS_BAR = 0;
''','''const DOTS_BAR = 0;
// clause (b) of the opening: a piece counts when every px of it lies, by its middle, within this many px of the lips' line (B3934 (1))
const LINE_PX = 1;
// what clause (b) took, in px, when the rows were read on the heads named in TOOK_ON (each row's line prints the live count beside it)
const TOOK: Record<"rough" | "film", Record<number, number>> = { rough: { 40: 1, 71: 4, 100: 6, 125: 0 }, film: { 40: 0, 71: 0, 100: 0, 125: 8 } };
const TOOK_ON: Record<"rough" | "film", string> = { rough: "rough bb3f2c36", film: "film b48f5f03" };
''')
out('A')
# ---- B: the two classes by distance, the bar on the near one (B3934 (2), B3961 (1))
rep('''his skin lies behind it on the same line (pipeline/mouth/piece_before_skin.py). Eight rows more, bar 0 px; each''','''his skin lies behind it on the same line (pipeline/mouth/piece_before_skin.py). TWO CLASSES (B3934 (2), B3961 (1), lead,
// Dec 8, 12:07 PM MT: "The bar of 0 stands on the NEAR class (under 50 mm: the piece stands before the skin it belongs
// under). The far class (the hollow's wall seen through the open mouth with the head's far side behind it: triangle
// 6942) is printed in each row's line with no bar."): near, the skin's front under 50 mm behind the piece; far, 50 mm
// or farther. Beside them with no bar the tool's own print: at how many of the px a skin triangle with its back to the
// eye lies between the piece and that front. Eight rows more, bar 0 px on the near class; each''')
rep('''interface Before { px: number; at: { x: number; y: number; triangle: number; parts: number[]; mm: number }[]; teethBeside: number; read: number }''','''interface Before { px: number; outside: number; inside: number; at: { x: number; y: number; triangle: number; parts: number[]; mm: number; back: boolean; skin: number }[]; teethBeside: number; read: number; slit: { x: number; y: number; gap: number; of: number }[] }''')
rep('''  const said = (b: Before): string => b.at.map((p) => `${p.x},${p.y} (triangle ${p.triangle}, parts ${p.parts.join(" ")}, the skin ${p.mm} mm behind)`).join("; ") || "none";''','''  const FAR_MM = 50;
  const near = (b: Before): number => b.at.filter((p) => p.mm < FAR_MM).length;
  const classes = (b: Before): string => `near, the skin under ${FAR_MM} mm behind, ${near(b)} px; far, ${FAR_MM} mm or farther, ${b.at.length - near(b)} px, no bar; a skin's back between at ${b.inside} of the ${b.px}`;
  const said = (b: Before): string => b.at.map((p) => `${p.x},${p.y} (triangle ${p.triangle}, parts ${p.parts.join(" ")}, the skin ${p.mm} mm behind, its triangle ${p.skin}${p.back ? ", a back between" : ""})`).join("; ") || "none";''')
rep('''read at their middles: ${BEFORE_BAR} px where the piece's triangle is the nearest facing the eye and his skin's front lies behind it`''','''read at their middles: ${BEFORE_BAR} px where the piece's triangle is the nearest facing the eye and his skin's front lies under ${FAR_MM} mm behind it (the near class; the far class, ${FAR_MM} mm or farther, is printed beside it with no bar)`''')
rep('''the piece before the skin's front at ${t.before.px}: ${said(t.before)}; beside it''','''the piece before the skin's front at ${t.before.px} (${classes(t.before)}): ${said(t.before)}; beside it''')
rep('''with the samples off, of ${off.before.read} px: ${off.before.px}`);''','''with the samples off, of ${off.before.read} px: ${off.before.px} (${classes(off.before)})`);''')
rep('''expect(t.before.px, `the piece before the skin at ${said(t.before)}`).toBeLessThanOrEqual(BEFORE_BAR);''','''expect(near(t.before), `the piece before the skin (${classes(t.before)}) at ${said(t.before)}`).toBeLessThanOrEqual(BEFORE_BAR);''')
out('B')
# ---- C: the lips' line read from the skin's own lip loop (B3961 (3))
rep('''THE LIPS' LINE: the edges of the mouth's piece whose two ends lie at rest
// on points of his skin (the rim the piece is sewn to), each point taken from the page as the game poses it at that
// tick and carried to px by the camera the still is drawn with. If the page gives no such edge the row fails by name.''','''THE LIPS' LINE (B3961 (3), lead, Dec 8,
// 12:07 PM MT: "read it from the skin's own lip loop, not from the piece's sewn rim, so that it does not move when a
// piece is unsewn"): his skin's open edges (an edge that one skin triangle alone holds, points that share a rest place
// taken as one) join into loops; the line is every edge of the loop, or loops, that hold an edge whose two ends are at
// rest also places of points of the mouth's piece. Each point is taken from the page as the game poses it at that
// tick and carried to px by the camera the still is drawn with. If the page gives no such edge the row fails by name.
// (Until B3961 (3) the line was the piece's own edges that lie on skin points; on the landed heads the two are the same
// 35 edges on rough and 81 on film, and a trial that moves the piece's loop back at a corner loses the old line there.)''')
a = s.index('''                const skin = new Set<string>(); for (let i = 0; i < n; i++) if (Math.round(part[i]!) === 0) skin.add(key(i));'''); b = s.index('''              });
            });
            return { url, asked: Array.from(new Set(w.__rbs as number[])), rim, meshes };''')
s = s[:a] + '''                const ids = new Map<string, number>(); const wid = new Int32Array(n);
                for (let i = 0; i < n; i++) { const k = key(i); let id = ids.get(k); if (id === undefined) { id = ids.size; ids.set(k, id); } wid[i] = id; }
                const pieceAt = new Set<number>(); for (let i = 0; i < n; i++) if (Math.round(part[i]!) !== 0) pieceAt.add(wid[i]!);
                const idx = g.index.array as ArrayLike<number>; s.updateWorldMatrix(true, false); const v = s.position.clone();
                const place = (i: number): number[] => { s.getVertexPosition(i, v); v.applyMatrix4(s.matrixWorld); return [v.x, v.y, v.z]; };
                // the skin's open edges, points that share a rest place taken as one
                const held = new Map<string, number[]>();
                for (let t = 0; t + 2 < idx.length; t += 3) {
                  const tri = [idx[t]!, idx[t + 1]!, idx[t + 2]!]; if (tri.some((i) => Math.round(part[i]!) !== 0)) continue;
                  for (const [a, b] of [[tri[0]!, tri[1]!], [tri[1]!, tri[2]!], [tri[2]!, tri[0]!]] as const) {
                    const wa = wid[a]!, wb = wid[b]!; const k = wa < wb ? `${wa},${wb}` : `${wb},${wa}`; const e = held.get(k); if (e) e[0] = e[0]! + 1; else held.set(k, [1, a, b]);
                  }
                }
                const open = Array.from(held.values()).filter((e) => e[0] === 1);
                // joined into loops; the loops that hold an edge the piece is sewn to
                const up = new Map<number, number>(); const top = (x: number): number => { let r = x; while (up.get(r) !== r) r = up.get(r)!; return r; };
                for (const e of open) { const wa = wid[e[1]!]!, wb = wid[e[2]!]!; if (!up.has(wa)) up.set(wa, wa); if (!up.has(wb)) up.set(wb, wb); const ra = top(wa), rb = top(wb); if (ra !== rb) up.set(ra, rb); }
                const lips = new Set<number>(); for (const e of open) if (pieceAt.has(wid[e[1]!]!) && pieceAt.has(wid[e[2]!]!)) lips.add(top(wid[e[1]!]!));
                for (const e of open) if (lips.has(top(wid[e[1]!]!))) rim.push(...place(e[1]!), ...place(e[2]!));
''' + s[b:]
rep('''            // the lips' line: the piece's edges whose two ends lie at rest on points of the skin, as posed now (world places, six numbers an edge)''','''            // the lips' line: the loop of the skin's open edges that the piece is sewn to, as posed now (world places, six numbers an edge)''')
out('C')
# ---- D: the slit, clause (c) (B3954 (4))
rep('''// Why: with his lips all but shut (tick 125)''','''// Or (c), THE SLIT (B3954 (4), lead, Dec 8, 12:05 PM MT: "The four dots on the lips' slit are the skin's own gap: bring
// the slit into the opening's rule"): every px of the piece holds a GAP POINT. Of 8 x 8 points of the px, each at its
// cell's middle, read from the head as the page poses it (pipeline/mouth/piece_before_skin.py, "slit"), a gap point is
// one where the nearest of all triangles on the eye's line (his skin whichever way it faces, the piece and the teeth
// where they face the eye) is the piece's or the teeth's and the first skin triangle behind it has its back to the eye:
// the line comes in between his lips without meeting his skin. Each row's line prints what clause (c) took and, for
// each dot left, its gap points of 64.
// Why: with his lips all but shut (tick 125)''')
rep('''interface Dots { showsAt: number[]; shows: number; pieces: number[]; opening: number; first: number; byTeeth: number[]; byLine: number[]; dots: { x: number; y: number; with: number[]; without: number[] }[] }''','''interface Dots { showsAt: number[]; shows: number; pieces: number[]; opening: number; first: number; byTeeth: number[]; byLine: number[]; bySlit: number[]; dots: { x: number; y: number; with: number[]; without: number[]; piece: number; gap: number }[] }''')
rep('''let opening = 0; const dots: { x: number; y: number; with: number[]; without: number[] }[] = [];''','''let opening = 0; const dots: { x: number; y: number; with: number[]; without: number[]; piece: number; gap: number }[] = [];''')
rep('''without: [B[i * 4]!, B[i * 4 + 1]!, B[i * 4 + 2]!] }); }''','''without: [B[i * 4]!, B[i * 4 + 1]!, B[i * 4 + 2]!], piece: lab[i]!, gap: 0 }); }''')
rep('''opening, first, byTeeth, byLine, dots };''','''opening, first, byTeeth, byLine, bySlit: [] as number[], dots };''')
rep('''fs.writeFileSync(poseFile, JSON.stringify({ eye: EYE, aim: a.aim, fov: FOV, W, H, px: pxs, meshes: a.meshes }));''','''fs.writeFileSync(poseFile, JSON.stringify({ eye: EYE, aim: a.aim, fov: FOV, W, H, px: pxs, dots: d.dots.map((p) => [p.x, p.y]), meshes: a.meshes }));''')
rep('''          fs.rmSync(poseFile, { force: true }); d.showsAt = [];''','''          fs.rmSync(poseFile, { force: true }); d.showsAt = [];
          // B3954 (4), clause (c): a piece of the dots left whose every px holds a gap point is the lips' slit, and counts as the opening
          for (const p of d.dots) p.gap = before.slit.find((q) => q.x === p.x && q.y === p.y)?.gap ?? 0;
          for (const id of Array.from(new Set(d.dots.map((p) => p.piece)))) {
            const mine = d.dots.filter((p) => p.piece === id); if (!mine.every((p) => p.gap > 0)) continue;
            d.bySlit.push(mine.length); d.opening += mine.length; d.dots = d.dots.filter((p) => p.piece !== id);
          }''')
rep('''${d.byLine.reduce((a, b) => a + b, 0)} px in ${d.byLine.length} pieces`;''','''${d.byLine.reduce((a, b) => a + b, 0)} px in ${d.byLine.length} pieces and by clause (c), the slit, ${d.bySlit.reduce((a, b) => a + b, 0)} px in ${d.bySlit.length} pieces`;''')
rep('''`${p.x},${p.y} (${p.with.join(",")} against ${p.without.join(",")})`''','''`${p.x},${p.y} (${p.with.join(",")} against ${p.without.join(",")}; gap points ${p.gap} of 64)`''')
out('D')
