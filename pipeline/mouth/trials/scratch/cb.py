import sys, json, subprocess, glob, os
# cb.py <dir> [extra args]: count_body.py --body blue --apart on every still of a dir, one short line each
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    r=json.loads(subprocess.run(['python3','count_body.py',f,'--body','blue','--apart']+sys.argv[2:],capture_output=True,text=True).stdout)
    print(os.path.basename(f), {k:v for k,v in r.items() if k not in('still','boxFrom')})
