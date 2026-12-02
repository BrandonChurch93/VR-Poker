// THE TABLE OF HEAD SHAPES IS ASKED FOR AT LOAD (the lead, 2 December 2026). A browser may load the
// table a placed sound needs only when the first panner asks for it. The player makes one panner
// when it is made, at load, long before "Sit down", and keeps it. It is joined to nothing: it plays
// nothing and changes nothing that plays. This is on the made-up graph: what was built and joined.
// What a browser does with it is measured by `npm run sound:liveplaced` (src/sound/README.md).
import { describe, expect, it } from "vitest";
import { createSound } from "../src/sound/index";
import { FakeAudio, FakeNode, FakePanner, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";

const page = async () => {
  const site = madeUpSite({});
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
  await sound.prepare();
  await sound.parts().loader?.idle();
  return { audio, sound };
};

describe("the table of head shapes, asked for at load", () => {
  it("makes one panner of the head's kind before Sit down, keeps it, and joins it to nothing", async () => {
    const { audio, sound } = await page();
    // Before the press: the page is silent, and the one panner is there already.
    expect(sound.statsLine()).toContain('silent until "Sit down"');
    const panners = audio.made.filter((n): n is FakePanner => n instanceof FakePanner);
    expect(panners.length).toBe(1);
    expect(panners[0].panningModel).toBe("HRTF");
    expect(sound.parts().player?.tableFirst).toBe(panners[0]);
    // Nothing runs out of it and nothing runs into it.
    expect(panners[0].outputs).toEqual([]);
    expect(panners[0].reaches(audio.destination)).toBe(false);
    for (const n of audio.made) if (n instanceof FakeNode) expect(n.outputs.includes(panners[0])).toBe(false);
    // The press makes no second one, and the kept one stays as it was.
    sound.sitDown();
    await settle();
    expect(audio.made.filter((n) => n instanceof FakePanner)).toEqual(panners);
    expect(panners[0].outputs).toEqual([]);
    // Standing up does not let go of it.
    sound.standUp();
    expect(sound.parts().player?.tableFirst).toBe(panners[0]);
  });
});
