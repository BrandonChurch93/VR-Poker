import { it } from "vitest";
import { readTheList } from "../../src/sound/testing/listread";
import { interrupted } from "./return";

it("loses the throwing controller during fifth-card return, reopens, retakes, trades and deals again", async () => {
  await readTheList();
  console.log(JSON.stringify(interrupted()));
}, 120000);
