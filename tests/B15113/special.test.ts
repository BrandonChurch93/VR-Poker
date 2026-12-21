// Pure routing controls. No activation, controller or ignition run here.
import { expect, it } from "vitest";
import { actOfThrownThing } from "../../src/shop/hears";

const man = "Vince";
it.each([
  ["die","dice"], ["quarter","quarters"], ["dart","darts"], ["ball","ball"],
])("%s still has its own throw response", (kind,item) => {
  expect(actOfThrownThing({kind,data:{}},man)).toEqual({use:{item,kind:"throw_at_man",man}});
});

it("a loose cracker is not its parent string", () => {
  expect(actOfThrownThing({kind:"firecracker",data:{made:"made.1"}},man)).toEqual({
    use:{item:"firecrackers",kind:"throw_single",man,cracker:"made.1"},
  });
});

it("a nut is not its bowl", () => {
  expect(actOfThrownThing({kind:"peanut",data:{}},man)).toEqual({
    hand:{kind:"throw_peanut",man,atHit:true},
  });
});

it("the initial drink classification is not an ordinary object", () => {
  // throwsHeard takes the actual impact's spill row after the table empties it.
  expect(actOfThrownThing({kind:"glass",data:{fill:.5}},man)).toEqual({
    hand:{kind:"drink_splash",man,soundId:"liquid.thrown"},
  });
});
