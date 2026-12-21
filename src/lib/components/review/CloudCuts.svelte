<script lang="ts">
 import type {Review} from '#lib/client/review.svelte.js';
 import {api,clock,errorText} from '#lib/client/util.js';
 import {toast} from '#lib/client/notices.js';
 import {Button} from '#lib/components/ui/button/index.js';
 import {Switch} from '#lib/components/ui/switch/index.js';
 import Undo from '@lucide/svelte/icons/undo-2';
 import Scissors from '@lucide/svelte/icons/scissors';
 let {r}:{r:Review}=$props();
 const p=$derived(r.player),v=$derived(r.version),cuts=$derived(v.cuts||[]);
 let busy=$state(false);
 const valid=$derived(p.valid&&p.end!-p.start!<p.max-.01&&!cuts.some(c=>c.start<p.end!&&c.end>p.start!));
 async function save(list:typeof cuts){
  busy=true;
  try{
   await api('POST','/api/projects/'+r.pid+'/assets/'+r.aid+'/cuts',{v:v.n,cuts:list});
   p.clearRange();p.previewCuts=true;toast.success('Edit saved')
  }catch(e){toast.error(errorText(e))}finally{busy=false}
 }
 function download(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({name:v.name,version:v.n,cuts,notes:r.notes.filter(n=>n.v===v.n)},null,2)],{type:'application/json'}));
  a.download=v.name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
</script>
<div class="controls">
 {#if !r.still&&!r.comparing}
 <label><Switch bind:checked={p.previewCuts}/> Preview cuts</label>
 <p class="fine">Mark the start and end to skip a section during playback.</p>
 <div><Button variant="secondary" size="sm" onclick={()=>p.mark('start')}>In {clock(p.start??0)}</Button>
 <Button variant="secondary" size="sm" onclick={()=>p.mark('end')}>Out {clock(p.end??p.max)}</Button>
 <Button size="sm" disabled={busy||!valid} onclick={()=>save([...cuts,{start:p.start!,end:p.end!}].sort((a,b)=>a.start-b.start))}><Scissors/>Cut</Button></div>
 {#each cuts as cut}
 <div><Button variant="ghost" onclick={()=>p.seek(Math.max(0,cut.start-2))}>{clock(cut.start,true)} – {clock(cut.end,true)}</Button>
 <Button variant="ghost" size="icon" disabled={busy} title="Restore section" aria-label="Restore section" onclick={()=>save(cuts.filter(c=>c!==cut))}><Undo/></Button></div>
 {/each}
 {/if}
 <Button variant="secondary" onclick={download}>Download notes and edits</Button>
</div>
<style>.controls{display:grid;gap:10px;margin:12px 0}.controls div,.controls label{display:flex;gap:6px;align-items:center;flex-wrap:wrap}</style>
