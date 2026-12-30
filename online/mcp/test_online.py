"""Integration checks. Only targets the loopback Wrangler fixture."""
import json, subprocess, tempfile, uuid, sys
from pathlib import Path
import server as s, mcp_upload as m
real=s.http.client.HTTPConnection
s.auth.get=lambda *args:'localQA'
s.http.client.HTTPSConnection=lambda *args,**kw:real('127.0.0.1',8798)
covered=set()
real_manage=m.manage
def managed(action,**kwargs):
    result=real_manage(action,**kwargs)
    covered.add(action)
    return result
m.manage=managed
def get(path):
    c=real('127.0.0.1',8798)
    c.request('GET',path,headers={'oai-authenticated-user-id':'test'})
    r=c.getresponse()
    assert r.status==200,r.status
    return r.read()
def fail(fn):
    try: fn()
    except (ValueError,RuntimeError): return
    raise AssertionError('unexpected success')
def fixture(file,color,size,secs):
    s.run('ffmpeg','-v','error','-f','lavfi','-i',f'color={color}:size={size}:d={secs}','-f','lavfi','-i','sine=duration='+str(secs),file)
with tempfile.TemporaryDirectory() as folder:
    d=Path(folder)
    red,blue=d/'first.mp4',d/'next.mp4'
    fixture(red,'red','320x240',2)
    fixture(blue,'blue','240x320',1)
    orig=m.upload('Disposable-'+uuid.uuid4().hex[:7],red)
    pid,aid=orig['project'],orig['asset']
    path='/p/'+pid+'/a/'+aid+'?v=1'
    def manage(action,**kw): return m.manage(action,project=pid,**kw)
    def current():
        p=json.loads(get('/api/projects/'+pid+'?asset='+aid))
        a=next(a for a in p['assets'] if a['id']==aid)
        assert len(a['versions'])==1
        return a['versions'][0]
    def playback(v,color):
        assert get(path)
        media=get('/media/'+pid+'/'+aid+'/'+v['file'])
        file=d/(color+'.webm')
        file.write_bytes(media)
        s.run('ffmpeg','-v','error','-xerror','-i',file,'-f','null','-')
        pixel=s.run('ffmpeg','-v','error','-i',file,'-frames:v','1','-vf','scale=1:1','-f','rawvideo','-pix_fmt','rgb24','-')
        assert pixel[0 if color=='red' else 2]>200,pixel
    before=current()
    playback(before,'red')
    ref=m.upload(pid,blue)['asset']
    manage('attach_reference',asset=aid,data=dict(reference_asset=ref,reference_version=1))
    note=manage('add_comment',asset=aid,data=dict(text='check',v=1,t=1.5,pins=[dict(x=.3,y=.2,note='pin')]))
    manage('reply',comment=note['id'],data=dict(reply='ok'))
    args=dict(project=pid,asset=aid,expected_version=1,expected_file=before['file'],file=str(blue))
    fail(lambda:m.replace_review(**dict(args,expected_version=2)))
    fail(lambda:m.replace_review(**dict(args,expected_file='stale')))
    fail(lambda:s.api('projects/'+pid+'/replace',dict(action='replace_review',asset=aid,expected_version=1,expected_file='stale'),control=True))
    fail(lambda:s.api('projects/'+pid+'/replace',dict(action='replace_review',asset=aid,expected_version=1,expected_file=before['file'],version={**before,'file':'v1234567890123456.webm'}),control=True))
    fail(lambda:s.api('projects/'+pid+'/replace',None,'POST'))
    original_send=m.send
    def interrupted(p,video=False):
        if not video: raise RuntimeError('poster failed')
        return original_send(p,video)
    m.send=interrupted
    fail(lambda:m.replace_review(**args))
    m.send=original_send
    assert current()['file']==before['file']
    playback(before,'red')
    print('PASS stale, missing upload, access denied, interrupted upload and original playback')
    proc=subprocess.run([sys.executable,'-c',"""import server,runpy
real=server.http.client.HTTPConnection
server.auth.get=lambda *a:'localQA'
server.http.client.HTTPSConnection=lambda *a,**kw:real('127.0.0.1',8798)
runpy.run_path('mcp_upload.py',run_name='__main__')"""],input=json.dumps(dict(jsonrpc='2.0',id=1,method='tools/call',params=dict(name='replace_review',arguments=args)))+'\n',capture_output=True,text=True,check=True)
    result=json.loads(proc.stdout)['result']
    assert not result.get('isError'),result
    out=json.loads(result['content'][0]['text'])
    assert out['versions']==1 and out['url']==orig['url'] and out['recheck']==[note['id']]
    after=current()
    assert after['poster']!=before['poster'] and after['name']==blue.name and after['file']!=before['file']
    assert after['w']==240 and after['h']==320 and abs(after['dur']-1)<.1
    for k in ('poster','peaks'): assert get('/media/'+pid+'/'+aid+'/'+after[k])
    playback(after,'blue')
    fail(lambda:m.replace_review(**args))
    p=manage('get_review')
    assert p['assets'][0]['references'][0]['asset']==ref
    c=manage('list_comments',asset=aid)[0]
    assert c['recheck']=='Outside new cut' and c['pins'][0]['note']=='pin' and c['replies'][0]['text']=='ok'
    print('PASS stdio same URL, v1, decoded new frames, metadata, waveform, poster, comments, pins, replies and reference')
    manage('resolve',comment=c['id'])
    undo=manage('delete_comment',comment=c['id'])
    manage('undo_delete',comment=c['id'],data={'undo':undo['undo']})
    assert m.upload(pid,blue,asset=aid)['v']==2
    rev=manage('get_review')['rev']
    trash=manage('delete_review',asset=aid,data={'rev':rev,'v':2})
    assert current()['file']==after['file']
    manage('restore_review',data=trash)
    assert len(manage('get_review')['assets'][0]['versions'])==2
    rev=manage('get_review')['rev']
    assert manage('delete_project',data={'rev':rev})['trash']==[pid]
    assert manage('restore_project')['done']==1
    print('PASS comment actions, append v2, trash and restore')

    ids=m.call('list_online',{})
    assert any(row['id']==pid for row in ids)
    assert len(m.call('list_online',{'project':pid})[0]['versions'])==2
    assert m.manage('compare_versions',project=pid,asset=aid,data={'left':1,'right':2})['url'].endswith('/compare?l=1&r=2&target=a&mode=split')
    fail(lambda:manage('compare_versions',asset=aid,data={'left':2,'right':2}))
    fail(lambda:manage('compare_versions',asset=aid,data={'left':1,'right':99}))
    sub=m.manage('create_project',data={'title':'Child','parent':pid})['id']
    assert m.manage('get_review',project=sub)['parent']==pid
    fail(lambda:manage('move_project',data={'parent':sub}))
    m.manage('move_project',project=sub,data={'parent':''})
    m.manage('move_project',project=sub,data={'parent':pid})
    assert any(row.get('parent')==pid and row['id']==sub for row in m.call('list_online',{}))
    f=manage('create_folder',data={'title':'Cuts'})['folder']
    nested=manage('create_folder',data={'title':'A','parent':f})['folder']
    manage('rename_folder',data={'folder':nested,'title':'B'})
    fail(lambda:manage('move_folder',data={'folder':f,'parent':nested}))
    manage('move_folder',data={'folder':nested,'parent':''})
    manage('move_asset',asset=aid,data={'parent':f})
    fail(lambda:manage('remove_folder',data={'folder':f}))
    extra=m.call('upload_review',{'project':pid,'folder':nested,'file':str(red)})['asset']
    fail(lambda:m.upload(pid,blue,folder='absent'))
    fail(lambda:m.upload(pid,blue,asset=aid,folder=f))
    assert any(a.get('folder')==nested and a['id']==extra for a in m.call('list_online',{'project':pid}))
    manage('move_asset',asset=extra,data={'parent':''})
    manage('remove_folder',data={'folder':nested})
    before_denial=manage('get_review')['rev']
    fail(lambda:s.api('projects/'+pid,None,'PATCH'))
    assert manage('get_review')['rev']==before_denial
    print('PASS list, compare, nested projects, folders, moves, upload destination, cycle and permission checks')
    manage('rename',asset=aid,data={'title':'Renamed'})
    manage('set_status',asset=aid,data={'status':'approved','v':2})
    manage('set_cuts',asset=aid,data={'v':2,'cuts':[{'start':0.25,'end':0.5}]})
    words={'lines':[{'start':0,'end':0.5,'text':'test'}]}
    manage('set_transcript',asset=aid,data={'v':2,'transcript':words})
    assert manage('get_transcript',asset=aid,data={'v':2})['transcript']==words
    manage('reopen',comment=c['id'])
    manage('edit_comment',comment=c['id'],data={'text':'Edited note'})
    rid=c['replies'][0]['id']
    manage('edit_reply',comment=c['id'],data={'reply_id':rid,'reply_text':'Edited reply'})
    edited=manage('list_comments',asset=aid)[0]
    assert edited['status']=='open' and edited['text']=='Edited note' and edited['replies'][0]['text']=='Edited reply'
    manage('delete_reply',comment=c['id'],data={'reply_id':rid})
    assert not manage('list_comments',asset=aid)[0]['replies']
    manage('remove_reference',asset=aid,data={'reference_id':p['assets'][0]['references'][0]['id']})
    key=pid+'/'+aid
    manage('set_favorite',data={'key':key,'favorite':True})
    assert key in manage('list_favorites')['keys']
    manage('set_favorite',data={'key':key,'favorite':False})
    policy=manage('storage')['policy']
    assert manage('set_storage',data=policy)==policy
    manage('protect',asset=extra,data={'enabled':True})
    fail(lambda:manage('delete_review',asset=extra,data={'rev':manage('get_review')['rev']}))
    manage('protect',asset=extra,data={'enabled':False})
    trash=manage('delete_review',asset=extra,data={'rev':manage('get_review')['rev']})
    assert any(x['id']==trash['trash_id'] for x in manage('storage')['assetTrash'])
    fail(lambda:manage('purge_review',data=trash))
    manage('purge_review',data={**trash,'confirm':'permanently-delete'})
    fail(lambda:manage('restore_review',data={'rev':manage('get_review')['rev'],'trash_id':trash['trash_id']}))
    child_rev=m.manage('get_review',project=sub)['rev']
    fail(lambda:m.manage('delete_project',project=sub,data={'rev':child_rev-1}))
    m.manage('delete_project',project=sub,data={'rev':child_rev})
    fail(lambda:m.manage('purge_project',project=sub,data={'rev':child_rev}))
    m.manage('purge_project',project=sub,data={'rev':child_rev,'confirm':'permanently-delete'})
    assert all(x['id']!=sub for x in manage('storage')['rows'])
    assert covered==set(m.actions),set(m.actions)-covered
    print('PASS all four MCP tools and',len(m.actions),'management actions including transcripts, replies, protection and purges')
