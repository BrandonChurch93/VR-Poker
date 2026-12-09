import sys
root=sys.argv[1]
p=root+'/tests/table.throwman.test.ts'
s=open(p).read()
a='''  // LETGO'S WAYS AGAINST HIS HEAD (the lead's B3042 (4), B3065 (4)).'''
assert s.count(a)==1
new='''  // THE FAN CARRIED THROUGH HIS HEAD'S MIDDLE (the lead's B3289 (6), Dec 8, 2026: "the fan through his head's
  // middle; a row red first"). The fan is put out of a man whole, at the nearest side of where the hand is
  // (cards.ts, poseFan). As the hand passes the head's middle the nearest side is the far one, and the fan is
  // put there in one tick: what a held thing did before it went round (carriedPast, above). The bars are that
  // row's own: no step in a tick over 50 mm or 2.5 times the hand's; never over 0.4 m from where it sits by
  // the hand; no more than 8 ticks away from a hand that is clear of him; at the hand at the end.
  /** The fan is taken over the felt and carried through the middle of the drawn head and `past` on, `speed` a tick, then 60 ticks at rest. */
  const fanCarriedPast = (d: Drawn, speed: number, past: number) => {
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    (world.men.Vince as unknown as { headDrawn?: Drawn }).headDrawn = d;
    system.init(world, ctx);
    let tick = 0;
    const step = (n = 1) => {
      for (let i = 0; i < n; i++, tick++) {
        world.tick = tick;
        system.step(world, stillInputs(tick, config), tick, ctx);
      }
    };
    const deck = deckCards(world.things).reverse().map(cardOfThing);
    const hands = Object.fromEntries(SEAT_NAMES.map((seat, k) => [seat, [0, 1, 2, 3, 4].map((n) => deck[n * SEAT_NAMES.length + k])])) as Record<SeatName, Card[]>;
    step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
    const o = HAND.gripOffset;
    let at: Vec3 = OVER_FELT;
    const hand = (p: Vec3) => {
      at = p;
      world.hands.right.wrist = { p: [p[0] - o[0], p[1] - o[1], p[2] - o[2]], q: [0, 0, 0, 1] };
    };
    const from = OVER_FELT;
    hand(from);
    world.hands.right.pinch = 1;
    world.hands.right.holds = FAN_ID;
    step(40);
    const cards = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && spotOf(t) === "fan").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    const sat = cards.map((t): Vec3 => [t.p[0] - from[0], t.p[1] - from[1], t.p[2] - from[2]]);
    const mid = Math.floor(cards.length / 2);
    const len = far3(from, d.p);
    const to: Vec3 = [d.p[0] + ((d.p[0] - from[0]) * past) / len, d.p[1] + ((d.p[1] - from[1]) * past) / len, d.p[2] + ((d.p[2] - from[2]) * past) / len];
    const n = Math.max(1, Math.ceil(far3(from, to) / speed));
    const inv: Quat = [-d.q[0], -d.q[1], -d.q[2], d.q[3]];
    const cardLong = kindOf("card").size[2];
    let most = 0;
    let inHead = 0;
    let parted = 0;
    let clearTicks = 0;
    let offMost = 0;
    let was: Vec3 = [cards[mid].p[0], cards[mid].p[1], cards[mid].p[2]];
    for (let i = 1; i <= n + 60; i++) {
      const u = Math.min(1, i / n);
      hand([from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u]);
      step(1);
      const m = cards[mid];
      most = Math.max(most, far3(m.p, was));
      was = [m.p[0], m.p[1], m.p[2]];
      let clear = true;
      let inNow = false;
      for (let k = 0; k < cards.length; k++) {
        const t = cards[k];
        const own = turned(inv, [t.p[0] - d.p[0], t.p[1] - d.p[1], t.p[2] - d.p[2]]);
        if ((own[0] / d.halfM[0]) ** 2 + (own[1] / d.halfM[1]) ** 2 + (own[2] / d.halfM[2]) ** 2 < 1) inNow = true;
        parted = Math.max(parted, far3([t.p[0] - m.p[0], t.p[1] - m.p[1], t.p[2] - m.p[2]], [sat[k][0] - sat[mid][0], sat[k][1] - sat[mid][1], sat[k][2] - sat[mid][2]]));
        const sits: Vec3 = [at[0] + sat[k][0], at[1] + sat[k][1], at[2] + sat[k][2]];
        if (far3(keepOut(sits, cardLong / 2, cardLong / 2, headsOf(world.men)), sits) > 1e-9) clear = false;
      }
      if (inNow) inHead++;
      const off = far3(m.p, [at[0] + sat[mid][0], at[1] + sat[mid][1], at[2] + sat[mid][2]]);
      offMost = Math.max(offMost, off);
      if (clear && off > 0.001) clearTicks++;
    }
    return { n: cards.length, most, inHead, parted, clearTicks, offMost, off: far3(cards[mid].p, [at[0] + sat[mid][0], at[1] + sat[mid][1], at[2] + sat[mid][2]]) };
  };
  it("the fan carried through the middle of his drawn head and on past it goes round his head, not to its far side in one tick: at 20, 40, 80 and 160 mm a tick, upright and leaning, 0.35 m and 1.0 m past, no step of the middle card over 50 mm or 2.5 times the hand's; no card's middle in his head; the fan stays one fan; at the hand at the end", () => {
    const lines: string[] = [];
    const got: { said: string; speed: number; g: ReturnType<typeof fanCarriedPast> }[] = [];
    for (const past of [0.35, 1.0]) {
      for (const speed of [0.02, 0.04, 0.08, 0.16]) {
        for (const [name, d] of [["upright", UPRIGHT], ["leaning", LEANING]] as const) {
          const g = fanCarriedPast(d, speed, past);
          const said = `${name}, ${(speed * 1000).toFixed(0)} mm a tick, ${past.toFixed(2)} m past`;
          got.push({ said, speed, g });
          lines.push(`${said}: the middle card's largest step ${(g.most * 1000).toFixed(1)} mm; from where it sits by the hand at the most ${(g.offMost * 1000).toFixed(1)} mm; a card's middle in his head on ${g.inHead} ticks; parted from the middle card by ${(g.parted * 1000).toFixed(1)} mm at the most; away from a hand clear of him on ${g.clearTicks} ticks; at the end ${(g.off * 1000).toFixed(1)} mm from the hand`);
        }
      }
    }
    console.log(`MEASURED the fan held in the right hand and carried from over the felt through the middle of Vince's drawn head and on past it, then 60 ticks at rest (a tick is ${(1000 / hz).toFixed(2)} ms):\\n  ${lines.join("\\n  ")}`);
    for (const { said, speed, g } of got) {
      expect(g.n, `${said}: cards in the fan`).toBe(5);
      expect(g.inHead, `${said}: ticks with a card's middle in his head`).toBe(0);
      expect(g.parted, `${said}: a card, parted from the middle card`).toBeLessThanOrEqual(0.005);
      expect(g.offMost, `${said}: from where it sits by the hand at the most`).toBeLessThanOrEqual(0.4);
      expect(g.clearTicks, `${said}: ticks away from a hand that is clear of him`).toBeLessThanOrEqual(8);
      expect(g.off, `${said}: from the hand at the end`).toBeLessThanOrEqual(0.001);
      expect(g.most, `${said}: the middle card's largest step in a tick`).toBeLessThanOrEqual(Math.max(0.05, 2.5 * speed));
    }
  }, 60000);

'''
s=s.replace(a,new+a)
open(p,'w').write(s)
