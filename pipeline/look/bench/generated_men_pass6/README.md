# Generated men, Pass 6: the bake's rim mend, run again on the test files

Code commit: `8022ba7ee1ea66958c764dbe7d6845aaa753ffba` on `agent/generated-men`, clean tree, started 8:28 PM MT and
ended 9:00 PM MT, Dec 4, 2026. The two logs are the runs' own output, copied as written.

Rebuild: `OUT=/tmp/gen/pass6 bash pipeline/generated/test_carry.sh && OUT=/tmp/gen/pass6 bash pipeline/generated/test_axis.sh`

The stand-in is "stand-in, never shipped" (Tencent Hunyuan 3D 2.0 Community License,
https://huggingface.co/tencent/Hunyuan3D-2mv/blob/main/LICENSE). The test files are made from the hand-built body by
`make_uv_test.py`; nothing here is a delivered file.

MEASURED (worst colour off along the surface; share of points over 10 mm), Pass 5's log beside this one:

| test file | film before | film after | joined rough before | joined rough after |
|---|---|---|---|---|
| y up | 11.2 mm | 5.1 mm, 0.00 % | 16.5 mm | 11.2 mm, 0.05 % |
| x up | 12.0 mm | 8.7 mm, 0.00 % | 29.0 mm | 13.2 mm, 0.09 % |
| z up | 11.8 mm | 11.9 mm, 0.01 % (0.1 mm more) | 22.5 mm | 17.2 mm, 0.07 % |
| y up, rigged | as y up | 5.1 mm, 0.00 % | as y up | 11.2 mm, 0.05 % |

- The stand-in's two files: the SAME bytes as before (film `541a8d29…39c8`, joined rough `de75b1f7…cbc8`): it is not baked.
- The axis test: exact turns to z up and to x up build to the SAME bytes as the y-up file, film `1e9b112f…2322`,
  rough `ca220d87…f9b3`.
- The test files' built bytes differ from Pass 5's (the mend changes the bake).
- STATED (lead, B412 2): the seam aim is measured again on the first delivered file; these are test files.
- NOT in the table above and wrong in Pass 5's report: the joined rough body's triangles with both passes counted
  (18,120 on the stand-in, over the 10,000). See `pipeline/generated/TRIPO_ARRIVAL.md`, the notes, point 5.
