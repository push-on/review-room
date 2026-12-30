from server import api,prepare,send,HOST
from pathlib import Path
import json,sys,tempfile

def upload(project,file,asset=None,reference=None,folder=None,*,expected=None):
    name=project.strip()
    if not name or len(name)>120: raise ValueError('Supply the exact project name or ID')
    projects=api('projects')
    matches=[p for p in projects if p['id']==name] or [p for p in projects if p['title'].casefold()==name.casefold()]
    if len(matches)>1: raise ValueError('Use the online project ID')
    if asset and not matches: raise ValueError('Unknown project for revision')
    pid=matches[0]['id'] if matches else None
    if folder is not None:
        if not pid or asset or expected: raise ValueError('Choose a folder only for a new review in an existing project')
        board=api('projects/'+pid+'?details=1',control=True)
        if not any(f['id']==folder for f in board.get('folders',[])): raise ValueError('Unknown folder in this project')
    if expected:
        if not pid or not asset: raise ValueError('Replacement needs an existing asset')
        a=next((a for a in api('projects/'+pid) if a['id']==asset),None)
        if not a or (a['versions'][-1]['n'],a['versions'][-1]['file'])!=expected: raise ValueError('Stale replacement. Read list_online again')
        if a['versions'][-1]['kind']!='video': raise ValueError('Only videos can be replaced')
    with tempfile.TemporaryDirectory(prefix='rr-online-') as tmp:
        v,files=prepare(file,Path(tmp),reference,replacement=bool(expected))
        if asset:
            existing=next((a for a in api('projects/'+pid) if a['id']==asset),None)
            if not existing: raise ValueError('Unknown online asset')
            last=existing['versions'][-1]
            if last['kind']!=v['kind'] or last['pair']!=bool(reference): raise ValueError('Mismatched revision type')
        if not pid: pid=api('projects',{'title':name})['id']
        path='projects/'+pid
        for key,p in files.items():
            (v['pair'] if key=='reference' else v)[key]=send(p,video=key=='file' and v['kind']=='video')
        if expected:
            out=api(path+'/replace',dict(action='replace_review',version=v,asset=asset,expected_version=expected[0],expected_file=expected[1]),control=True)
        else:
            out=api(path+'/upload',{'version':v,'asset':asset,**({'folder':folder} if folder else {})})
        if not any(a['id']==out['asset'] and (not folder or a.get('folder')==folder) and any(ver['n']==out['v'] and ver['file']==v['file'] for ver in a['versions']) for a in api(path)):
            raise RuntimeError('Could not verify registered version. Check before retrying')
        return dict(project=pid,**out,url=f"https://{HOST}/p/{pid}/a/{out['asset']}?v={out['v']}")

def replace_review(project,asset,expected_version,expected_file,file):
    if type(expected_version)!=int or expected_version<1 or not expected_file or not asset:
        raise ValueError('Provide current asset ID, version number and stored file from list_online')
    return upload(project,file,asset,expected=(expected_version,expected_file))

organization=('create_folder','move_folder','rename_folder','remove_folder','move_asset','move_project')
actions={
 **{op:('PATCH','projects/{project}') for op in organization},
 'compare_versions':('GET','projects/{project}'),
 'delete_review':('POST','projects/{project}/bin'),
 'restore_review':('POST','projects/{project}/bin'),
 'purge_review':('POST','projects/{project}/bin'),
 'get_review':('GET','projects/{project}?details=1'),
 'list_comments':('GET','projects/{project}?details=1'),
 'add_comment':('POST','projects/{project}/comments'),
 'edit_comment':('PATCH','projects/{project}/comments/{comment}'),
 'reply':('PATCH','projects/{project}/comments/{comment}'),
 'edit_reply':('PATCH','projects/{project}/comments/{comment}'),
 'delete_reply':('PATCH','projects/{project}/comments/{comment}'),
 'resolve':('PATCH','projects/{project}/comments/{comment}'),
 'reopen':('PATCH','projects/{project}/comments/{comment}'),
 'delete_comment':('DELETE','projects/{project}/comments/{comment}'),
 'undo_delete':('POST','projects/{project}/comments/{comment}'),
 'set_status':('PATCH','projects/{project}/assets/{asset}'),
 'set_cuts':('POST','projects/{project}/assets/{asset}/cuts'),
 'get_transcript':('GET','projects/{project}/assets/{asset}/transcript'),
 'set_transcript':('POST','projects/{project}/assets/{asset}/transcript'),
 'attach_reference':('POST','projects/{project}/assets/{asset}/references'),
 'remove_reference':('DELETE','projects/{project}/assets/{asset}/references'),
 'create_project':('POST','projects'),
 'rename':('PATCH','projects/{project}/rename'),
 'list_favorites':('GET','favorites'),
 'set_favorite':('POST','favorites'),
 'storage':('GET','storage'),
 'set_storage':('POST','storage'),
 'protect':('POST','storage'),
 'delete_project':('POST','storage'),
 'restore_project':('POST','storage'),
 'purge_project':('POST','storage'),
}
def manage(action,project=None,asset=None,comment=None,data=None):
    import re
    for x in [project,asset,comment]:
        if x is not None and not re.fullmatch('[a-zA-Z0-9_-]+',x): raise ValueError('Supply IDs from list_online')
    method,path=actions[action]
    ids=dict(project=project,asset=asset,comment=comment)
    for key,val in ids.items():
        if '{'+key+'}' in path and not val: raise ValueError('Missing '+key)
    path=path.format(**ids)
    b=dict(data or {})
    if action in organization:
        target=asset if action=='move_asset' else b.get('folder')
        if action not in ('create_folder','move_project') and not target: raise ValueError('Choose the exact item to organize')
        if action in ('move_folder','move_project','move_asset') and 'parent' not in b: raise ValueError('Specify parent ID or empty string for root')
        b=dict(action=action.replace('_','-'),id=target,title=b.get('title'),parent=b.get('parent',''))
    if action=='compare_versions':
        left,right=b.get('left'),b.get('right')
        if not asset or type(left)!=int or type(right)!=int or left==right: raise ValueError('Choose an asset and two distinct version numbers')
        versions=next(({v['n'] for v in a['versions']} for a in api(path) if a['id']==asset),set())
        if not {left,right} <= versions: raise ValueError('Unknown version for this asset')
        return dict(url=f'https://{HOST}/p/{project}/a/{asset}/compare?l={left}&r={right}&target=a&mode=split')
    if action in ('delete_review','restore_review','purge_review'):
        b.update(action=action,asset=asset)
        if action=='purge_review' and b.get('confirm')!='permanently-delete': raise ValueError('Explicit confirmation required')
    if action in ('delete_project','purge_project','restore_project'):
        if not project: raise ValueError('Specify project ID')
        if action=='restore_project': b=dict(action='restore',items=[project])
        else:
            purge=action=='purge_project'
            if purge and b.get('confirm')!='permanently-delete': raise ValueError('Explicit permanent deletion confirmation required')
            if type(b.get('rev'))!=int: raise ValueError('Provide rev from storage')
            b=dict(action='remove',items=[dict(pid=project,rev=b['rev'],trash=purge)],permanent=purge,confirm=b.get('confirm'))
    if action=='set_storage': b['action']='policy'
    if action=='protect':
        if not project or type(b.get('enabled'))!=bool: raise ValueError('Provide project and enabled')
        b=dict(action='protect',target=dict(pid=project,aid=asset,v=b.get('v')),enabled=b['enabled'])
    if action=='resolve': b['status']='resolved'
    if action=='reopen': b['status']='open'
    if action=='delete_reply': b['delete_reply']=True
    if action in ('add_comment','rename') and asset: b['asset']=asset
    if action=='get_transcript' and b.get('v'): path+='?v='+str(int(b['v']))
    result=api(path,None if method=='GET' else b,method,control=True)
    if action in ('delete_project','restore_project','purge_project') and result.get('failures'):
        raise RuntimeError('Project unchanged. Check the revision, protection and Trash in storage.')
    if action=='list_comments': return [c for c in result['comments'] if not asset or c['asset']==asset]
    return result

string={'type':'string','minLength':1}
tools=[
 dict(name='replace_review',description='Only for explicit same-URL video replacement. Read list_online first. No version added. Pass the stored file key as expected_file, not a local path. Supply the new finished video as file.',inputSchema=dict(type='object',required=['project','asset','expected_version','expected_file','file'],properties=dict(project=string,asset=string,file=string,expected_file=string,expected_version={'type':'integer','minimum':1}),additionalProperties=False)),
 dict(name='manage_review',description='Private online review controls. Use project, asset, comment IDs. data fields: add_comment {v,t,end,text,pins,draw}, edit_comment {text,rechecked}, reply {reply}, edit_reply {reply_id,reply_text}, delete_reply {reply_id}, undo_delete {undo}, set_status {v,status}, set_cuts {v,cuts}, transcript {v,transcript}, attach_reference {reference_asset,reference_version}, remove_reference {reference_id}, rename {title}, create_project {title,parent?}, create_folder {title,parent?}, rename_folder {folder,title}, move_folder {folder,parent}, remove_folder {folder} when empty, move_asset (asset) and move_project {parent}. Empty parent means root. compare_versions needs asset and {left,right}. Use get_review for folder IDs. Other actions include set_favorite {key,favorite}, protect {enabled,v}, set_storage {limitGB,days,cleanup}. delete_review moves one asset (or one version if v provided) to Trash with data {rev,v?} from get_review. restore_review takes {rev,trash_id}. purge_review also needs confirm:"permanently-delete". Only delete explicitly requested records. delete_project moves to Trash with {rev} from storage. purge_project requires explicit permanent deletion request and {rev,confirm:"permanently-delete"} on Trash.',inputSchema=dict(type='object',required=['action'],properties=dict(action={'type':'string','enum':list(actions)},project=string,asset=string,comment=string,data={'type':'object','additionalProperties':True}),additionalProperties=False)),
 dict(name='upload_review',description='Upload a finished local image, audio mix or video to private Review Room Online ONLY when the user requests online review. Project name or ID. For revisions pass online asset ID. For a new review, folder accepts a folder ID in that project. Optional reference is a matched second image. Use absolute paths.',inputSchema=dict(type='object',required=['project','file'],properties={k:string for k in ['project','file','asset','reference','folder']},additionalProperties=False)),
 dict(name='list_online',description='List private online projects or pass an online project ID for assets and versions.',inputSchema=dict(type='object',properties={'project':string},additionalProperties=False))]
def call(name,args):
    if name=='upload_review':
        if 'expected' in args: raise ValueError('Use replace_review explicitly')
        return upload(**args)
    if name=='replace_review': return replace_review(**args)
    if name=='manage_review': return manage(**args)
    if name!='list_online': raise ValueError('Unknown tool')
    projects=api('projects')
    if 'project' not in args: return projects
    if not any(p['id']==args['project'] for p in projects): raise ValueError('Unknown project ID')
    return api('projects/'+args['project'])
def handle(m):
    method=m['method']
    if method=='initialize': return dict(protocolVersion=m['params']['protocolVersion'],capabilities={'tools':{}},serverInfo=dict(name='review-room-online',version='1.3.0'))
    if method=='ping': return {}
    if method=='tools/list': return {'tools':tools}
    if method=='tools/call':
        try:
            p=m['params']
            data=call(p['name'],p.get('arguments',{}))
            return dict(content=[dict(type='text',text=json.dumps(data))])
        except Exception as e:
            return dict(isError=True,content=[dict(type='text',text=str(e) if isinstance(e,(ValueError,RuntimeError)) else type(e).__name__+' during upload. Verify the online library before retrying.')])
    raise ValueError()
if __name__=='__main__':
    for line in sys.stdin.buffer:
        m={}
        try:
            m=json.loads(line)
            if 'id' not in m: continue
            res={'result':handle(m)}
        except Exception: res={'error':{'code':-32601,'message':'Unknown request'}}
        print(json.dumps(dict(jsonrpc='2.0',id=m.get('id'),**res)),flush=True)
