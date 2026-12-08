p='pipeline/sound/lib/heldnight.mjs'; s=open(p).read()
def rep(s,a,b,n=1):
    assert s.count(a)==n,(a[:60],s.count(a)); return s.replace(a,b)
s=rep(s,'''// WHAT IS MADE UP: the clock (one read of the sound's rows a tick, 60 a second; a headset draws 72 to 120 frames a
// second); the audio (FakeAudio: no sample is made, and its clock stands still: what is read is the place in the
// file a voice was started at, which the player counts in ticks); every fetch answers at once (every file is
''','''// WHAT IS MADE UP: the clock (one read of the sound's rows a tick, 60 a second; a headset draws 72 to 120 frames a
// second); the audio (FakeAudio: no sample is made; its clock is set to the night's own time at each read, tick /
// tickHz, so a voice that has played to its end is let go by the player as on the page, and the time a voice is
// told to stop at is read; until B3771 the clock stood still and no voice ended by itself); every fetch answers at once (every file is
''')
s=rep(s,'''decodes: 0, unknownFiles: new Set(), rows: [], starts: [], seenStarts: 0 };''','''decodes: 0, unknownFiles: new Set(), rows: [], starts: [], seenStarts: 0, mostMb: 0 };''')
s=rep(s,'''        ev.run();
        await settle(30);
      }''','''        ev.run();
        await settle(30);
        // The most decoded line bytes alive, read after every decode that lands (the loader lets lines go there).
        rig.mostMb = Math.max(rig.mostMb, rig.loader.stats().decodedLineMegabytes);
      }''')
s=rep(s,'''    rig.before = rig.loader.stats();
''','''    rig.before = rig.loader.stats();
    rig.mostMbBefore = rig.mostMb;
    rig.mostMb = rig.before.decodedLineMegabytes;
''')
s=rep(s,'''  const lineRows = [];
''','''  // The tick a line was first seen in world.talk.coming (the talk has answered with it; it starts on a later tick).
  const comingSeen = new Map();
''')
s=rep(s,'''    const moments = new Map();
    for (const line of w.talk.started ?? []) moments.set(line.lineId, { momentId: line.momentId, endTick: line.endTick, what: line.what });
''','''    const moments = new Map();
    for (const line of w.talk.coming ?? []) if (!comingSeen.has(`${line.lineId}@${line.startTick}`)) comingSeen.set(`${line.lineId}@${line.startTick}`, w.tick);
    for (const line of w.talk.started ?? []) moments.set(line.lineId, { momentId: line.momentId, endTick: line.endTick, what: line.what, noticeTicks: comingSeen.has(`${line.lineId}@${line.startTick}`) ? line.startTick - comingSeen.get(`${line.lineId}@${line.startTick}`) : 0 });
''')
s=rep(s,'''momentId: m ? m.momentId : null, endTick: m ? m.endTick : null });''','''momentId: m ? m.momentId : null, endTick: m ? m.endTick : null, noticeTicks: m ? m.noticeTicks : null });''')
s=rep(s,'''      rig.player.sync(w);
''','''      rig.audio.currentTime = t / clock.tickHz;
      rig.player.sync(w);
''')
s=rep(s,'''rig.starts.push({ id: file.slice(6), atTick: w.tick, offset: s.started.offset, used: false });''','''rig.starts.push({ id: file.slice(6), atTick: w.tick, offset: s.started.offset, when: s.started.when, source: s, used: false });''')
s=rep(s,'''        r.lagMs = r.heldTicks * TICK_MS;
''','''        r.lagMs = r.heldTicks * TICK_MS;
        // The audio's time it started at, and the time the player told it to stop at (null: it played to its end).
        r.when = s.when;
        r.stopAt = s.source.stopped;
''')
s=rep(s,'''return { seed, factor: rig.factor, ticks: t,''','''return { seed, factor: rig.factor, mostMb: rig.mostMb, mostMbBeforeTheNight: rig.mostMbBefore, ticks: t,''')
open(p,'w').write(s)
