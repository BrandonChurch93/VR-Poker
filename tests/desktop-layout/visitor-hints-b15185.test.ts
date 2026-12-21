import { expect, it } from "vitest";
import { copy } from "../../src/copy";

it("B15185 keeps the shared phone notice to one sentence and qualifies the desktop hint", () => {
  const notice = copy.page.phone;
  expect(notice).toMatch(/VR headset or at a desktop computer with a mouse and keyboard/);
  expect(notice).toMatch(/on desktop, try widening the game pane/i);
  expect(notice.match(/[.!?]/g)).toEqual(["."]);
  expect(notice).not.toMatch(/reload|refresh|click|tap|sit down|will unlock/i);
});

it("B15185 distinguishes held cash, a partial payment and a fresh A after a return", () => {
  const a = Object.fromEntries(copy.howTo.pokerKeys).A;
  expect(a).toMatch(/Pay the ante or call.*put down held cash on your side.*partial payment settle first/i);
  expect(a).toMatch(/look away from it and your pile.*if it returns, retry A only on your turn/i);
});
