import sys
root=sys.argv[1]
p=root+'/src/scenes/table/cards.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep('''import { type HeadsSaid, clampInRoom, groundAt, halfOf, keepOut, layAt, makeThing, pileAt, pileUnder, thingById, wake } from "./things";''',
'''import { type HeadsSaid, HELD_ROUND, clampInRoom, groundAt, halfOf, heldRound, keepOut, layAt, makeThing, pileAt, pileUnder, thingById, wake } from "./things";''')
rep('''const FAN_AT: Vec3 = [0, 0, 0];
''','''const FAN_AT: Vec3 = [0, 0, 0];
/** Where the fan's middle card was on the tick before, and where it is put now (poseFan's going round; written in place). */
const FAN_WAS: Vec3 = [0, 0, 0];
const FAN_OUT: Vec3 = [0, 0, 0];
''')
rep('''  const tries = heads === undefined ? 1 : FAN_OUT_TRIES;
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (let k = 0; k < tries; k++) {
    let most = 0;
    let mx = 0;
    let my = 0;
    let mz = 0;
    for (let i = 0; i < cards.length; i++) {
      FAN_AT[0] = FAN_SAT[3 * i] + sx;
      FAN_AT[1] = FAN_SAT[3 * i + 1] + sy;
      FAN_AT[2] = FAN_SAT[3 * i + 2] + sz;
      const out = keepOut(FAN_AT, CARD_LONG / 2, CARD_LONG / 2, heads);
      const dx = out[0] - FAN_AT[0];
      const dy = out[1] - FAN_AT[1];
      const dz = out[2] - FAN_AT[2];
      const far = hyp3(dx, dy, dz);
      if (far > most) {
        most = far;
        mx = dx;
        my = dy;
        mz = dz;
      }
      cards[i].p = out;
    }
    if (most === 0) break;
    sx += mx;
    sy += my;
    sz += mz;
  }
  return cards;
};''','''  const tries = heads === undefined ? 1 : FAN_OUT_TRIES;
  // THE FAN GOES ROUND HIS HEAD, NOT THROUGH IT (the lead's B3289 (6), Dec 8, 2026), as a held thing does
  // (queries.ts, carry; things.ts, heldRound). Put out at the nearest side of where the hand is, the fan was
  // put at the head's far side in one tick as the hand passed the head's middle (315 to 491 mm, tests/
  // table.throwman). The middle card is the one read: where it was on the tick before, and where the fan put
  // out whole puts it now. When heldRound sends it round the head, or straight on after it, the whole fan
  // goes by that much, and is put out of every solid once more from there. (`roundX`, `roundZ` on the middle
  // card: where it was put on its way round; `roundHx`, `roundHy`, `roundHz`: where the hand had the fan then.)
  const mid = Math.floor(cards.length / 2);
  const lead = heads !== undefined && cards.length > 0 ? cards[mid] : undefined;
  if (lead) {
    FAN_WAS[0] = lead.p[0];
    FAN_WAS[1] = lead.p[1];
    FAN_WAS[2] = lead.p[2];
  }
  let sx = 0;
  let sy = 0;
  let sz = 0;
  let round = false;
  for (let pass = 0; pass < 2; pass++) {
    for (let k = 0; k < tries; k++) {
      let most = 0;
      let mx = 0;
      let my = 0;
      let mz = 0;
      for (let i = 0; i < cards.length; i++) {
        FAN_AT[0] = FAN_SAT[3 * i] + sx;
        FAN_AT[1] = FAN_SAT[3 * i + 1] + sy;
        FAN_AT[2] = FAN_SAT[3 * i + 2] + sz;
        const out = keepOut(FAN_AT, CARD_LONG / 2, CARD_LONG / 2, heads);
        const dx = out[0] - FAN_AT[0];
        const dy = out[1] - FAN_AT[1];
        const dz = out[2] - FAN_AT[2];
        const far = hyp3(dx, dy, dz);
        if (far > most) {
          most = far;
          mx = dx;
          my = dy;
          mz = dz;
        }
        cards[i].p = out;
      }
      if (most === 0) break;
      sx += mx;
      sy += my;
      sz += mz;
    }
    if (pass > 0 || !lead || heads === undefined) break;
    const d = lead.data;
    const lagging = d.roundX === FAN_WAS[0] && d.roundZ === FAN_WAS[2];
    const ran = lagging ? HELD_ROUND.gain * hyp3(hold.p[0] - Number(d.roundHx), hold.p[1] - Number(d.roundHy), hold.p[2] - Number(d.roundHz)) : 0;
    FAN_OUT[0] = lead.p[0];
    FAN_OUT[1] = lead.p[1];
    FAN_OUT[2] = lead.p[2];
    if (!heldRound(heads, FAN_WAS, FAN_OUT, CARD_LONG / 2, CARD_LONG / 2, lagging, ran > HELD_ROUND.stepM ? ran : HELD_ROUND.stepM)) break;
    round = true;
    sx = FAN_OUT[0] - FAN_SAT[3 * mid];
    sy = FAN_OUT[1] - FAN_SAT[3 * mid + 1];
    sz = FAN_OUT[2] - FAN_SAT[3 * mid + 2];
  }
  if (lead) {
    const d = lead.data;
    if (round) {
      d.roundX = lead.p[0];
      d.roundZ = lead.p[2];
      d.roundHx = hold.p[0];
      d.roundHy = hold.p[1];
      d.roundHz = hold.p[2];
    } else if ("roundX" in d) {
      delete d.roundX;
      delete d.roundZ;
      delete d.roundHx;
      delete d.roundHy;
      delete d.roundHz;
    }
  }
  return cards;
};''')
open(p,'w').write(s)
