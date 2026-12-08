p='src/sound/loader.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
rep('''/** The place of an item in the order of loading: its stage and its rank inside the whole order. */
export const loadRank = (id: string, kind: string): { stage: Stage; rank: number } => {''','''/**
 * The game's own sounds of rank 2 and 3 that a line of the code plays (the lead's B2484 (2)). They go ahead
 * of the first night's lines. A sound has no other to take its place: one that is due before its file is
 * asked for is not heard, and a line that is not loaded is passed over by the talk for another. The
 * other sounds of these ranks are played by nothing yet (src/sound/plan.json holds an entry for each) and
 * keep their place after the first night's lines; one of them that is asked for goes to the front.
 * tests/livesound.loader.test.ts holds this list to the plan: a sound that a line of the code comes to play
 * leaves the plan, and that row then asks for it here. The street's three are the room's (B234) and are
 * played on the street's builder's branch: they are here by name.
 */
export const PLAYED_AHEAD: readonly string[] = [
  "cards.riffle",
  "cards.deal",
  "cards.toss",
  "cards.flip",
  "cards.slide",
  "money.push",
  "money.rake",
  "table.knock",
  "keys.drop",
  "lamp.chain",
  "neon.flicker",
  "street.car_pass",
  "street.horn_far",
  "street.siren_pass",
  "lamp.swing",
  "beads.click",
];
const playedAhead: ReadonlySet<string> = new Set(PLAYED_AHEAD);

/**
 * The place of an item in the order of loading: its stage and its rank inside the whole order. `ahead`
 * stands only on a sound of PLAYED_AHEAD: it keeps its rank's number and is asked for after the beds
 * (rank 0) and before the first night's lines (rank 1).
 */
export const loadRank = (id: string, kind: string): { stage: Stage; rank: number; ahead?: true } => {''')
open(p,'w').write(s); print('list applied')
