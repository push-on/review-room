<script lang="ts">
 import * as Dialog from '#lib/components/ui/dialog/index.js';
 import { Button } from '#lib/components/ui/button/index.js';
 import { Input } from '#lib/components/ui/input/index.js';
 import {Switch} from '#lib/components/ui/switch/index.js';
 import {app,type LocalRequest} from '#lib/client/state.svelte.js';
 import {api,errorText} from '#lib/client/util.js';
 import {goto,invalidateAll} from '$app/navigation';
 import {untrack} from 'svelte';
 import TaskProgress from './TaskProgress.svelte';
 import Choice from './Choice.svelte';
 import Upload from '@lucide/svelte/icons/upload';
 let {request}:{request:LocalRequest}=$props();
 let files=$state.raw<File[]>(untrack(()=>request.files||[])),title=$state(untrack(()=>request.project||'')),quality=$state(1080),pair=$state(false);
 let pid=$state(untrack(()=>request.pid)),progress=$state(0),busy=$state(''),failure=$state(''),finished=$state(0);
 const canPair=$derived(files.length===2&&files.every(f=>f.type.startsWith('image/')));
 async function submit(){
  if(busy||!files.length)return;
  failure='';busy='Preparing';progress=0;
  try{
   const {prepare}=await import('#lib/client/cloud-media.js');
   let href='';
   const items=pair&&canPair?[files[0]]:files;
   for(let i=finished;i<items.length;i++){
    const version=await prepare(items[i],quality,(stage,n)=>{busy=stage;progress=n},pair&&canPair?files[1]:undefined);
    if(!pid)pid=(await api('POST','/api/projects',{title:title.trim()||items[0].name.replace(/\.[^.]+$/,'')})).id;
    const res=await api('POST','/api/projects/'+pid+'/upload',{asset:request.asset,folder:request.folder,referenceFor:request.referenceFor,version});
    finished++;href='/p/'+pid+'/a/'+res.asset+'?v='+res.v;
   }
   app.localRequest=null;
   if(request.referenceFor)await invalidateAll();
   else await goto(items.length===1?href:'/p/'+pid,{refreshAll:true});
  }catch(e){failure=errorText(e)}finally{busy=''}
 }
</script>
<Dialog.Root open onOpenChange={open=>{if(!open&&!busy)app.localRequest=null}}>
 <Dialog.Content class="room-question" showCloseButton={false}>
  <Dialog.Header><Dialog.Title>{request.referenceFor?'Add reference':request.asset?'Add version':request.project||'New project'}</Dialog.Title>
  <Dialog.Description>Only a compressed WebM preview is uploaded for each video. Originals stay on your device.</Dialog.Description></Dialog.Header>
  {#if busy}
   <TaskProgress label={busy+' · '+files[finished]?.name} percent={progress}/>
  {:else}
   {#if !pid}<Input aria-label="Project name" placeholder="Project name" bind:value={title}/>{/if}
   <Input type="file" aria-label="Choose media" accept={request.referenceFor?'video/*,image/*':'video/*,image/*,audio/*'} multiple={!request.referenceFor}
    onchange={e=>{files=Array.from(e.currentTarget.files||[]);pair=false;finished=0}}/>
   {#if files.length}<span class="fine">{files.map(f=>f.name).join(', ')}</span>{/if}
   {#if files.some(f=>f.type.startsWith('video/'))}<Choice label="Video quality" options={[[1080,'1080p · Full HD'],[720,'720p · Data saver']]} bind:value={quality}/>{/if}
   {#if canPair}<label><Switch bind:checked={pair}/> Compare as an image pair</label>{/if}
   {#if failure}<p role="alert">{failure}</p>{/if}
   <Dialog.Footer><Button variant="ghost" onclick={()=>app.localRequest=null}>Cancel</Button>
   <Button disabled={!files.length||!!request.asset&&files.length>1&&!pair} onclick={submit}><Upload/>Upload</Button></Dialog.Footer>
  {/if}
 </Dialog.Content>
</Dialog.Root>
