# What the letter model (wav2vec2 base, CTC, the kit's aligner) says by itself of a stretch of a file, and how well
# wordings fit the whole file (the sum of the best forced path's log scores). No call. STATED by a tool, heard by nobody.
# Run from the repo's root with the aligner's own python (pipeline/sound/align/requirements.txt):
#   out/work/align/venv/bin/python pipeline/sound/align/letters.py <wav> <from s> <to s> "<wording>" ["<other wording>" ...]
import sys, json, subprocess, warnings
import numpy as np, torch, torchaudio, torchaudio.functional as F
torch.set_num_threads(2)
wav, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); texts = sys.argv[4:]
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",wav,"-ac","1","-ar","16000","-f","f32le","-"],check=True,capture_output=True).stdout,dtype=np.float32).copy()
b_ = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H; model = b_.get_model().eval(); labels = b_.get_labels(); idx = {c:i for i,c in enumerate(labels)}
with torch.inference_mode():
    em,_ = model(torch.from_numpy(x).unsqueeze(0)); em = torch.log_softmax(em,dim=-1)[0]
fr = (len(x)/16000)/em.shape[0]
print("slice", round(fr,4), "s; the model's own best letter in each slice from", a, "to", b, "s (letter, its share; '-' is no letter, '|' a word break):")
best = em.argmax(-1).tolist(); line=[]
for i in range(int(a/fr), min(int(b/fr)+1, em.shape[0])):
    p = em[i].exp(); top = torch.topk(p,2)
    line.append(f"{i*fr:.2f}:{labels[top.indices[0]]}{top.values[0]:.2f}" + (f"/{labels[top.indices[1]]}{top.values[1]:.2f}" if top.values[1] > 0.05 else ""))
print(" ".join(line))
# the model's own greedy reading of the whole file
out=[]; prev=None
for t in best:
    if t!=prev and t!=0: out.append(labels[t])
    prev=t
print("the model's own reading of the whole file:", "".join(out).replace("|"," "))
for c in "FV":
    i0,i1=int(a/fr),min(int(b/fr)+1,em.shape[0]); p=em[i0:i1,idx[c]].exp(); print(f"letter {c}: highest share in the stretch {p.max():.4f} at {(i0+int(p.argmax()))*fr:.2f} s")
for t in texts:
    toks=[]
    for w in t.upper().split():
        ls=[c for c in w if c in idx and c not in "-|"]
        if toks: toks.append(idx["|"])
        toks += [idx[c] for c in ls]
    with warnings.catch_warnings():
        warnings.simplefilter("ignore"); path,sc = F.forced_align(em.unsqueeze(0), torch.tensor([toks],dtype=torch.int32), blank=0)
    print(f"wording \"{t}\": sum of the best path's log scores {sc[0].sum():.3f} over {em.shape[0]} slices")
