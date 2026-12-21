"""Private Review Room Online upload MCP. No browser automation or local board mutations."""
import auth,sys,json,http.client,subprocess,tempfile,math,re
from pathlib import Path

HOST='review-room.pushon.chatgpt.site'
def api(path,body=None,method=None,*,control=False):
    headers={'OAI-Sites-Authorization':'Bearer '+auth.get(),'x-rr-upload':auth.get(auth.target+'-Upload'),'x-review-room':'1'}
    if control: headers['x-rr-control']=auth.get(auth.target+'-Control')
    if isinstance(body,bytes): headers['Content-Type']='application/octet-stream'
    elif body is not None:
        body=json.dumps(body).encode()
        headers['Content-Type']='application/json'
    c=http.client.HTTPSConnection(HOST, timeout=120)
    try:
        c.request(method or ('GET' if body is None else 'POST'),'/api/'+path,body,headers)
        r=c.getresponse()
        if r.status!=200: r.read()
        if r.status==409: raise RuntimeError('Stale update. Refresh list_online and check the cut before retrying.')
        if r.status!=200: raise RuntimeError('Review Room Online HTTP '+str(r.status)+' on '+path.split('?')[0])
        return json.loads(r.read())
    finally: c.close()

def send(file,video=False):
    from urllib.parse import urlencode
    size=file.stat().st_size
    if not 0<size<=512*8388608: raise ValueError('Use a nonempty preview under 4 GiB')
    s=api('upload',{'action':'begin','size':size,'video':video,'ext':file.suffix[1:].lower()})
    parts=[]
    try:
        with file.open('rb') as f:
            while data:=f.read(8388608):
                parts.append(api('upload?'+urlencode(dict(s,part=len(parts)+1)),data,'PUT'))
        result=api('upload',dict(s,action='finish',parts=parts))
        if result['size']!=size: raise ValueError('Size mismatch')
        return result['file']
    except Exception:
        try: api('upload',dict(s,action='abort'))
        except Exception: pass
        raise

def run(*args):
    return subprocess.run(args,stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True,creationflags=subprocess.CREATE_NO_WINDOW).stdout

def prepare(file,d,reference=None,*,replacement=False):
    def check(p):
        p=Path(p)
        if not p.is_absolute() or not p.drive[:2].endswith(':') or not p.is_file(): raise ValueError('Choose a local file by absolute path')
        return p
    def probe(p):
        return json.loads(run('ffprobe','-v','error','-protocol_whitelist','file','-show_streams','-show_format','-of','json',p))
    def convert(p,*args):
        return run('ffmpeg','-nostdin','-v','error','-protocol_whitelist','file','-i',p,*args)
    p=check(file)
    ext=p.suffix.lower()
    if ext not in '.jpg .jpeg .png .webp .mp4 .m4v .mov .webm .mkv .mp3 .m4a .wav .aac .flac .ogg'.split(): raise ValueError('Unsupported review media')
    data=probe(p)
    if set(data['format']['format_name'].split(',')) & {'hls','concat','dash','sdp'}: raise ValueError('Choose a standalone export')
    video=next((s for s in data['streams'] if s['codec_type']=='video' and not s['disposition']['attached_pic']),None)
    image=ext in ['.jpg','.jpeg','.png','.webp']
    kind='image' if image else 'video' if video else 'audio'
    v=dict(name=p.name,kind=kind)
    files={}
    if reference and not image: raise ValueError('Pairs require images')
    if not image: v['dur']=float(data['format']['duration'])
    if image:
        def png(src,dest):
            convert(src,'-frames:v','1','-map_metadata','-1',dest)
            s=probe(dest)['streams'][0]
            return s['width'],s['height']
        files['file']=d/'main.png'
        v['w'],v['h']=png(p,files['file'])
        py=dict(tile=max(v['w'],v['h']),levels=0,areas=[])
        if reference:
            ref=check(reference)
            if ref.suffix.lower() not in ['.jpg','.jpeg','.png','.webp']: raise ValueError('Choose a reference image')
            files['reference']=d/'ref.png'
            if png(ref,files['reference'])!=(v['w'],v['h']): raise ValueError('Pair dimensions differ')
            v['pair']=dict(py,name=ref.name,left='Render',right='Reference')
        else: v['image']=py
    elif video:
        dest=d/'review.webm'
        convert(p,'-map','0:v:0','-map','0:a:0?','-vf',"scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,scale='if(gte(iw,ih),-2,min(iw,1080))':'if(gte(iw,ih),min(ih,1080),-2)'",'-c:v','libvpx-vp9','-row-mt','1','-threads','6','-speed','4','-crf','32','-b:v','1650k','-g','60','-pix_fmt','yuv420p','-c:a','libopus','-b:a','96k','-ac','2','-map_metadata','-1',dest)
        s=probe(dest)['streams'][0]
        v.update(w=s['width'],h=s['height'],codec='VP9')
        files['file']=dest
        if replacement:
            # Decode the entire staged file before any cloud mutation.
            convert(dest,'-xerror','-f','null','-')
            result=probe(dest)
            v['dur']=float(result['format']['duration'])
            if abs(v['dur']-float(data['format']['duration']))>0.5: raise ValueError('Incomplete conversion')
            num,den=map(int,s['avg_frame_rate'].split('/'))
            if den: v['fps']=num/den
    else:
        files['file']=p
    audio=next((x for x in data['streams'] if x['codec_type']=='audio'),None)
    if kind=='audio' or (replacement and audio):
        v['channels']=min(2,audio['channels'])
        ch=v['channels']
        stride=max(32,math.ceil(2000*v['dur']/30000))
        pcm=d/'tmp.pcm'
        convert(files['file'],'-ac',str(ch),'-ar','2000','-f','s16le',pcm)
        bands=[[] for _ in range(ch)]
        energy=count=0
        with pcm.open('rb') as f:
            while buf:=f.read(stride*ch*2):
                samples=memoryview(buf).cast('h')
                for i in range(ch): bands[i].append(min(255,round(max(map(abs,samples[i::ch]))/128)))
                energy+=sum(x*x for x in samples)
                count+=len(samples)
        files['peaks']=d/'peaks.json'
        files['peaks'].write_text(json.dumps(dict(duration=v['dur'],rms=round(10*math.log10(max(1e-10,energy/count/32768**2)),1),bands=bands)))
    if image or video:
        files['poster']=d/'poster.jpg'
        convert(files['file'],'-frames:v','1','-vf','scale=640:640:force_original_aspect_ratio=decrease','-q:v','4',files['poster'])
    return v,files
