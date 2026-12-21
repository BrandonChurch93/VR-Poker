"""B15741 private worker. No web endpoint or persistent recording volume."""
from pathlib import Path
import hashlib,json,os,shutil,signal,subprocess,sys,tarfile,time
from seal import measure,sha

EXPECTED='0e1aa2c91d3faac0cf0955286168e59b6ad16a4c3b309f0058cfa030bbb6ac7a'
ARCHIVE='f58fe19af6758d569dad6e2d7ae9c3987653adf7e46f93a0d25a67976211542f'
FILES=('runtime.tar.gz','worker.py','observe.mjs','record.py','pin.json','seal.py')
def hashes(src):
    return {n:sha((src/n).read_bytes()) for n in FILES}
def checkspace(p):
    free=shutil.disk_usage(p).free
    assert free>5*2**30
    return free

def run(src,site,approved):
    if not __debug__:raise RuntimeError('assertions required')
    started=time.monotonic()
    elapsed=lambda:round(time.monotonic()-started,3)
    report={'status':'partial','phase':'verify','free':[],'operator':approved}
    root=Path('/tmp/bdcheck')
    home=root/'private'
    out=home/'out'
    server=None
    child=None
    def guard():
        report['free'].append(checkspace('/tmp'))
        assert elapsed()<285
    def stop(p):
        if p is not None:
            try:os.killpg(p.pid,signal.SIGKILL)
            except ProcessLookupError:pass
            p.wait(timeout=3)
    try:
        guard()
        assert hashes(src)==approved and approved['pin.json']==EXPECTED and approved['runtime.tar.gz']==ARCHIVE
        pin,_=measure(site);assert pin==json.loads((src/'pin.json').read_bytes())
        report['pin']=pin
        assert not Path('/dev/snd').exists()
        report['phase']='T4'
        name=subprocess.check_output(['nvidia-smi','--query-gpu=name','--format=csv,noheader'],text=True,timeout=5).strip()
        assert name in ('NVIDIA Tesla T4','Tesla T4','NVIDIA T4','T4')
        report['gpu']=name
        print('sealed',name,pin['siteHash'],elapsed(),flush=True)
        guard()
        report['phase']='runtime'
        uid=65534
        gid=65534
        assert os.geteuid()==0
        root.mkdir()
        with tarfile.open(src/'runtime.tar.gz') as archive:
            for item in archive:
                assert item.isfile() or item.isdir()
                assert item.name=='node' or item.name.startswith(('chrome-linux64','node_modules/playwright-core'))
                assert not item.name.startswith('/') and '..' not in Path(item.name).parts
                archive.extract(item,root)
        for n in ('observe.mjs','record.py'):
            shutil.copyfile(src/n,root/n)
        # Tar members can arrive as 0600 root. Grant only the test group read
        # access and traversal on this newly extracted runtime, never write.
        for p in [root,*root.rglob('*')]:
            assert not p.is_symlink()
            executable=p.is_dir() or bool(p.stat().st_mode&0o111)
            os.chown(p,0,gid)
            p.chmod(0o750 if executable else 0o640)
        for d in (root/'node',root/'chrome-linux64/chrome'):
            assert os.access(d,os.X_OK)
        # Only this fresh worker. Never attach to a pre-existing sound service.
        for d in (home,out):
            d.mkdir(mode=0o700);os.chown(d,uid,gid)
        socket=home/'private-pulse'
        env={'PATH':'/usr/local/bin:/usr/bin:/bin','HOME':str(home),'XDG_RUNTIME_DIR':str(home),
             'PULSE_SERVER':'unix:'+str(socket),'LANG':'C.UTF-8','OPENBLAS_NUM_THREADS':'1',
             'OMP_NUM_THREADS':'1','NVIDIA_DRIVER_CAPABILITIES':'all'}
        # Pass only the worker's graphics library lookup path, never account data.
        if os.environ.get('LD_LIBRARY_PATH'):env['LD_LIBRARY_PATH']=os.environ['LD_LIBRARY_PATH']
        opts=dict(cwd=root,user=uid,group=gid,extra_groups=[],env=env,stdin=subprocess.DEVNULL,
                  stderr=subprocess.DEVNULL,start_new_session=True)
        report['phase']='dedicated output';guard()
        daemon_opts={**opts,'env':{k:v for k,v in env.items() if k!='PULSE_SERVER'}}
        server=subprocess.Popen(['pulseaudio','--daemonize=no','--exit-idle-time=-1','--use-pid-file=no',
              '--disable-shm=yes','-n','--load=module-native-protocol-unix socket='+str(socket),
              '--load=module-null-sink sink_name=bdgame format=s16le rate=48000 channels=2'],
              stdout=subprocess.DEVNULL,**daemon_opts)
        until=elapsed()+6
        while not socket.exists():
            assert server.poll() is None and elapsed()<until
            time.sleep(.05)
        info=json.loads(subprocess.check_output(['pactl','-f','json','list','sinks'],
                        cwd=root,env=env,user=uid,group=gid,extra_groups=[],timeout=4,stderr=subprocess.DEVNULL))
        assert len(info)==1 and info[0]['name']=='bdgame' and not info[0]['mute']
        print('private virtual sink ready',elapsed(),flush=True)
        guard()
        report['phase']='browser'
        child=subprocess.Popen([str(root/'node'),'observe.mjs',str(site),str(out),str(root/'chrome-linux64/chrome')],**opts)
        report['rc']=child.wait(timeout=max(1,265-elapsed()))
        assert server.poll() is None
        report['phase']='review';guard()
        for file,key in [('visit.json','visit'),('metrics.json','metrics')]:
            p=out/file
            if p.is_file() and not p.is_symlink() and p.stat().st_size<100000:
                report[key]=json.loads(p.read_bytes())
        assert report['rc']==0
        visit=report['visit'];m=report['metrics']
        assert visit['phase']=='ante' and visit['status']=='played' and visit['paid']>visit['ante']
        assert not any(visit['errors'].values()) and visit['blockedSwitchCount']==0 and visit['unit']['ok']
        assert visit['selectedFormat'] in ('opus','mp3') and visit['selectedFormat']==m['codec']
        assert m['passed'] and m['monitorOnly'] and m['chromeActive'] and m['clockOk'] and m['signal']
        assert m['matchedE101'] and m['clickMs']==visit['clickMs'] and visit['recorderExit']==0
        assert [i['file'] for i in visit['images']]==['lobby.jpg','opening.jpg','table.jpg','ante.jpg','paid.jpg']
        report['status']='observed'
    except Exception as exc:
        report.update(failure=type(exc).__name__,line=exc.__traceback__.tb_lineno)
    finally:
        stop(child);stop(server)
    report['seconds']=elapsed()
    pictures={}
    for row in report.get('visit',{}).get('images',[]):
        name=row['file']
        if name not in ('lobby.jpg','opening.jpg','ante.jpg','paid.jpg'):continue
        p=out/name
        assert p.is_file() and not p.is_symlink() and 5000<p.stat().st_size<450000
        data=p.read_bytes()
        assert data.startswith(b'\xff\xd8') and data.endswith(b'\xff\xd9') and sha(data)==row['sha']
        pictures[name]=data
    report['returned']={k:sha(b) for k,b in pictures.items()}
    payload=json.dumps(report,allow_nan=False,sort_keys=True).encode()
    assert len(payload)<220000
    assert len(payload)+sum(map(len,pictures.values()))<1970000
    print('terminal',report['status'],report['phase'],elapsed(),flush=True)
    return payload,sha(payload),pictures
