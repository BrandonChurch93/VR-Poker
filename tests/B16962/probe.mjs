import { readTheList } from "../../src/sound/testing/listread.ts";
import { playCue } from "./inputs.ts";
console.log((await readTheList()).said);
for(const [seed,end] of [[166,34000],[18,14500],[51,21000],[22,31000],[30,53000]]) {
  const {tally, ...r}=playCue(seed,end);
  const {noOrder, ...ledger}=tally;
  console.log("CUE",JSON.stringify({...r,tally:ledger}));
}
