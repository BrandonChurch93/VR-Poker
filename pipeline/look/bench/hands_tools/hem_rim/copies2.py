# copies2.py: the same cuffs with W held at 316 px (the middle of the bars' page's 313 to 319 for H3 and H4), and the two the bars read from hem_places.txt itself (the control).
import subprocess, sys
T = '/tmp/wp/hem2/'
for l in open(T + 'hem_places.txt'):
    if l.startswith('H3') or l.startswith('H4'):
        name, box, W, pts = l.strip().split('|'); f = '/tmp/appr/%s.png' % name[:2]
        print('control, ' + subprocess.run([sys.executable, T + 'hem_bars.py', '%s|%s|%s|%s' % (f, name, pts, W.split()[1])], capture_output=True, text=True).stdout.strip())
for f, name, box in [('H3', 'H3 first cuff', '195,480,1085,1175'), ('H3', 'H3 fourth cuff', '1725,2010,1085,1185'), ('H3', 'H3 fifth cuff', '2235,2525,1085,1185'), ('H4', 'H4 second cuff', '815,1110,1010,1110'), ('H4', 'H4 fourth cuff', '1825,2120,1010,1110'), ('H4', 'H4 fifth cuff', '2345,2640,1020,1125')]:
    F = '/tmp/appr/%s.png' % f; pts = subprocess.run([sys.executable, T + 'find.py', F, box], capture_output=True, text=True).stdout.strip()
    print(subprocess.run([sys.executable, T + 'hem_bars.py', '%s|%s|%s|316' % (F, name, pts)], capture_output=True, text=True).stdout.strip())
