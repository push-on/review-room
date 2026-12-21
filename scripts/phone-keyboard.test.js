import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';

const source=readFileSync('src/lib/components/review/Workspace.svelte','utf8');
const action=source.slice(source.indexOf('function fitKeyboard('),source.indexOf('// An inspection'));
const js=ts.transpile(action,{target:ts.ScriptTarget.ES2022});
function fixture(){
 const viewport=Object.assign(new EventTarget(),{height:844,scale:1,offsetTop:0});
 const window=Object.assign(new EventTarget(),{visualViewport:viewport,innerHeight:844,setTimeout});
 const phone={matches:true};
 let frame,removed,focused;
 const ctx=vm.createContext({window,matchMedia:()=>phone,clearTimeout,AbortController,
   requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame:()=>{frame=null},
   MutationObserver:class{constructor(fn){removed=fn}observe(){}disconnect(){}},document:{activeElement:null}});
 const values={},flags={};
 const room=Object.assign(new EventTarget(),{
   style:{setProperty:(k,v)=>values[k]=v,removeProperty:k=>delete values[k]},
   classList:{toggle:(k,v)=>flags[k]=v},
   contains:()=>!!focused,
   querySelector:selector=>focused&&selector.includes(focused.area)?{closest:s=>s.includes(focused.wrap)}:null
 });
 const task=vm.runInContext(js+'\nfitKeyboard',ctx)(room);
 function resize(height,offsetTop,scale=1){
   Object.assign(viewport,{height,offsetTop,scale});
   viewport.dispatchEvent(new Event('resize'));
   viewport.dispatchEvent(new Event('scroll'));
   frame();
 }
 return {values,flags,phone,resize,focus:(area,wrap)=>focused={area,wrap},submit(){focused=null;removed();frame()},destroy:task.destroy};
}
for(const [label,area,wrap] of [['player draft','[data-compose]','[data-compose]'],['reply','.notes','.foot'],['pin','.notes','[data-compose]']]){
 test(label+' follows iOS keyboard and restores the full screen after submission',t=>{
   const f=fixture();t.after(f.destroy);
   f.focus(area,wrap);
   for(const [height,top] of [[844,0],[478.8,50],[342,119],[180,20],[340,-1]]){
     f.resize(height,top);
     assert.equal(f.flags.composing,true);
     assert.equal(f.flags['short-input'],height<245);
     assert.equal(f.values['--visible-height'],Math.floor(height)+'px');
     assert.equal(f.values['--visible-top'],Math.max(0,top)+'px');
   }
   f.submit();
   assert.deepEqual(f.values,{});
   assert.equal(f.flags.keyboard,false);
 });
}
test('search, pinch zoom and desktop are distinct from mobile composition',t=>{
 const f=fixture();t.after(f.destroy);
 f.focus('.notes','.find');f.resize(340,0);
 assert.equal(f.flags.keyboard,true);assert.equal(f.flags.composing,false);
 f.focus('[data-compose]','[data-compose]');f.resize(340,0,1.5);
 assert.equal(f.flags.keyboard,false);
 f.phone.matches=false;f.resize(700,0);
 assert.equal(f.flags.keyboard,false);
});
