# B4971: the twelfth card job. The question, written before the job

Written Dec 9, 2026, 6:00:58 AM MT (clock read). Readings only: no file of the game is touched, no size is changed in src (RULED: 512
stays), no bar is moved, no row is retaken or changed. One T4, one submit, 900 s allowed. Nothing here is a mend.

## What is read

Tool: `b4971/twelfth.mjs` with `b4971/twelfth.page.js` (the eleventh's reader with the block "the twelfth" added), outside the repo.
Job: `b4971/job_twelve21.py`. The folder the nine loads read is the one jobs 8 to 11 read (built from cc39f475), because the empty
map was read there; the top-light block of src/world/lights.ts is byte-equal between cc39f475 and 3608ae26 (MEASURED by hash, 5:46 AM).

(2) Nine fresh seated film loads at 512, nothing set. From the page's start to the stop after seat frame 120 the reader asks nothing
of the drawer and makes no call of its own to it. It counts the PAGE'S OWN calls as they pass, for every framebuffer whose depth
attachment is a texture: per frame given, the clears, the depth clears that can write (depth mask on, no discard) and those that
cannot, the draws with a count over 0, the draws with a count of 0, the vertices, the draws that cannot write depth (test off, mask
off or discard), the calls made outside a frame's callback; the first events on it; the call that gave its depth texture room
(internal format, width, height) and any later one. At every frame's edge it reads from the library's own objects (no call to the
drawer) and keeps on change: for each top light castShadow, shown, strength over 0, shadow.autoUpdate, shadow.needsUpdate, mapSize,
its map, the map's framebuffer and texture and whether the framebuffer's depth is that texture; the renderer's shadowMap enabled,
autoUpdate, needsUpdate, type; for each man his root in a scene and shown, his head mount, his head's and his body's shapes (count,
shown, casting, carrying a shadow hook). The same is kept, forced, at each such framebuffer's first depth clear and first draw, and
after seat frames 21 and 120. renderer.render, compile and compileAsync are counted as they are called.
At the stop after frame 120: each map read through its texture (px at 0, px at far, px between) and as a shadow is asked.

(3) At the same stop, at 512 (the nine) and at 1024 (one load, the size set in the reader only): the texture's size and format as
the page gave it room, as the library holds it, and as the drawer says of the framebuffer (status, attachment kind, depth bits,
component type, whether the attachment is the sampled texture); the copy's own size, format, status and bits; and the copy five ways:
(a) as jobs 8 to 11 made it (its own picture not cleared, blitFramebuffer of depth from the map's framebuffer);
(b) its own picture cleared to far first, then the same copy;
(c) its own picture cleared to far, nothing copied;
(d) a picture of the reader's own of the map's kind and size, cleared, half drawn, copied both ways (the tool against itself);
(e) the map's texture hung on a framebuffer of the reader's own and copied from there.
After all of that, and only then: the reader clears each map's depth to far through the page's own framebuffer and reads the
texture; draws half of it at depth 0.5 and reads again; lets twelve frames go and reads the three textures once more.

(4) tests/page.b3635-reload.test.ts as written at 3608ae26 (blob aa259338), no line changed, once:
`npx vitest run --project browser tests/page.b3635-reload.test.ts` in a git tree at 3608ae26 that holds only the files the row needs,
dist beside it built from 3608ae26 with the build's own stamp (its B4837 row reads that). The browser is the card's, through the
launcher named by VRPOKER_BROWSER, as in the twelve card runs the file's head records. Whatever it reads, under the software drawer
both reload rows stay NOT MET by name and the bar 5 s is not moved.

Then, if seconds are left: three film loads more at 512 on the folder built from 3608ae26.

## What each reading would say (written before any is read)

- An empty map (0 at every px at frame 120) whose framebuffer the page cleared and drew into, with depth writes on, in the frames
  before the stop, as in the loads without an empty map: the page's calls do not differ; the difference is below the page.
- An empty map whose framebuffer got no depth clear that can write, or no draw with a count over 0, or whose depth attachment is
  not the texture the library samples, or whose texture was given room again after its last draw: the difference is in the page's
  calls, and the frame and the call are named.
- After the reader's own clear through the map's framebuffer the texture reads far at every px: what goes in through that
  framebuffer comes out through that texture. It still reads 0: it does not.
- (3) Copy (d) reads only 0 at 512 where its source reads whole: the reading tool's copy is at fault at 512, whatever the page does.
  Copy (d) is whole and copy (a) of a whole map is 0: the fault is between the map's framebuffer and its texture, not the tool's copy.
  Copy (b) reads far at every px where (a) reads 0: the copy call writes nothing at 512 and (a) only shows its own unwritten room.
- Three loads, or nine, do not show never.

## Known limits

- The frames of these loads pass through the reader (its counting of the page's calls, a walk of the scene at every frame's edge),
  so their ms are not the eleventh's ms and are not set beside them as equals.
- "Carrying a shadow hook" is read as the shape having an onBeforeShadow of its own; other code than holdTopMaps sets one too.
- Calls outside a frame's callback are counted to the frame given last.
