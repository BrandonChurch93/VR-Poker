p='src/sound/player.ts'; s=open(p).read()
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:70],s.count(a)); return s.replace(a,b)
s=rep(s,'''  endsAt: number;
  moves: string | null;
}
''','''  endsAt: number;
  moves: string | null;
  /** The ticks a line runs behind the night: it was held and started at its own first sample. 0 for every other voice. */
  behindTicks: number;
}
''')
s=rep(s,'''  const waiting = new Map<string, SoundEvent>();
''','''  const waiting = new Map<string, SoundEvent>();
  /** A held row that waits for more than its file: the night's tick it may start on (see `play`, the tail). */
  const notBefore = new Map<string, number>();
''')
s=rep(s,'''endsAt, moves: row.source !== null && (row.source.startsWith("thing:") || row.source.startsWith("hand:")) ? row.source : null };''','''endsAt, moves: row.source !== null && (row.source.startsWith("thing:") || row.source.startsWith("hand:")) ? row.source : null, behindTicks: fromFirstSample && !row.loop ? lateTicks : 0 };''')
s=rep(s,'''    if (begin(row, late ? lateTicks : 0)) return;
    // A loop, a piece of music or a line whose file is on its way''','''    // THE TAIL (the lead's B3771 (3), on the trial of B3745 (2)): a line that was held runs behind the night
    // by its hold, and the same man's next line, started on the night's tick, would end it that much before
    // its own end. So the next line waits by that lag, and no longer than what is left of the held line; it
    // then starts at its own first sample and runs behind in its turn, until a gap in the man's talk takes
    // the lag up. The night does not move. A third row under the key that comes while this one waits takes
    // its place, as with any held row, and a stop row ends the wait.
    if (row.kind === "line" && row.key !== null && !row.loop) {
      const before = keyed.get(row.key);
      if (before && before.behindTicks > 0 && before.row.kind === "line") {
        const wait = Math.min(before.behindTicks, Math.ceil((before.endsAt - audio.currentTime) * clock.tickHz - 1e-6));
        if (wait > 0) {
          waiting.set(row.key, row);
          notBefore.set(row.key, worldTick + wait);
          loader.want([row.id]);
          void loader.demand?.(row.id, pieceIndexOf(row));
          return;
        }
      }
    }
    if (row.key !== null) notBefore.delete(row.key);
    if (begin(row, late ? lateTicks : 0)) return;
    // A loop, a piece of music or a line whose file is on its way''')
s=rep(s,'''    if (row.action === "stop") {
      waiting.delete(row.key);
''','''    if (row.action === "stop") {
      waiting.delete(row.key);
      notBefore.delete(row.key);
''')
s=rep(s,'''    waiting.clear();
''','''    waiting.clear();
    notBefore.clear();
''')
s=rep(s,'''        if (begin(row, isOnDemand ? 0 : Math.max(0, world.tick - row.tick - 1), !isOnDemand && row.kind === "line")) waiting.delete(key);
        else if (!canCome(row)) {
          // Its file turned out not to be on the site, or not to decode.
          waiting.delete(key);
''','''        // A line that waits for the held line before it (the tail, see `play`) is not started before its tick.
        if ((notBefore.get(key) ?? 0) > world.tick) continue;
        if (begin(row, isOnDemand ? 0 : Math.max(0, world.tick - row.tick - 1), !isOnDemand && row.kind === "line")) {
          waiting.delete(key);
          notBefore.delete(key);
        } else if (!canCome(row)) {
          // Its file turned out not to be on the site, or not to decode.
          waiting.delete(key);
          notBefore.delete(key);
''')
open(p,'w').write(s)
