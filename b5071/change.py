# B5071 (1): the reader's change, applied to tests/page.b4797-uploads.test.ts (the head's reads are added after the reads).
import sys
p = sys.argv[1]; s = open(p).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70]); s = s.replace(a, b)
rep('''const FRAMES = 3;
''', '''const FRAMES = 3;
/** B5071 (1): frames are given until FRAMES of them have drawn, and never more than this many. */
const MOST_GIVEN = 9;
''')
rep('''  fenceAsks: number;
  fenceLast: string;
}
''', '''  fenceAsks: number;
  fenceLast: string;
  /** B5071 (1): which frame given this is (from 1), and the seconds this reader waited on the drawer before it. */
  nth: number;
  waitBefore: number;
}

/** B5071 (1): the frames that drew (the bar is read on these) and the frames given that held no draw. */
interface Read {
  frames: FrameRead[];
  held: FrameRead[];
  given: number;
}
''')
rep('''  const read = async (tier: string): Promise<FrameRead[]> => {''', '''  const read = async (tier: string): Promise<Read> => {''')
rep('''      const frames: FrameRead[] = [];
      for (let i = 0; i < FRAMES; i++) {
        const frame = await page.evaluate(''', '''      // B5071 (1): the page holds back a frame of its own while its fence on the frame before is unsignalled
      // (src/capture/api.ts, the live frame), so a frame given can hold no draw. Frames are given until
      // FRAMES of them have drawn, at most MOST_GIVEN; a held one is printed and read below, not passed over.
      const frames: FrameRead[] = [];
      const held: FrameRead[] = [];
      let given = 0;
      while (frames.length < FRAMES && given < MOST_GIVEN) {
        const frame = await page.evaluate(''')
rep('''                  fenceAsks: S.fenceAsks,
                  fenceLast: S.fenceLast,
                });''', '''                  fenceAsks: S.fenceAsks,
                  fenceLast: S.fenceLast,
                  nth: 0,
                  waitBefore: 0,
                });''')
rep('''        frames.push(frame);
        // B5050 (1): one line a frame given, to tell why a frame holds no draw where one does. A print; nothing is judged on it.
        console.info(
          `B5050 (1) ${tier} frame ${i + 1} given: the page's callbacks run ${frame.ran}; seated ${frame.seated}; context lost in ${frame.lost} of ${frame.drawers} drawers that have drawn; ` +
            `the fence asked ${frame.fenceAsks} times, last answer ${frame.fenceLast}; ${frame.draws} draw calls`,
        );
        waits.push(await waitForDrawer(page));
      }''', '''        given++;
        frame.nth = given;
        frame.waitBefore = waits[waits.length - 1]!;
        (frame.draws > 0 ? frames : held).push(frame);
        // B5050 (1): one line a frame given, to tell why a frame holds no draw where one does. B5071 (1): the wait
        // before it, and a frame with no draw is said HELD. The line is a print; what is judged is in the rows below.
        console.info(
          `B5050 (1) ${tier} frame ${given} given: the page's callbacks run ${frame.ran}; seated ${frame.seated}; context lost in ${frame.lost} of ${frame.drawers} drawers that have drawn; ` +
            `the fence asked ${frame.fenceAsks} times, last answer ${frame.fenceLast}; ${frame.draws} draw calls; the wait before it ${frame.waitBefore.toFixed(2)} s` +
            (frame.draws > 0 ? "" : `; HELD (no draw), ${frame.calls} calls for ${frame.loads} loads`),
        );
        waits.push(await waitForDrawer(page));
      }''')
rep('''          `the drawer waited for ${waits.map((w) => w.toFixed(2)).join(", ")} s; drawn by: ${machine}${frames[0]!.worst.length ? `; first frame's most sent: ${frames[0]!.worst.join(" | ")}` : ""}`,
      );
      return frames;''', '''          `the drawer waited for ${waits.map((w) => w.toFixed(2)).join(", ")} s; drawn by: ${machine}${frames[0]?.worst.length ? `; first frame's most sent: ${frames[0]!.worst.join(" | ")}` : ""}; ` +
          `B5071 (1): ${given} frames given, ${frames.length} drew, ${held.length} held${held.length ? ` (${held.map((h) => `frame ${h.nth}: the fence ${h.fenceLast}`).join("; ")})` : ""}`,
      );
      return { frames, held, given };''')
rep('''    const frames = await read("film");
    expect(frames.length).toBe(FRAMES);
    // The reader's own check, no part of the bar: the page drew in each frame it was given.
    for (const f of frames) expect(f.draws).toBeGreaterThan(0);
''', '''    const { frames, held, given } = await read("film");
    heldAreTheFence("film", held);
    expect(`film: ${frames.length} frames drew of ${given} given`).toBe(`film: ${FRAMES} frames drew of ${given} given`);
''')
rep('''      const frames = await read("rough");
      expect(frames.length).toBe(FRAMES);
      for (const f of frames) expect(f.draws).toBeGreaterThan(0);
''', '''      const { frames, held, given } = await read("rough");
      heldAreTheFence("rough", held);
      expect(`rough: ${frames.length} frames drew of ${given} given`).toBe(`rough: ${FRAMES} frames drew of ${given} given`);
''')
rep('''  it("film: in each of three seated frames''', '''  // The reader's own check (B5071 (1)), no part of the bar. A frame given that holds no draw is the page's own
  // fence unsignalled and nothing else: RED when such a frame prints any other answer. A held frame is not let
  // out of the bar's sum either: what it sent, it sent once. And FRAMES frames must have drawn within MOST_GIVEN.
  const heldAreTheFence = (tier: string, held: FrameRead[]): void => {
    for (const h of held) {
      expect(`${tier} frame ${h.nth}, no draw: the fence ${h.fenceLast}`).toBe(`${tier} frame ${h.nth}, no draw: the fence unsignalled`);
      expect(`${tier} frame ${h.nth}, no draw: ${h.calls} calls for ${h.loads} loads`).toBe(`${tier} frame ${h.nth}, no draw: ${h.loads} calls for ${h.loads} loads`);
    }
  };

  it("film: in each of three seated frames''')
open(p, 'w').write(s)
