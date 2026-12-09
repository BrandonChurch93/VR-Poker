p='src/scenes/table/draw.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:60]
    s=s.replace(a,b)
rep('''export const TAPE_LIFT_M: Readonly<Record<"rough" | "film", number>> = { rough: 0.001, film: 0 };''','''export const TAPE_LIFT_M: Readonly<Record<"rough" | "film", number>> = { rough: 0.001, film: 0 };

/**
 * THE LINE LIES UNDER WHAT LIES ON IT (the lead's B1630 (4), Dec 6, 2026: "from the seat on both tiers no px of
 * the line shows on a flat thing that lies over it (the ranking card, the house card, a lying playing card)";
 * "The means are yours (the stitch's rise under the thinnest lying thing, or the lying thing drawn over the
 * line)").
 *
 * MEASURED on the two files: the line's stitches rise to 1.402 mm over the felt on rough and 2.096 mm on film;
 * the ranking card is 0.8 mm thick and a playing card 0.3 mm, so the stitches stood through both where either
 * lay over the line. The means taken is the second: the felt is drawn first of all, the line straight after it
 * and writing no depth, and every other shape after the two. So whatever is drawn at a px of the line after it,
 * and is nearer the eye than the felt there, is drawn over the line. The stitches keep their shape, their
 * height and their shadow on bare felt. (A rise under 0.3 mm would have left the line 0.3 mm clear of a card's
 * top at the most: less than the 0.285 mm the tape needed over the rail from the seat, and nothing from 3 m.)
 * What it costs, STATED from the shapes: a thing that stands behind a stitch, within the stitch's own height
 * of it as the eye sees it (some 2 mm on the felt from the seat), is drawn over the stitch's far edge.
 */
export const DRAWN_FIRST: Readonly<Record<string, number>> = { tablefelt: -2, "tablethe-line": -1 };
/** Sets a shape of DRAWN_FIRST to its turn; the line (every turn but the first) gets a material of its own that writes no depth. */
export const drawnUnderWhatLies = (mesh: THREE.Mesh): void => {
  const turn = DRAWN_FIRST[mesh.name];
  if (turn === undefined) return;
  mesh.renderOrder = turn;
  if (turn === Math.min(...Object.values(DRAWN_FIRST))) return;
  const own = (m: THREE.Material): THREE.Material => {
    const copy = m.clone();
    copy.depthWrite = false;
    return copy;
  };
  mesh.material = Array.isArray(mesh.material) ? mesh.material.map(own) : own(mesh.material);
};''')
rep('''        if (obj.name === "tablerailtape") liftTape(obj.geometry, TAPE_LIFT_M[set]);
''','''        if (obj.name === "tablerailtape") liftTape(obj.geometry, TAPE_LIFT_M[set]);
        drawnUnderWhatLies(obj);
''')
open(p,'w').write(s)
