# Open image-to-3D generators that could make a head or a figure from our pictures

Read only, nothing run (lead, Dec 4, 3:46 PM MT). MEASURED = this unit read the licence text at the address today
(December 4, 2026). STATED = from memory or from the project's own page, not read today. UNKNOWN = not found out.
"Without a GPU on this machine" (4 cores, 7 GB memory, no GPU) is STATED for every line: none was run.
The licence read is the one in the code repository; where the trained weights or a needed library carry their own
licence, that is said in the last column.

| Generator | Licence (name) | Clause on commercial use (quoted) | Clause on where output may be shown | Without a GPU on this machine (STATED, not run) | Licence address | Read |
|---|---|---|---|---|---|---|
| Hunyuan3D-2 / 2mv (Tencent) | Tencent Hunyuan 3D 2.0 Community License | 4: a product with over 1 million monthly users needs a licence from Tencent; 6(d): "Tencent claims no rights in Outputs You generate." | 5(c): "You must not use, reproduce, modify, distribute, or display the Tencent Hunyuan 3D 2.0 Works, Output or results of the Tencent Hunyuan 3D 2.0 Works outside the Territory."; 1(l): Territory leaves out "the European Union, United Kingdom and South Korea" | shape only, slow; memory tight. Ruled out by the lead | https://huggingface.co/tencent/Hunyuan3D-2mv/blob/main/LICENSE | MEASURED |
| Hunyuan3D-2.1 (Tencent) | Tencent Hunyuan 3D 2.1 Community License | same wording as 2.0 | same territory wording as 2.0 | as above. Ruled out by the lead | https://raw.githubusercontent.com/Tencent-Hunyuan/Hunyuan3D-2.1/main/LICENSE | MEASURED |
| TripoSR (Tripo AI, Stability AI) | MIT | "to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software" | none: no territory limit, no clause on outputs | yes, the small one; one picture in, soft shape | https://raw.githubusercontent.com/VAST-AI-Research/TripoSR/main/LICENSE | MEASURED |
| TripoSG (VAST) | MIT | same MIT wording | none | no (STATED: needs a CUDA card) | https://raw.githubusercontent.com/VAST-AI-Research/TripoSG/main/LICENSE | MEASURED |
| TRELLIS (Microsoft) | MIT | same MIT wording | none in the MIT text. Its page names nvdiffrast among the libraries it needs (STATED); nvdiffrast's licence, read today, clause 3.3: "The Work and any derivative works thereof only may be used or intended for use non-commercially." Whether TRELLIS can run without it: UNKNOWN | no (STATED: 16 GB NVIDIA card) | https://raw.githubusercontent.com/microsoft/TRELLIS/main/LICENSE ; https://raw.githubusercontent.com/NVlabs/nvdiffrast/main/LICENSE.txt | MEASURED (both texts) |
| TRELLIS.2 (Microsoft) | MIT | same MIT wording | none in the MIT text; needed libraries not read: UNKNOWN | no (STATED: 24 GB NVIDIA card) | https://raw.githubusercontent.com/microsoft/TRELLIS.2/main/LICENSE | MEASURED |
| Hi3DGen (Stable-X, Bytedance) | MIT | same MIT wording | none; built on TRELLIS (STATED), so the same question about needed libraries: UNKNOWN | no (STATED) | https://raw.githubusercontent.com/Stable-X/Hi3DGen/main/LICENSE | MEASURED |
| Unique3D (AiuniAI) | MIT | same MIT wording | none | no (STATED) | https://raw.githubusercontent.com/AiuniAI/Unique3D/main/LICENSE | MEASURED |
| InstantMesh (TencentARC) | Apache License 2.0 | 2: "a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare Derivative Works of, publicly display, publicly perform, sublicense, and distribute the Work" | none: "worldwide", no clause on outputs. Licence of the many-view weights it uses: UNKNOWN | no (STATED) | https://raw.githubusercontent.com/TencentARC/InstantMesh/main/LICENSE | MEASURED |
| Step1X-3D (StepFun) | Apache License 2.0 | same Apache wording | none: "worldwide" | no (STATED) | https://raw.githubusercontent.com/stepfun-ai/Step1X-3D/main/LICENSE | MEASURED |
| CharacterGen (a figure in A-pose from one picture) | Apache License 2.0 | same Apache wording | none: "worldwide" | no (STATED) | https://raw.githubusercontent.com/zjp-shadow/CharacterGen/main/LICENSE | MEASURED |
| Stable Fast 3D (Stability AI) | Stability AI Community License | free commercial use for those "generating annual revenue of less than US $1,000,000"; "You must register with Stability AI"; a "Powered by Stability AI" notice | "worldwide"; no territory left out | perhaps (STATED: its page names a CPU fallback) | https://raw.githubusercontent.com/Stability-AI/stable-fast-3d/main/LICENSE.md | MEASURED |
| Stable Point Aware 3D (Stability AI) | Stability AI Community License | the same text: "people or organizations generating annual revenue of less than US $1,000,000" | "worldwide" | perhaps (STATED) | https://raw.githubusercontent.com/Stability-AI/stable-point-aware-3d/main/LICENSE.md | MEASURED |
| Direct3D-S2 (DreamTech) | UNKNOWN (the licence file could not be fetched, 2 tries) | UNKNOWN | UNKNOWN | no (STATED) | https://github.com/DreamTechAI/Direct3D-S2 | STATED |
| CraftsMan3D | UNKNOWN (the licence file could not be fetched, 1 try) | UNKNOWN | UNKNOWN | no (STATED) | https://github.com/wyysf-98/CraftsMan3D | STATED |

What this unit cannot say: whether any of these, on our pictures, makes a figure nearer the approved pictures than
Hunyuan3D-2mv did. None was run.
