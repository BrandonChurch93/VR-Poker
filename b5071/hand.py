# B5071 (1), BY HAND, never committed: holds a frame back. B5071_HAND=fence:2 answers the page's ask of its fence with
# unsignalled in the second frame given (fence:all in every frame); queue:2 keeps the page's callbacks out of the second frame.
import sys
p = sys.argv[1]; s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)
rep('''    fenceLast: "not asked",
  };
  (window as unknown''', '''    fenceLast: "not asked",
    handFence: false,
  };
  (window as unknown''')
rep('''    const r = getSyncParameter.call(this, sync, pname);
    if (S.rec && pname === 0x9114) {''', '''    let r = getSyncParameter.call(this, sync, pname);
    if (S.rec && pname === 0x9114) {
      if (S.handFence) r = 0x9118; // BY HAND''')
rep('''        const frame = await page.evaluate(
          () =>
            new Promise<FrameRead>((done) => {''', '''        const handNth = HANDSEEN + 1;
        const [hk, hn] = (process.env.B5071_HAND ?? "").split(":");
        const hand = tier === "film" && hk && (hn === "all" || Number(hn) === handNth) ? hk : ""; // BY HAND
        if (hand) console.info(`BY HAND: film frame ${handNth} is held back (${hand})`);
        const frame = await page.evaluate(
          (hand) =>
            new Promise<FrameRead>((done) => {''')
rep('''              S.rec = true;
              S.hold = false;
              for (const cb of S.queue.splice(0)) window.requestAnimationFrame(cb);''', '''              S.rec = true;
              S.hold = false;
              (S as unknown as { handFence: boolean }).handFence = hand === "fence"; // BY HAND
              if (hand !== "queue") for (const cb of S.queue.splice(0)) window.requestAnimationFrame(cb);''')
rep('''              window.requestAnimationFrame(() => {
                S.hold = true;
                S.rec = false;''', '''              window.requestAnimationFrame(() => {
                S.hold = true;
                S.rec = false;
                (S as unknown as { handFence: boolean }).handFence = false; // BY HAND''')
rep('''            }),
        );
''', '''            }),
          hand,
        );
''')
s = s.replace("HANDSEEN", "given" if "let given = 0;" in s else "i")
open(p, 'w').write(s)
