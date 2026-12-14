PAPER.B7875.150: the drawn skin against the shadow's copy in Vince's and Donnie's rough bodies. MEASURED BY FILE: public/assets/men/vince-body.rough.glb and donnie-body.rough.glb read in place by python3 (nothing written, no copy); pipeline/blender/donnie/rough_pack.json on 0743e0b4. No start. Nothing typed. It calls nothing MET.
The men's builder. 02:28 PM MT, Dec 14 (TZ=America/Boise date).

MISSES FIRST
- Mailed 2:27 PM and withdrawn 2:28 PM: "no scaling on Donnie's skin". His plan paints his skin; the 173/101/70 I counted is his shadow's copy.
- My 2:10 PM counts for Vince (6,456) and Donnie (8,362) took drawn triangles and the shadow's copy together. The split is below, MEASURED.
- My cuff paper's cream 213/180/126 inside Donnie's painted mesh is the shadow's copy of his sleeves (350 triangles); his sleeves as drawn are another mesh, donnie_sleeves, not painted.
- AY1, AY2, AY3 STOOD.

1. HOW THE FILE MARKS IT: each painted mesh is one list of triangles; its node carries "shadowDraw": a start and a count in the index list. Vince: start 14868, count 4500. Donnie: start 20892, count 4194. Before the start is what is drawn; from the start is the shadow's copy. What the world does with shadowDraw is in src/world, NOT READ.
2. VINCE, vince_body, 6,456 triangles, 4,668 points:
- DRAWN, triangles 0 to 4,955 (4,956): skin 1,592 at 171/90/66 (the first 1,592); turtleneck 1,540 (1,260 of mixed corners by its ribs, 280 at 85/67/42); trousers 752; belt 160 and shoes 640 at 3/3/3; buckle 80; buttons 192.
- SHADOW'S COPY, 4,956 to 6,455 (1,500): skin 900 at 163/87/59, the file material's own colour; jacket 600 at 4/4/4.
3. DONNIE, donnie_body, 8,362 triangles, 5,187 points:
- DRAWN, 0 to 6,963 (6,964): skin 960 at 163/78/54 (the first 960); jacket body and stripes 2,352 at 2/2/2; rib 720 at 2/2/3; tee 260; zipper 500; chain 240; jeans 1,300 at 19/30/58; stitch 132; shoes 500 at 205/200/190.
- SHADOW'S COPY, 6,964 to 8,361 (1,398): skin 700 at 173/101/70, the file material's own colour; sleeves 350 at 213/180/126; jacket 348 at 2/2/2.
- His plan (donnie/rough_pack.json): paint donnie_skin [0.64, 0.307, 0.211]; the skin on the chest and neck bones is shadow only; skin asked 1,032 drawn (960 came).
4. SUMS:
- Vince drawn skin: on a screen before any light 214/160/139; against Sal's stored hand 101/27/21: red 1.69, green 3.32, blue 3.12 times.
- Donnie drawn skin: on a screen before any light 209/150/127; against Sal's stored hand 101/27/21: red 1.62, green 2.90, blue 2.56 times.
- Donnie paint over file factor: 0.941, 0.777, 0.767.
- Index sums: 14868/3=4956, 4500/3=1500, 20892/3=6964, 4194/3=1398.
5. WHAT FOLLOWS, NOT JUDGED:
- Any count of skin POINTS OR TRIANGLES in these two meshes that does not stop at shadowDraw's start counts the shadow's copy too. The mask reads both paints as skin (my 2:10 PM read: every skin triangle at 1.0), so a count by mask alone cannot tell them apart.
- The colour to tune a cap or a lift on is the DRAWN one: Vince 171/90/66, Donnie 163/78/54. 163/87/59 and 173/101/70 are seen by no eye if the shadow's copy is drawn to the shadow alone.
- Both drawn paints were scaled from the file's by a picture of the film tier (Vince's note read; Donnie's note NOT READ): Vince's up, Donnie's down and redder.
