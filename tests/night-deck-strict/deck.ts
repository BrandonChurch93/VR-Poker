// kit/09 #10. Inspect the physical things, not the game's model of the deck.
// Check the domain independently of the card factory (src/game/cards.ts).
type Item = { kind: string; data?: { rank?: unknown; suit?: unknown } };

export function deckWatch() {
  const seen = new Uint8Array(52);
  let first: number | undefined;
  let last: number | undefined;
  let counted = 0;
  function observe(tick: number, things: readonly Item[]) {
    if (last !== undefined && tick !== last + 1) throw Error(`tick ${tick} after ${last}`);
    seen.fill(0);
    let n = 0;
    for (const thing of things) {
      if (thing.kind !== "card") continue;
      const rank = thing.data?.rank;
      const suit = thing.data?.suit;
      const s = suit === "c" ? 0 : suit === "d" ? 1 : suit === "h" ? 2 : suit === "s" ? 3 : -1;
      if (typeof rank !== "number" || !Number.isInteger(rank) || rank < 2 || rank > 14 || s < 0)
        throw Error(`tick ${tick}: illegal card ${rank}/${suit}`);
      const i = (rank - 2) * 4 + s;
      if (seen[i]) throw Error(`tick ${tick}: duplicate ${rank}/${suit}`);
      seen[i] = 1;
      n++;
    }
    if (n || first !== undefined) {
      if (n !== 52) throw Error(`tick ${tick}: ${n} cards`);
      first ??= tick;
      counted++;
    }
    last = tick;
  }
  function finish(end: number) {
    if (first === undefined) throw Error("deck never introduced");
    if (last !== end || counted !== end - first + 1) throw Error(`incomplete coverage through tick ${end}`);
    return { first, end, counted };
  }
  return { observe, finish };
}
