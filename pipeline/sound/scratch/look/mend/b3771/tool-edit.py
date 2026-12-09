p='pipeline/sound/heldlines.mjs'; s=open(p).read()
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:60],s.count(a)); return s.replace(a,b)
s=rep(s,'''// Three prints for each seed and factor:''','''// Six prints for each seed and factor:''')
s=rep(s,'''// Nobody here can hear: these are counts.
''','''//   TAILS (B3771 (3)): of the held lines that the same man's next line ends before their own end, the samples
//     over -45 dB in the part that is cut (from the place the voice is told to end, to the file's end; the voice
//     fades over the player's 0.05 s from that place), and what the next line would wait by.
//   NOTICE (B3771 (5)): for the held lines that are the first line of their row, the ticks between the talk's
//     answer (the line first seen in world.talk.coming) and the line's start.
//   MOST DECODED (B3771 (2)): the most MB of decoded lines alive over the night.
// Nobody here can hear: these are counts.
''')
a=s[s.index('      const cutBy = [];\n'):s.index('      const cutWorst = ')]
b='''      const cutBy = [];
      const fade = parts.TUNING.stopFadeSeconds;
      const lenTicks = (x) => (x.seconds - x.offsetTicks / tickHz) * tickHz;
      for (const h of held) {
        if (h.seconds === null || h.stopAt === null || h.stopAt === undefined) continue;
        // The seconds of the file that were left when the voice was told to end (its fade starts there).
        const left = h.seconds - h.offsetTicks / tickHz - h.intoSeconds - (h.stopAt - fade - h.when);
        if (left <= 1e-9) continue;
        const next = r.rows.find((x) => x.key === h.key && x.readAt > h.readAt);
        const { s: samples } = samplesOf(h.id);
        const from = Math.max(0, samples.length - Math.round(left * RATE));
        let over = 0, top = 0;
        for (let i = from; i < samples.length; i++) { const v = Math.abs(samples[i]); if (v > LINE) over++; if (v > top) top = v; }
        const after = next && !next.stop ? r.rows.find((x) => x.key === h.key && x.readAt > next.readAt) : null;
        // What the next line would wait by: the held line's lag (A), or what is left of the held line if that is less (B).
        const waitA = h.heldTicks;
        const waitB = Math.min(h.heldTicks, Math.ceil(left * tickHz - 1e-9));
        const chains = (wait) => !!(after && !after.stop && next.seconds !== null && next.startedAt !== null && after.readAt < next.startedAt + wait + lenTicks(next));
        cutBy.push({ id: h.id, key: h.key, tick: h.tick, by: !next ? "a row not found" : next.stop ? "a stop row" : `the same man's next line ${next.id}`, nextIsLine: !!(next && !next.stop), nextHeld: !!(next && !next.stop && next.heldTicks > 0), cutMs: left * 1000, samplesOver: over, topDb: top > 0 ? 20 * Math.log10(top) : null, lagMs: h.lagMs, heldTicks: h.heldTicks, waitA, waitB, chainsA: !!(next && !next.stop) && chains(waitA), chainsB: !!(next && !next.stop) && chains(waitB), nightGapMs: next ? (next.readAt - (h.readAt + lenTicks(h))) * TICK_MS : null });
      }
'''
s=s.replace(a,b)
s=rep(s,'''      // ROWS UNDER WAY: a held line that is a later line''','''      const byLine = cutBy.filter((c) => c.nextIsLine);
      const loud = byLine.filter((c) => c.samplesOver > 0);
      console.log(`  TAILS: ended by the same man's next line before their own end ${byLine.length} (by a stop row ${cutBy.length - byLine.length}); with samples over -45 dB in the cut part ${loud.length}${loud.length ? `: ${loud.map((c) => `${c.id} (tick ${c.tick}; ${c.cutMs.toFixed(1)} ms cut, ${c.samplesOver} samples over, loudest ${c.topDb.toFixed(1)} dB; lag ${c.heldTicks} ticks; ${c.by}; it would wait ${c.waitA} ticks by the lag, ${c.waitB} by what is left; the wait reaches a third line: ${c.chainsA ? "yes" : "no"} / ${c.chainsB ? "yes" : "no"})`).join("; ")}` : ""}. Of all ${byLine.length}: would wait by the lag ${byLine.map((c) => c.waitA).join(",") || "none"} ticks; by what is left ${byLine.map((c) => c.waitB).join(",") || "none"} ticks; reach a third line ${byLine.filter((c) => c.chainsA).length} / ${byLine.filter((c) => c.chainsB).length}.`);
      console.log(`  MOST DECODED: ${r.mostMb.toFixed(2)} MB of decoded lines alive at the most over the night (${r.before.decodedLineMegabytes.toFixed(2)} MB at tick 0; ${r.after.decodedLineMegabytes.toFixed(2)} MB at its end).`);
      // ROWS UNDER WAY: a held line that is a later line''')
s=rep(s,'''      const gaps = under.map((u) => u.ticksAfterFirst);''','''      const firsts = held.filter((h) => h.momentId && !under.some((u) => u.id === h.id && u.tick === h.tick));
      const notice = firsts.map((h) => h.noticeTicks ?? 0);
      console.log(`  NOTICE: the ${firsts.length} held lines that are the first line of their row: ticks between the talk's answer and the line's start: least ${notice.length ? Math.min(...notice) : "none"}, median ${middle(notice) ?? "none"}, most ${notice.length ? Math.max(...notice) : "none"}; with 0 or 1 ticks ${notice.filter((n) => n <= 1).length}; with as many ms as their own decode takes or more ${firsts.filter((h) => (h.noticeTicks ?? 0) * TICK_MS >= h.decodeMs).length}. The later lines of a row (${under.length}): ${under.filter((u) => u.noticeTicks * TICK_MS >= u.decodeMs).length} with as many ms of notice as their own decode takes.`);
      const gaps = under.map((u) => u.ticksAfterFirst);''')
s=rep(s,'''under.push({ id: h.id, momentId: h.momentId, ticksAfterFirst: h.tick - first.tick, decodeMs: h.decodeMs });''','''under.push({ id: h.id, tick: h.tick, momentId: h.momentId, ticksAfterFirst: h.tick - first.tick, decodeMs: h.decodeMs, noticeTicks: h.noticeTicks ?? 0 });''')
s=rep(s,'''momentId: h.momentId, decodeMs: h.decodeMs, seconds: h.seconds })), cutBy,''','''momentId: h.momentId, decodeMs: h.decodeMs, seconds: h.seconds, key: h.key, noticeTicks: h.noticeTicks, when: h.when, stopAt: h.stopAt })), mostMb: r.mostMb, firsts: firsts.map((h) => ({ id: h.id, tick: h.tick, noticeTicks: h.noticeTicks, decodeMs: h.decodeMs })), cutBy,''')
open(p,'w').write(s)
