import { expect, it } from "vitest";
import { HAND_SIDES } from "../src/core/world";
import { cardReturn } from "./card-return";

it.each(HAND_SIDES)("B12367: %s, free throw, retake, seat the card and return to the same fan slot", side => {
  const row = cardReturn(side);
  console.log("RETURN", JSON.stringify(row));
  expect(row.errors).toEqual({});
}, 90_000);

it.each(HAND_SIDES)("B12367: %s, approach and open beside the fan without crossing the other hand", side => {
  const row = cardReturn(side, true);
  console.log("BESIDE", JSON.stringify(row));
  expect(row.errors).toEqual({});
  expect(row.clearance.hands).toBeGreaterThan(0);
}, 90_000);
