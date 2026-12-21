import { expect, it } from "vitest";
import type { ManState } from "../../src/core/world";
import { wagerHit } from "../../src/scenes/men/wagerhit";

const stroke = { id: "H1.03", event: "hands.slap.donnie", cue: 63, until: 400 };
const replies = { seen: { "H1.03": 63 }, waiting: [stroke] };
const s = { action: "push a bet", actionSince: 40, startledAt: null, replies };

it("does not anticipate delivery, restart on promotion, or ride out of the window", () => {
  for (const cue of [60,61,62,63]) {
    const g = { ...stroke, cue };
    const seen = { "H1.03": cue };
    const first = Math.ceil((cue+2)/4)*4;
    for (let tick=cue-1;tick<=first+32;tick++) {
      const step = Math.floor((tick-first)/4);
      const expected = [.72,1,.55,.18][step] ?? 0;
      expect(wagerHit({ ...s,replies:{ seen,waiting:[g] } },"Donnie",tick,4)).toBe(expected);
      expect(wagerHit({ ...s,replies:{ seen,waiting:[] },gesture:g },"Donnie",tick,4)).toBe(expected);
    }
  }
});

it("requires matching unstarted work, not the voice, an old receipt or a different push", () => {
  const at = (patch: Partial<Parameters<typeof wagerHit>[0]>) =>
    wagerHit({ ...s, ...patch }, "Donnie", 68, 4);
  expect(at({})).toBe(.72);
  for (const man of ["Sal","Vince"] as const) expect(wagerHit(s,man,68,4)).toBe(0);
  for (const action of ["call","raise","lean back","deal"]) expect(at({action})).toBe(0);
  expect(at({ actionSince:64 })).toBe(0);
  expect(at({ startledAt:61 })).toBe(0);
  expect(at({ replies:undefined })).toBe(0);
  expect(at({ replies:{ ...replies,seen:{ "H1.03":62 } } })).toBe(0);
  const changed: Partial<NonNullable<ManState["gesture"]>>[] = [
    { event:undefined },{ event:"hands.pat.donnie" },{ cue:62 },{ id:"H1.09" },
    { since:67 },{ done:true },{ until:68 },
  ];
  for (const delta of changed) {
    expect(at({ replies:{ ...replies,waiting:[] },gesture:{ ...stroke,...delta } })).toBe(0);
  }
  expect(at({ replies:{ ...replies,waiting:[] } })).toBe(0);
});
