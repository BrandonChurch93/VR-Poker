# B6660 (2): the words and the forecast, before the one page run

Written at 7:05 PM MT, Dec 11 (the clock, read as this file was written). On the lead's word B6660 (2): "YES: one page run,
no make, nothing written to the tree: read the depth bits the 4-sample target really holds, by the calls you named, at
the step you named; time one step first and say the time; the run stops at 600 s; read the root disk first, no run
under 1,640 MB. Forecast before the run. Then hold." No src line. No bar is moved or reworded; what follows is a
forecast, not a bar.

## What is run

depthbits_b6660.mjs through chain_b6660.sh draw, ONE process, ONE run, on the tip 0743e0b4 in the scratch clone in
shared memory (chain_b6232.sh tip before it, back after it, each its own call, each print kept as a file). One rough
page; the head by route (sha256 cf2fda54cd2315dc); frames 0 to 52 scanned by b6631's own lines; frame 0 timed first and
its time printed; a line every 25 frames. The instant must be frame 46, tick 92, jaw 0.35537, and the aim
[-0.7625, 1.225, 0.072], or nothing is read. Then ONE plain still of c3_seat_l20 is asked of the page, and while the
page draws the head in it the drawer READS, from the renderer's own WebGL2 context:

- the calls named to the lead: DEPTH_BITS of the bound framebuffer; getRenderbufferParameter on its depth attachment
  (internal format, depth size, samples, width, height);
- beside them, of the same framebuffer: STENCIL_BITS, SAMPLES, and getFramebufferAttachmentParameter on the depth,
  stencil and first colour attachments, so that it is known WHICH store the bits belong to;
- ADDED by the builder, reads of the same kind that set nothing: the depth state at that draw (test, func, write,
  range, polygon offset), the near and far of the camera the page hands to that draw with the two depth terms of its
  projection, the renderer's logarithm and turned-about switches, the context's attributes and its name.
  The eye's place and aim are NOT read; the builder's eye stays MADE, not read.

What the read writes to the page: the head's onAfterRender is set for the one still and put back; the renderbuffer
binding is read, set to the attachment for the read, and put back (the print says whether it is back); getError is
called before and after. No material, layer, geometry, light or camera is set beyond setCamera for the still.

Nothing is written to a tree: the drawer runs from this folder's pushed file and imports the tip's tools/lib/page.mjs
by its path; no file is copied into the clone (b6631 copied its drawer in and took it out). The scratch clone is moved
to the tip and back, as in every page run before. The run writes under /dev/shm/mi/b6660 alone; its prints are not
pushed without the lead's word. The words, the drawer and the chain are pushed to agent/mouth-inside-trials before the
run, as the forecast must be; if "nothing written to the tree" was meant to bar that too, it is one commit of three
text files and the cheapest to undo.

The stop: timeout at 600 s on the process, and the drawer stops itself if the clock passes 555 s in the scan. Frame 0's
time is printed but does not stop the run by itself: in b6631 frame 0 took 12.25 s and so forecast 660 s for a run
that took 240 s (frame 0 carries the first compile). No start under root 1,640 MB, shared memory 900 MB, memory
1,500 MB, or over load 4. The drawer was parsed (node --check), not run, before these words were pushed.

## Forecast

- (h1) Frame 0 takes between 8 and 20 s; the whole run under 300 s.
- (h2) The instant is frame 46, tick 92, jaw 0.35537; the aim [-0.7625, 1.225, 0.072].
- (h3) The head is drawn once in the still, into a bound framebuffer that is the target's multisampled one, SAMPLES 4.
- (h4) DEPTH_BITS 24. The depth attachment is a renderbuffer of DEPTH_COMPONENT24, depth size 24, 4 samples.
  STENCIL_BITS 0, no stencil attachment. Its size 1080 x 1080 (the least sure of these: the sampler may draw larger).
- (h5) At the draw: depth test on, func LEQUAL (515), write on, range [0, 1], polygon offset off.
- (h6) The camera at the draw: near 0.05, far 60; projection terms [10] -1.00166806 and [14] -0.100083403; the
  renderer's logarithm and turned-about switches both off.
- (h7) The plain still's sha256 begins f36f01080fceefe5, b6631's plain: the read changed no px.
- (h8) getError reads 0 before and after; the renderbuffer binding is put back.

What each would mean, said before the read. If (h4) and (h6) hold, (b) of B6649 is READ and not by file alone: one
step 0.001506 to 0.001558 mm at the mouth's middle, and the least gap of the sum (6.57 mm, made eye) is 4,334 steps.
If DEPTH_BITS read 16, one step at 1.126 m would be 0.387 mm and that least gap 17 steps: coarser, still parted. If
it read 32 (a float store), the step formula of (b) does not stand as written. If the far read 100 and not 60, one
step is 0.0015 mm still (the far term moves it by under 0.1 %).
