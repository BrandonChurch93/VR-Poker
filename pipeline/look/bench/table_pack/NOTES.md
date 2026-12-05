## 6. The test

`tests/table.pack-rough.test.ts` runs the tool on the two committed rough files into a temp folder: names kept, triangle counts, UVs inside 0 to 1, one material and three pictures a sheet, the cards' own pictures byte for byte, the same bytes on a second run, the two merged shapes with their parts' triangles, and the refusals (a film file; an output that is an input).

- Shown failing once, MEASURED at 5:27 AM MT: with two lines put into the tool in the working tree only (`at: Date.now()` in each sheet material's `extras`, and `uv[0] += 1` for `table.felt`), 3 of 5 failed: "table.felt: greatest UV: expected 1.4923076629638672 to be less than or equal to 1", the second run's sha256 not the first's, and "table.flat: greatest UV: expected 1.4923076629638672 to be less than or equal to 1". The two lines were taken out again (the tool's sha256 before and after the trial was the same).
- Passing, MEASURED at 5:30 AM MT on the tool as committed: 5 of 5, 13.93 s for the file (`npx vitest run tests/table.pack-rough.test.ts`); the slowest test 4.43 s.
- The repo's timeout for a test is 30 s (`vite.config.ts`); it is not changed. This machine has 4 cores.
- `npx tsc --noEmit`: 0 errors, MEASURED at 5:30 AM MT. The whole `npm test` was not run.

## 7. What the default does not meet, and what is not known

- Memory. The table builder's pin (STATED): not over today's sum. MEASURED: over it, see section 2. Why, MEASURED from the record: (a) the table sheet's places with their gutters are 2,172,296 pixels, which alone are 33.15 MB against today's 33.25; the sheet's unused pixels are the rest; (b) on the solid sheet four of today's materials have a 512x512 colour picture with 256x256 normal and rough-metal pictures (`prop.bbottle.mat`, `prop.bcase.mat`, `prop.roll.mat`; `prop.wbottle.mat` on the clear sheet): a sheet's three pictures are one size here, so those two pictures of each grow fourfold; (c) a picture that repeats is drawn out over more than one repeat (the table's wood: 544x744 for a 512x512 picture).
- `--size table=2048x1024` (the builder's pick) is refused at these scales: the places need 2048x1289. With `--scale table.table.mat=0.8` as well it is still refused, and the tool then prints `table.chairs` and `table.table` at 0.7997 of today's. MEASURED.
- Powers of two would be 2048x2048, 2048x2048 (or 1024x4096) and 1024x1024: 64 + 64 + 16 MB. MEASURED earlier in the session with an older state of the tool; not run again.
- What would bring the sum under today's is a choice for the lead, and is NOT built: the normal and rough-metal pictures of a sheet at a smaller size than its colour picture (those four materials would then be as today, and every material whose normal picture is as large as its colour picture would be coarser in its normal).
- Specular and clearcoat: section 2's table is computed from the materials' numbers. How much of the pair's difference each row makes was NOT measured.
- The pair's largest steps (section 4) are single pixels and small groups on the things on the felt; which of them come from the specular rows above, from the JPEG being written a second time (colour and normal are decoded and written again at quality 90), or from mip levels of a sheet that is not square was NOT taken apart. UNKNOWN.
- A headset was not used. UNKNOWN: anything about the look in a headset.
- The film files were not opened or written (the tool refuses a path with `.film.` in its name; the test holds it to that).
