<script lang="ts">
 import {api,bytes,errorText} from '#lib/client/util.js';
 import {Button} from '#lib/components/ui/button/index.js';
 import {confirmAction} from '#lib/client/prompts.svelte.js';
 import {invalidateAll} from '$app/navigation';
 import {app} from '#lib/client/state.svelte.js';
 import type {Summary, Project} from '#lib/types.js';
 import Range from './Range.svelte';
 import {Switch} from '#lib/components/ui/switch/index.js';
 import {toast} from '#lib/client/notices.js';
 import {onMount} from 'svelte';
 let {tab}:{tab:string}=$props();
 let rows=$state<(Summary&{trash:boolean})[]>([]),failure=$state(''),working=$state(false);
 type TrashEntry = {id:string;pid:string;rev:number;project:string;title:string;bytes:number;versions:string};
 let reviews=$state<TrashEntry[]>([]);
 let cfg=$state({days:30,limitGB:0,cleanup:false});
 let project=$state.raw<Project>();
 async function showVersions(pid:string){
  if(working)return;
  if(project?.id===pid){project=undefined;return}
  working=true;failure='';
  try{project=await api<Project>('GET','/api/projects/'+pid+'?asset=')}
  catch(e){failure=errorText(e)}finally{working=false}
 }
 async function trashRejected(p:Project,asset:string,title:string,v:number){
  if(working||!await confirmAction('Move rejected version to Trash?',p.title+' / '+title+' / V'+v+' and its notes can be restored together. Other versions stay in place.','Move to Trash'))return;
  working=true;failure='';
  try{
   await api('POST','/api/projects/'+p.id+'/bin',{action:'trash_rejected',asset,v,rev:p.rev});
   app.generation++;await invalidateAll();toast.success('V'+v+' moved to Trash');
  }catch(e){failure=errorText(e)}finally{project=undefined;await refresh();working=false}
 }
 const rejected=$derived(project&&!project.keep ? project.assets.flatMap(a=>a.keep||a.versions.length<2?[]:
  a.versions.filter(v=>v.status==='rejected'&&!v.keep&&!project?.assets.some(other=>other.references?.some(r=>r.asset===a.id&&r.version===v.n)))
   .map(v=>({asset:a.id,title:a.title,n:v.n}))) : []);
 async function save(){
  try{cfg=await api('POST','/api/storage',{...cfg,action:'policy'});app.generation++;toast.success('Cloud settings saved')}
  catch(e){failure=errorText(e)}
 }
 async function refresh(){try{const data=await api('GET','/api/storage');rows=data.rows;reviews=data.assetTrash||[];cfg=data.policy}catch(e){failure=errorText(e)}}
 onMount(()=>{void refresh()});
 async function change(row:typeof rows[number],remove=false){
  if(remove&&!await confirmAction('Delete project permanently?',row.title+' and its previews and notes will be removed from your cloud library.','Delete permanently'))return;
  working=true;
  try{const result=await api('POST','/api/storage',remove?{action:'remove',items:[{pid:row.id,rev:row.rev,trash:true}],permanent:true,confirm:'permanently-delete'}:{action:'restore',items:[row.id]});
   if(result.failures.length)throw Error('Unable to change this project.');
   app.generation++;await refresh();await invalidateAll()
  }catch(e){failure=errorText(e)}finally{working=false}
 }
 async function changeReview(row:TrashEntry, purge=false){
  if(working)return;
  if(purge&&!await confirmAction('Delete review permanently?',row.title+' and its notes will be removed from '+row.project+'. This cannot be undone.','Delete permanently'))return;
  working=true;failure='';
  try{
   await api('POST','/api/projects/'+row.pid+'/bin',{action:purge?'purge_review':'restore_review',rev:row.rev,trash_id:row.id,confirm:purge?'permanently-delete':undefined});
   app.generation++;await invalidateAll();toast.success(purge?'Review deleted':'Review restored');
  }catch(e){failure=errorText(e)}finally{await refresh();working=false}
 }
 const visible=$derived(rows.filter(r=>r.trash===(tab==='trash')));
</script>
<h3>{tab==='trash'?'Trash':tab==='cleanup'?'Largest projects':'Cloud storage'}</h3>
<p class="fine">{bytes(visible.reduce((n,r)=>n+(r.bytes||0),0)+(tab==='trash'?reviews.reduce((n,r)=>n+(r.bytes||0),0):0))} · {visible.length} projects{#if tab==='trash'} · {reviews.length} reviews{/if}</p>
{#if tab==='cleanup'}<label class="setting">Move inactive projects to Trash<Switch bind:checked={cfg.cleanup}/></label>
 <Range label="Inactive days" min={7} max={365} bind:value={cfg.days} format={n=>n+' days'}/>
 <p class="fine">Checked when you open Projects. Protected projects, approvals and open notes are kept. Trash is emptied manually.</p>
 <Button onclick={save}>Save cleanup</Button>
 {:else if tab==='storage'}
 <Range label="Storage limit" min={0} max={1000} bind:value={cfg.limitGB} format={n=>n?n+' GB':'No limit'}/>
 <p class="fine">Includes previews and Trash. Unused uploads are cleared automatically after 24 hours.</p><Button onclick={save}>Save limit</Button>{/if}
{#if failure}<p role="alert">{failure}</p>{/if}
{#if tab==='trash'}
 {#each reviews as review (review.pid + '/' + review.id)}
  <div class="setting review-row">
   <span>{review.title}<br/><small>{review.project} · v{review.versions.split(',').join(', v')} · {bytes(review.bytes||0)}</small></span>
   <Button disabled={working} onclick={()=>changeReview(review)}>Restore</Button>
   <Button disabled={working} variant="destructive" onclick={()=>changeReview(review,true)}>Delete</Button>
  </div>
 {/each}
{/if}
{#each [...visible].sort((a,b)=>(b.bytes||0)-(a.bytes||0)) as row}
 <div class="setting"><span>{row.title}<br/>{bytes(row.bytes||0)}</span>
 {#if tab==='storage'}<Button disabled={working} aria-expanded={project?.id===row.id} onclick={()=>showVersions(row.id)}>Rejected versions</Button>{/if}
 {#if row.trash}<Button disabled={working} onclick={()=>change(row)}>Restore</Button><Button disabled={working} variant="destructive" onclick={()=>change(row,true)}>Delete</Button>{/if}</div>
 {#if tab==='storage'&&project?.id===row.id}
  {@const current=project}
  {#each rejected as item}
   <div class="setting review-row"><span>{item.title} / V{item.n}</span>
    <Button disabled={working} onclick={()=>trashRejected(current,item.asset,item.title,item.n)}>Move to Trash</Button>
   </div>
  {:else}<p class="fine">No rejected versions eligible for Trash.</p>{/each}
 {/if}
{/each}
<style>
 .review-row {flex-wrap:wrap;gap:6px}
 .review-row span {flex:1 1 130px;overflow-wrap:anywhere}
</style>
